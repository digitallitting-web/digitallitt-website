import { z } from "zod";
import { services } from "@/content/services";

export const budgets = ["Not sure yet", "Under $1,000 a month", "$1,000 to $5,000 a month", "$5,000 to $15,000 a month", "Over $15,000 a month", "One-off project"] as const;
export const serviceOptions = services.map((s) => ({ value: s.slug, label: s.name }));

const optionalText = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters.`).optional().or(z.literal(""));

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(120, "That name is too long."),
  business: z.string().trim().min(2, "Enter your business name.").max(160, "That name is too long."),
  email: z.email("Enter an email address like name@company.com.").max(200),
  phone: z.string().trim().regex(/^$|^\+?[\d\s().-]{7,20}$/, "Enter a phone number with 7 to 20 digits, or leave it empty.").optional(),
  website: z
    .string()
    .trim()
    .max(300)
    .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
    .refine((v) => !v || z.url().safeParse(v).success && /\.[a-z]{2,}/i.test(v), "Enter a web address like company.com, or leave it empty.")
    .optional(),
  services: z.array(z.enum(services.map((s) => s.slug) as [string, ...string[]])).max(services.length).default([]),
  budget: z.enum(budgets).default("Not sure yet"),
  goals: z.string().trim().min(10, "Tell us a little about your goals (at least 10 characters).").max(3000, "Please keep this under 3,000 characters."),
  whatsappOptIn: z.boolean().default(false),
  consent: z.literal(true, "We need your agreement to reply to this enquiry."),
  source: optionalText(200),
  /** honeypot: real people never see or fill this */
  company_fax: optionalText(200),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;
export type EnquiryErrors = Partial<Record<keyof EnquiryInput, string>>;

export function fieldErrors(e: z.ZodError): EnquiryErrors {
  const out: EnquiryErrors = {};
  for (const i of e.issues) {
    const k = i.path[0] as keyof EnquiryInput;
    out[k] ??= i.message;
  }
  return out;
}
