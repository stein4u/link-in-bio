"use client";

import { FormEvent, useState } from "react";
import { CloseIcon } from "@/components/ui/Icons";
import { GlassButton, GlassCard } from "@/components/link-in-bio/GlassButton";
import { profile } from "@/content/link-in-bio";
import {
  isEmailJsConfigured,
  sendContactEmail,
  type ContactFormData,
} from "@/lib/emailjs";

type ContactModalProps = {
  open: boolean;
  onClose: () => void;
};

type FormStatus = "idle" | "loading" | "success" | "error";

const initialForm: ContactFormData = {
  name: "",
  email: "",
  message: "",
};

export function ContactModal({ open, onClose }: ContactModalProps) {
  const [form, setForm] = useState<ContactFormData>(initialForm);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");

  if (!open) {
    return null;
  }

  const handleClose = () => {
    onClose();
    setForm(initialForm);
    setStatus("idle");
    setFeedback("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setFeedback("");

    const result = await sendContactEmail(form);

    if (result.ok) {
      setStatus("success");
      setFeedback("Your message has been sent. I will get back to you soon!");
      setForm(initialForm);
      return;
    }

    setStatus("error");
    setFeedback(result.error);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-500 dark:bg-slate-950/60"
        aria-label="Close modal"
        onClick={handleClose}
      />

      <GlassCard className="relative z-10 w-full max-w-md">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="contact-modal-title"
              className="text-xl font-semibold text-slate-800 dark:text-slate-50"
            >
              Email Me
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Send a message to {profile.email} via EmailJS.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl border border-white/10 bg-white/40 p-2 text-slate-600 backdrop-blur-[12px] transition-colors hover:text-blue-600 dark:bg-slate-900/40 dark:text-slate-300 dark:hover:text-blue-400"
            aria-label="Close"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {!isEmailJsConfigured() && (
          <p className="mb-4 rounded-xl border border-amber-300/40 bg-amber-50/80 px-4 py-3 text-sm text-amber-900 dark:border-amber-400/20 dark:bg-amber-950/40 dark:text-amber-100">
            Add EmailJS keys to `.env.local` to enable live email delivery. You
            can also reach me directly at {profile.email}.
          </p>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Name
            </span>
            <input
              required
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              className="w-full rounded-xl border border-white/20 bg-white/50 px-4 py-3 text-slate-800 outline-none backdrop-blur-[12px] transition-colors focus:border-blue-500/50 dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-50"
              placeholder="Your name"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Email
            </span>
            <input
              required
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
              className="w-full rounded-xl border border-white/20 bg-white/50 px-4 py-3 text-slate-800 outline-none backdrop-blur-[12px] transition-colors focus:border-blue-500/50 dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-50"
              placeholder="you@example.com"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Message
            </span>
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  message: event.target.value,
                }))
              }
              className="w-full resize-none rounded-xl border border-white/20 bg-white/50 px-4 py-3 text-slate-800 outline-none backdrop-blur-[12px] transition-colors focus:border-blue-500/50 dark:border-white/10 dark:bg-slate-950/40 dark:text-slate-50"
              placeholder="Tell me about your project or idea."
            />
          </label>

          {feedback && (
            <p
              className={`rounded-xl px-4 py-3 text-sm ${
                status === "success"
                  ? "border border-emerald-300/40 bg-emerald-50/80 text-emerald-900 dark:border-emerald-400/20 dark:bg-emerald-950/40 dark:text-emerald-100"
                  : "border border-rose-300/40 bg-rose-50/80 text-rose-900 dark:border-rose-400/20 dark:bg-rose-950/40 dark:text-rose-100"
              }`}
            >
              {feedback}
            </p>
          )}

          <GlassButton
            type="submit"
            disabled={status === "loading"}
            className="justify-center font-medium text-blue-600 dark:text-blue-400"
          >
            {status === "loading" ? "Sending..." : "Send Message"}
          </GlassButton>
        </form>
      </GlassCard>
    </div>
  );
}
