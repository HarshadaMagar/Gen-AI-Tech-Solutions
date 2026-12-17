import { useState } from "react";
import { api } from "../api/client.js";

function ContactSection() {
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);

  const submitContact = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setIsSending(true);
    setStatus("");
    setError(false);
    try {
      const response = await api.contact({
        name: formData.get("name"),
        email: formData.get("email"),
        message: formData.get("message"),
      });
      setStatus(response.message);
      form.reset();
    } catch (requestError) {
      setStatus(requestError.message);
      setError(true);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="bg-brand-page px-4 py-12 sm:px-6 sm:py-16" id="contact">
      <div className="mx-auto grid max-w-7xl gap-8 rounded-[2rem] border border-brand-border bg-white p-6 shadow-sm sm:p-9 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-highlight">
            Get in touch
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-text">
            Questions about a PDF?
          </h2>
          <p className="mt-3 max-w-md leading-7 text-brand-muted">
            Send our team a message and we’ll get back to you about study materials,
            orders, or account access.
          </p>
        </div>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={submitContact}>
          <label className="grid gap-1.5 text-sm font-semibold text-brand-text">
            Name
            <input
              autoComplete="name"
              className="rounded-xl border border-brand-border px-4 py-3 outline-none focus:border-brand-highlight"
              maxLength="120"
              name="name"
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-brand-text">
            Email
            <input
              autoComplete="email"
              className="rounded-xl border border-brand-border px-4 py-3 outline-none focus:border-brand-highlight"
              maxLength="254"
              name="email"
              required
              type="email"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-brand-text sm:col-span-2">
            Message
            <textarea
              className="min-h-28 resize-y rounded-xl border border-brand-border px-4 py-3 outline-none focus:border-brand-highlight"
              maxLength="5000"
              name="message"
              required
              rows="4"
            />
          </label>
          {status && (
            <p
              className={`text-sm font-semibold sm:col-span-2 ${error ? "text-brand-error" : "text-brand-success"}`}
              role="status"
            >
              {status}
            </p>
          )}
          <button
            className="rounded-xl bg-brand-gold px-5 py-3 text-sm font-extrabold text-brand-gold-text transition hover:bg-brand-gold-hover disabled:cursor-wait disabled:opacity-70 sm:col-span-2 sm:justify-self-start"
            disabled={isSending}
            type="submit"
          >
            {isSending ? "Sending..." : "Send message"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default ContactSection;
