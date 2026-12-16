import { useState, type FormEvent } from "react";
import { sendContactMessage } from "@/lib/contact.functions";

const field =
  "w-full rounded-sm border border-input bg-background px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none sm:text-sm";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      await sendContactMessage({ data: form });
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "sent")
    return (
      <p role="status" className="text-base">
        Thanks, I got your message. I&apos;ll write back soon.
      </p>
    );

  const input = (key: keyof typeof form, label: string, type = "text", autoComplete = "off") => (
    <input
      required
      type={type}
      aria-label={label}
      placeholder={label}
      autoComplete={autoComplete}
      value={form[key]}
      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      className={field}
    />
  );

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {input("name", "Your name", "text", "name")}
        {input("email", "Your email", "email", "email")}
      </div>
      {input("subject", "Subject")}
      <textarea
        required
        aria-label="Message"
        placeholder="Message"
        rows={4}
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        className={`${field} resize-none`}
      />
      {status === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          That didn&apos;t send. Please try again.
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-sm bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
