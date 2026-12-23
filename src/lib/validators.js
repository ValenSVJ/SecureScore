import { z } from "zod";

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(80),
    email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(100),
    confirmPassword: z.string(),
    populateDemo: z.boolean().optional().default(true),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const accountSchema = z.object({
  name: z.string().trim().min(2, "Account name is required").max(80),
  lender: z.string().trim().min(2, "Lender / bank name is required").max(80),
  accountType: z.enum([
    "CREDIT_CARD",
    "PERSONAL_LOAN",
    "AUTO_LOAN",
    "HOME_LOAN",
    "EDUCATION_LOAN",
    "CONSUMER_LOAN",
  ]),
  accountNumberLast4: z.string().trim().max(4).optional().nullable(),
  creditLimit: z.coerce.number().min(0).max(50000000).optional().nullable(),
  currentBalance: z.coerce.number().min(0).max(50000000),
  originalAmount: z.coerce.number().min(0).max(50000000).optional().nullable(),
  emiAmount: z.coerce.number().min(0).max(5000000).optional().nullable(),
  interestRate: z.coerce.number().min(0).max(60).optional().nullable(),
  tenureMonths: z.coerce.number().int().min(1).max(480).optional().nullable(),
  dueDay: z.coerce.number().int().min(1).max(31).optional().nullable(),
  openedAt: z.string().min(1, "Opening date is required"),
  status: z.enum(["ACTIVE", "CLOSED"]).optional().default("ACTIVE"),
});

export const paymentSchema = z.object({
  accountId: z.string().optional().nullable(),
  accountName: z.string().trim().min(2, "Account name is required").max(80),
  title: z.string().trim().min(2, "Payment title is required").max(100),
  paymentType: z.enum(["CARD_BILL", "EMI", "EXTRA_PAYMENT"]),
  amount: z.coerce.number().positive("Amount must be greater than 0").max(50000000),
  dueDate: z.string().min(1, "Due date is required"),
  paidDate: z.string().optional().nullable(),
  status: z.enum(["UPCOMING", "ON_TIME", "LATE", "MISSED"]).optional().default("UPCOMING"),
  notes: z.string().max(300).optional().nullable(),
});

export const enquirySchema = z.object({
  lender: z.string().trim().min(2, "Lender name is required").max(80),
  enquiryType: z.enum(["CREDIT_CARD", "PERSONAL_LOAN", "AUTO_LOAN", "HOME_LOAN", "BNPL"]),
  amountRequested: z.coerce.number().min(0).max(50000000).optional().nullable(),
  enquiryDate: z.string().min(1, "Enquiry date is required"),
  status: z.enum(["HARD", "SOFT"]).optional().default("HARD"),
  notes: z.string().max(300).optional().nullable(),
});

export const simulateSchema = z.object({
  paydownAmount: z.coerce.number().min(0).max(10000000).default(0),
  newCardLimitIncrease: z.coerce.number().min(0).max(10000000).default(0),
  onTimeMonthsStreak: z.coerce.number().int().min(0).max(36).default(0),
  avoidNewEnquiries: z.boolean().default(true),
  additionalHardEnquiries: z.coerce.number().int().min(0).max(10).default(0),
  extraLoanPayment: z.coerce.number().min(0).max(20000000).default(0),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(20).optional().nullable(),
  city: z.string().trim().max(60).optional().nullable(),
  panMasked: z.string().trim().max(15).optional().nullable(),
  monthlyIncome: z.coerce.number().min(0).max(50000000).optional(),
  theme: z.enum(["dark", "light"]).optional(),
  creditGoalScore: z.coerce.number().int().min(600).max(900).optional(),
  notificationsEnabled: z.boolean().optional(),
});
