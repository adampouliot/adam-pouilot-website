import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sendTemplateEmail } from "./email-templates/send-email";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(5000),
});

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((data) => contactSchema.parse(data))
  .handler(async ({ data }) => {
    const idempotencyKey = `contact-${data.email}-${data.subject}-${data.message.length}`;
    await sendTemplateEmail("contact-message", "adampouliot54@gmail.com", {
      templateData: {
        name: data.name,
        senderEmail: data.email,
        subject: data.subject,
        message: data.message,
      },
      idempotencyKey,
      replyTo: data.email,
    });
    return { ok: true };
  });
