// The rules for a contact message. The form and the route both use these.

export type Field = "name" | "email" | "message";
export type Message = Record<Field, string>;
export type Errors = Partial<Record<Field, string>>;

export const FIELDS: Field[] = ["name", "email", "message"];
export const MAX: Record<Field, number> = { name: 80, email: 254, message: 2000 };

/** Longer mailto links fail to open on some systems, Windows above all. */
const MAX_LINK = 1900;

const BREAKS = /[\p{Cc}\p{Zl}\p{Zp}]/u;
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:".]+(\.[^\s@<>()[\]\\,;:".]+)+$/;

/** The trimmed message, and what is wrong with each field. */
export function check(body: unknown): { message: Message; errors: Errors } {
  const given = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const raw = (f: Field) => (typeof given[f] === "string" ? (given[f] as string) : "");
  const message: Message = { name: raw("name").trim(), email: raw("email").trim(), message: raw("message").trim() };
  const errors: Errors = {};

  if (!message.name) errors.name = "Add your name.";
  else if (message.name.length > MAX.name) errors.name = `Keep your name to ${MAX.name} characters.`;
  // checked before trimming, so a break at either end is refused too
  else if (BREAKS.test(raw("name"))) errors.name = "Keep your name on one line.";

  if (!message.email) errors.email = "Add your email so I can reply.";
  else if (message.email.length > MAX.email) errors.email = `Keep your email to ${MAX.email} characters.`;
  else if (BREAKS.test(raw("email")) || !EMAIL.test(message.email)) errors.email = "Check your email. It should look like name@example.com.";

  if (!message.message) errors.message = "Tell me what you would like to build.";
  else if (message.message.length > MAX.message) errors.message = `Keep your message to ${MAX.message} characters. It has ${message.message.length}.`;

  return { message, errors };
}

export const subject = (name: string) => (name ? `Portfolio message from ${name}` : "Portfolio message");

/** A mailto link holding what was typed. `whole` is false when the message was too long to fit. */
export function mailto(to: string, { name, message }: Message): { href: string; whole: boolean } {
  // half an emoji would make encodeURIComponent throw
  const encode = (s: string) => encodeURIComponent(s.replace(/\p{Cs}/gu, "\ufffd").replace(/\r?\n/g, "\r\n"));
  const short = `mailto:${to}?subject=${encode(subject(name.trim().slice(0, MAX.name)))}`;
  const full = `${short}&body=${encode(message.trim())}`;
  return full.length <= MAX_LINK ? { href: full, whole: true } : { href: short, whole: false };
}
