/**
 * Netlify Demo Deployment Persistence Layer
 *
 * Netlify serverless functions do not support persistent local SQLite files.
 * On the `deploy/netlify` branch, API routes use the pre-seeded in-memory
 * demo store (`src/lib/memoryDb.js`) so the predefined demo user
 * (arjun.mehta@surescore.in) works immediately without external DB setup.
 *
 * For persistent multi-user production hosting, switch `main` (or configure
 * a hosted PostgreSQL database such as Neon / Supabase) with Prisma.
 */
import memoryDb from "@/lib/memoryDb";

export const prisma = memoryDb;
export default prisma;
