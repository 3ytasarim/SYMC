import { z } from "zod";
import type { Dictionary } from "@/lib/i18n/dictionary";

/** Contact form schema with error messages in the visitor's language. */
export function contactSchema(t: Dictionary["contact"]["form"]) {
  return z.object({
    name: z.string().trim().min(2, t.errName).max(120),
    email: z.string().trim().toLowerCase().email(t.errEmail).max(200),
    phone: z
      .string()
      .trim()
      .max(40)
      .regex(/^[+()\d\s.-]*$/, t.errPhone)
      .default(""),
    subject: z.string().trim().max(160).default(""),
    message: z.string().trim().min(10, t.errMessage).max(5000),
  });
}

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "phone" | "subject" | "message", string>>;
};
