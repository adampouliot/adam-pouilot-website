import { useState, type FormEvent } from "react";
import { sendContactMessage } from "@/lib/contact.functions";

const line =
  "block w-full resize-none border-b-2 border-[var(--ink)] bg-transparent py-1.5 placeholder:text-[color:var(--ink)]/70 focus:shadow-[0_2px_0_var(--ink)] focus:outline-none";

/** One line to write on. Where to reply is only asked once there is something to reply to. */
export function ContactForm() {
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      await sendContactMessage({ data: { message, email } });
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "sent")
    return (
      <p role="status" className="py-2">
        Got it. I&apos;ll write back soon.
      </p>
    );

  return (
    <form onSubmit={submit}>
      <textarea
        required
        rows={1}
        aria-label="Message"
        placeholder="Write to me here"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        // Whole lines, so that a long message isn't cut through the middle of one.
        className={`${line} mt-3 max-h-[calc(4lh+0.5rem)] pt-0 [field-sizing:content]`}
      />
      {message.trim() && (
        <div className="relative">
          <input
            required
            type="email"
            aria-label="Your email"
            placeholder="Your email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${line} pr-24`}
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="absolute bottom-2 right-0 cursor-pointer font-bold hover:underline disabled:opacity-60"
          >
            {status === "sending" ? "Sending" : "Send"}
          </button>
        </div>
      )}
      {status === "failed" && (
        <p role="alert" className="mt-2 text-base font-semibold">
          That didn&apos;t send. Please try again.
        </p>
      )}
    </form>
  );
}
