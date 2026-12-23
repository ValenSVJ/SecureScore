import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  const documents = await prisma.creditDocument.findMany({
    where: { userId: session.userId },
    orderBy: { uploadedAt: "desc" },
  });
  return NextResponse.json({ documents });
}

export async function POST(request) {
  const { session, error } = await requireAuth(request);
  if (error) return error;

  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const title = String(formData.get("title") || "").trim();
      const docType = String(formData.get("docType") || "OTHER");
      const summary = String(formData.get("summary") || "").trim();

      if (!file || typeof file === "string") {
        return NextResponse.json({ error: "Please select a file to upload" }, { status: 400 });
      }

      const maxBytes = 5 * 1024 * 1024; // 5MB
      if (file.size > maxBytes) {
        return NextResponse.json({ error: "File size must be under 5 MB" }, { status: 400 });
      }

      const allowedTypes = [
        "application/pdf",
        "image/png",
        "image/jpeg",
        "image/webp",
        "text/plain",
        "text/csv",
      ];
      if (!allowedTypes.includes(file.type)) {
        return NextResponse.json(
          { error: "Only PDF, PNG, JPG, WEBP, TXT, or CSV files are supported" },
          { status: 400 }
        );
      }

      const uploadsDir = path.join(process.cwd(), "uploads");
      await mkdir(uploadsDir, { recursive: true });
      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const filePath = path.join(uploadsDir, safeName);
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(filePath, buffer);

      const doc = await prisma.creditDocument.create({
        data: {
          userId: session.userId,
          title: title || file.name,
          docType: ["CREDIT_REPORT", "NOC", "STATEMENT", "SALARY_SLIP", "OTHER"].includes(docType)
            ? docType
            : "OTHER",
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
          summary: summary || "Uploaded supporting financial document.",
          isDemo: false,
          storedPath: safeName,
        },
      });

      return NextResponse.json({ document: doc }, { status: 201 });
    }

    const body = await request.json();
    const doc = await prisma.creditDocument.create({
      data: {
        userId: session.userId,
        title: String(body.title || "Supporting Document").slice(0, 120),
        docType: ["CREDIT_REPORT", "NOC", "STATEMENT", "SALARY_SLIP", "OTHER"].includes(body.docType)
          ? body.docType
          : "OTHER",
        fileName: String(body.fileName || "document.pdf"),
        fileSize: Number(body.fileSize || 0),
        mimeType: "application/pdf",
        summary: body.summary ? String(body.summary).slice(0, 300) : null,
        isDemo: true,
      },
    });
    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (err) {
    console.error("Document upload error:", err);
    return NextResponse.json({ error: "Failed to upload document" }, { status: 500 });
  }
}
