"use client";

import { useState, type FormEvent } from "react";
import emailjs from "@emailjs/browser";
import Dish from "./Dish";
import Reveal from "./Reveal";
import { profile } from "@/lib/content";

const messages = {
  idle: "",
  sending: "Transmitting.",
  sent: "Signal received. I will get back to you soon.",
  error: "The message did not send. Please try again, or reach me on LinkedIn.",
};

export default function Contact() {
  const [status, setStatus] = useState<keyof typeof messages>("idle");

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const { service, template, publicKey } = profile.emailjs;
    setStatus("sending");
    try {
      await emailjs.sendForm(service, template, form, { publicKey });
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="shell flex min-h-svh flex-col justify-center pt-24">
      <div className="grid gap-16 md:grid-cols-2">
        <Reveal>
          <h2 className="h2">Nothing escapes a black hole. Your message can.</h2>
          <p className="mt-6 max-w-md leading-relaxed text-muted">
            Open a channel. I am looking for AI and ML engineering roles and interesting projects. Tell me what you are working on.
          </p>
          <Dish sending={status === "sending"} sent={status === "sent"} />
          {profile.email && (
            <a href={`mailto:${profile.email}`} className="mt-6 inline-block border-b border-accent pb-1">{profile.email}</a>
          )}
        </Reveal>
        <Reveal delay={0.15}>
          <form onSubmit={send} className="space-y-4 rounded-3xl border border-line bg-surface p-6 sm:p-8">
            <p className="flex items-center gap-2 text-xs text-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent motion-safe:animate-pulse" />
              Channel open
            </p>
            <input className="field focus:border-accent" name="name" placeholder="Your name" aria-label="Your name" required />
            <input className="field focus:border-accent" name="email" type="email" placeholder="Your email" aria-label="Your email" required />
            <textarea className="field resize-none focus:border-accent" name="message" rows={4} placeholder="Your message" aria-label="Your message" required />
            <button disabled={status === "sending"} className="btn mt-4 bg-accent text-bg hover:-translate-y-0.5 disabled:opacity-60">
              Transmit
            </button>
            <p role="status" className="min-h-6 text-sm text-muted">{messages[status]}</p>
          </form>
        </Reveal>
      </div>
      <footer className="mb-12 mt-24 pb-6 flex flex-wrap justify-between gap-4 border-t border-line py-8 text-sm text-muted">
        <p>{profile.name}. End of transmission.</p>
        <ul className="flex gap-6">
          {profile.links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noreferrer" className="hover:text-accent">{l.label}</a>
            </li>
          ))}
        </ul>
      </footer>
    </section>
  );
}
