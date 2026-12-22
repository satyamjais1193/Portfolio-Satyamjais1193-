"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { check, FIELDS, mailto, MAX, type Errors, type Field, type Message } from "@/lib/contact/check";

const EMPTY: Message = { name: "", email: "", message: "" };
const LABEL: Record<Field, string> = { name: "Your name", email: "Your email", message: "What would you like to build?" };
const UNSURE = "I can't confirm that your message was sent.";

type Status = { state: "idle" | "sending" | "sent" } | { state: "failed"; why: string };

export function ContactForm({ email }: { email: string }) {
  const [typed, setTyped] = useState<Message>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const form = useRef<HTMLFormElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const busy = useRef(false);

  /** Shows what is wrong, then moves to the first field that needs fixing. */
  function point(found: Errors) {
    // the error has to be on the page before focus lands, so it is read out
    flushSync(() => {
      setErrors(found);
      setStatus({ state: "idle" });
    });
    const first = FIELDS.find((f) => found[f]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function send() {
    if (busy.current) return;
    const { errors: found } = check(typed);
    if (Object.keys(found).length) return point(found);

    busy.current = true;
    setErrors({});
    setStatus({ state: "sending" });
    try {
      const reply = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...typed, website: trap.current?.value ?? "" }),
        signal: AbortSignal.timeout(25_000),
      });
      const answer = (await reply.json()) as { sent?: boolean; error?: string; fields?: Errors };
      if (reply.ok && answer.sent === true) {
        setTyped(EMPTY);
        setStatus({ state: "sent" });
      } else if (answer.fields) point(answer.fields);
      else setStatus({ state: "failed", why: answer.error ?? "Your message wasn't sent." });
    } catch {
      setStatus({ state: "failed", why: UNSURE });
    } finally {
      busy.current = false;
    }
  }

  const sending = status.state === "sending";
  const link = mailto(email, typed);
  const left = MAX.message - typed.message.trim().length;

  const props = (f: Field) => ({
    id: `contact-${f}`,
    name: f,
    value: typed[f],
    required: true,
    readOnly: sending,
    "aria-invalid": errors[f] ? true : undefined,
    "aria-describedby": [errors[f] && `contact-${f}-error`, f === "message" && "contact-message-note"].filter(Boolean).join(" ") || undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { value } = e.target;
      setTyped((t) => ({ ...t, [f]: value }));
      setErrors((all) => ({ ...all, [f]: undefined }));
      setStatus((s) => (s.state === "sent" ? { state: "idle" } : s));
    },
  });
  const error = (f: Field) => errors[f] && <p id={`contact-${f}-error`} className="error">{errors[f]}</p>;

  return (
    // method and action keep what was typed out of the address bar if the script hasn't loaded
    <form
      ref={form}
      className="contact-form glow"
      data-rise=""
      method="post"
      action="/api/contact"
      aria-label="Send me a message"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <div className="field">
        <label htmlFor="contact-name">{LABEL.name}</label>
        <input {...props("name")} type="text" autoComplete="name" />
        {error("name")}
      </div>
      <div className="field">
        <label htmlFor="contact-email">{LABEL.email}</label>
        <input {...props("email")} type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} />
        {error("email")}
      </div>
      <div className="field">
        <label htmlFor="contact-message">{LABEL.message}</label>
        <textarea {...props("message")} rows={6} autoComplete="off" />
        {error("message")}
        <p id="contact-message-note" className="note">
          {left >= 0 && left <= 200 ? `${left} characters left.` : `Up to ${MAX.message} characters.`}
        </p>
      </div>
      <div className="trap" aria-hidden="true">
        <label htmlFor="contact-website">Leave this empty</label>
        <input ref={trap} id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {/* aria-disabled, not disabled: the button keeps focus while it sends */}
      <button className="btn primary" type="submit" aria-disabled={sending}>{sending ? "Sending" : "Send message"}</button>
      <div className="status" role="status">
        {sending && <p>Sending your message.</p>}
        {status.state === "sent" && <p>Your message was sent. Thank you.</p>}
        {status.state === "failed" && (
          <>
            <p>{status.why} What you typed is still here.</p>
            <p>
              <a href={link.href}>Email me instead</a>
              {link.whole ? "" : " and paste your message in. It's too long to fill in for you."}
            </p>
          </>
        )}
      </div>
      <noscript>
        <p>This form needs JavaScript. You can email me at {email}.</p>
      </noscript>
    </form>
  );
}
