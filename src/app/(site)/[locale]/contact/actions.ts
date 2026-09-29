"use server";

import { prisma } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/auth/rate-limit";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { contactSchema, type ContactFormState } from "@/lib/validation/contact";

export async function submitContact(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const rawLocale = formData.get("locale");
  const t = getDictionary(isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE).contact.form;

  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("website") ?? "").length > 0) return { status: "success", message: t.success };

  const ip = await clientIp();
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000).ok) {
    return { status: "error", message: t.errRate };
  }

  const parsed = contactSchema(t).safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    subject: formData.get("subject") ?? "",
    message: formData.get("message"),
  });
  if (!parsed.success) {
    const fieldErrors: ContactFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<ContactFormState["fieldErrors"]>;
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { status: "error", message: t.errCheck, fieldErrors };
  }

  await prisma.contactMessage.create({ data: parsed.data });
  return { status: "success", message: t.success };
}
