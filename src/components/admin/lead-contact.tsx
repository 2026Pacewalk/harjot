"use client";

import { useTransition } from "react";
import { adminButton } from "./ui";

type Props = {
  phone?: string | null;
  whatsappHref?: string | null;
  email?: string | null;
  emailSubject: string;
  log: (channel: "call" | "whatsapp" | "email") => Promise<void>;
};

/** One-tap contact actions that also record activity on the lead. */
export function LeadContactActions({ phone, whatsappHref, email, emailSubject, log }: Props) {
  const [, startTransition] = useTransition();
  const record = (channel: "call" | "whatsapp" | "email") => startTransition(() => log(channel));

  return (
    <>
      {phone ? (
        <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} onClick={() => record("call")} className={adminButton.secondary}>
          Call
        </a>
      ) : null}
      {whatsappHref ? (
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" onClick={() => record("whatsapp")} className={adminButton.secondary}>
          WhatsApp
        </a>
      ) : null}
      {email ? (
        <a href={`mailto:${email}?subject=${encodeURIComponent(emailSubject)}`} onClick={() => record("email")} className={adminButton.primary}>
          Email
        </a>
      ) : null}
    </>
  );
}

export function ConfirmSubmit({ message, className, children }: { message: string; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
