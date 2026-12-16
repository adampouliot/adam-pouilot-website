import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sendTemplateEmail } from "./email-templates/send-email";

const contactSchema = z.object({
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(1).max(5000),
});

/** The same message sent twice is one email; a different one is another. */
async function fingerprint(text: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(hash).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
}

export const sendContactMessage = createServerFn({ method: "POST" })
  .validator((data) => contactSchema.parse(data))
  .handler(async ({ data }) => {
    await sendTemplateEmail("contact-message", "adampouliot54@gmail.com", {
      templateData: { senderEmail: data.email, message: data.message },
      idempotencyKey: `contact-${await fingerprint(`${data.email}\n${data.message}`)}`,
      replyTo: data.email,
    });
    return { ok: true };
  });
