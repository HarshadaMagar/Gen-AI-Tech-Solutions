import { useEffect, useRef, useState } from "react";

function AuthModal({ onClose, onSubmit }) {
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const dialogRef = useRef(null);
  const emailRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    emailRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const dialog = dialogRef.current;
    dialog?.addEventListener("keydown", handleKeyDown);
    return () => {
      dialog?.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [onClose]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const phoneNumber = String(formData.get("phoneNumber") || "").trim();
    setError("");

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }
    if (mode === "signup" && !/^[6-9]\d{9}$/.test(phoneNumber)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (
      mode === "signup" &&
      password !== String(formData.get("confirmPassword") || "")
    ) {
      setError("Passwords do not match.");
      return;
    }
    if (mode === "signup" && formData.get("termsAccepted") !== "on") {
      setError("Accept the terms and privacy notice to create an account.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit?.({
        mode,
        name: formData.get("name"),
        email,
        phoneNumber: mode === "signup" ? phoneNumber : "",
        password,
        rememberMe: mode === "login" && formData.get("rememberMe") === "on",
      });
    } catch (submitError) {
      setError(submitError.message || "Account request failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] grid items-end overflow-y-auto bg-brand-dark/70 p-0 backdrop-blur-sm sm:place-items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="auth-title"
        aria-modal="true"
        className="my-auto max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-brand-border bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-8"
        ref={dialogRef}
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-highlight">
              Gen AI Tech Solutions
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-brand-text" id="auth-title">
              {mode === "login" ? "Welcome back" : "Start learning today"}
            </h2>
          </div>
          <button
            aria-label="Close login dialog"
            className="grid h-10 w-10 place-items-center rounded-full bg-brand-section text-xl text-brand-text transition hover:bg-brand-border"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        <div
          aria-label="Account access type"
          className="mt-6 grid grid-cols-2 rounded-xl bg-brand-section p-1"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
              event.preventDefault();
              setMode((current) => current === "login" ? "signup" : "login");
            }
          }}
          role="tablist"
        >
          {[
            ["login", "Login"],
            ["signup", "Sign Up"],
          ].map(([tabMode, label]) => (
            <button
              aria-selected={mode === tabMode}
              className={`rounded-lg px-3 py-2.5 text-sm font-bold transition ${mode === tabMode ? "bg-brand-gold text-brand-gold-text shadow-sm" : "text-brand-muted hover:text-brand-text"}`}
              key={tabMode}
              onClick={() => setMode(tabMode)}
              role="tab"
              type="button"
            >
              {label}
            </button>
          ))}
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {mode === "signup" && (
            <>
              <label className="block text-sm font-semibold text-brand-text">
                Full name
                <input
                  autoComplete="name"
                  className="mt-1.5 w-full rounded-xl border border-brand-border px-4 py-3 text-sm text-brand-text outline-none transition focus:border-brand-highlight"
                  name="name"
                  placeholder="Your name"
                  required
                  type="text"
                />
              </label>
              <label className="block text-sm font-semibold text-brand-text">
                Mobile number
                <span className="mt-1.5 flex overflow-hidden rounded-xl border border-brand-border focus-within:border-brand-highlight">
                  <span className="grid place-items-center border-r border-brand-border bg-brand-section px-3 text-sm text-brand-muted">+91</span>
                  <input
                    aria-label="Mobile number"
                    autoComplete="tel-national"
                    className="min-w-0 flex-1 px-4 py-3 text-sm text-brand-text outline-none"
                    inputMode="numeric"
                    maxLength="10"
                    name="phoneNumber"
                    pattern="[6-9][0-9]{9}"
                    placeholder="10-digit mobile number"
                    required
                    type="tel"
                  />
                </span>
              </label>
            </>
          )}
          <label className="block text-sm font-semibold text-brand-text">
            Email address
            <input
              autoComplete="email"
              className="mt-1.5 w-full rounded-xl border border-brand-border px-4 py-3 text-sm text-brand-text outline-none transition focus:border-brand-highlight"
              name="email"
              placeholder="you@example.com"
              ref={emailRef}
              required
              type="email"
            />
          </label>
          <label className="block text-sm font-semibold text-brand-text">
            Password
            <span className="mt-1.5 flex overflow-hidden rounded-xl border border-brand-border focus-within:border-brand-highlight">
              <input
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                className="min-w-0 flex-1 px-4 py-3 text-sm text-brand-text outline-none"
                minLength="8"
                name="password"
                placeholder="At least 8 characters"
                required
                type={showPassword ? "text" : "password"}
              />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="px-3 text-xs font-bold text-brand-highlight hover:bg-brand-section"
                onClick={() => setShowPassword((visible) => !visible)}
                type="button"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
          </label>
          {mode === "signup" && (
            <>
              <label className="block text-sm font-semibold text-brand-text">
                Confirm password
                <span className="mt-1.5 flex overflow-hidden rounded-xl border border-brand-border focus-within:border-brand-highlight">
                  <input
                    autoComplete="new-password"
                    className="min-w-0 flex-1 px-4 py-3 text-sm text-brand-text outline-none"
                    minLength="8"
                    name="confirmPassword"
                    placeholder="Re-enter your password"
                    required
                    type={showConfirmPassword ? "text" : "password"}
                  />
                  <button
                    aria-label={showConfirmPassword ? "Hide confirmation" : "Show confirmation"}
                    className="px-3 text-xs font-bold text-brand-highlight hover:bg-brand-section"
                    onClick={() => setShowConfirmPassword((visible) => !visible)}
                    type="button"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </span>
              </label>
              <label className="flex items-start gap-2 text-xs leading-5 text-brand-muted">
                <input className="mt-1 accent-brand-gold" name="termsAccepted" type="checkbox" />
                <span>I agree to the terms and acknowledge the privacy notice.</span>
              </label>
            </>
          )}
          {mode === "login" && (
            <div className="flex flex-col justify-between gap-2 text-xs sm:flex-row sm:items-center">
              <label className="flex items-center gap-2 font-medium text-brand-muted">
                <input className="accent-brand-gold" name="rememberMe" type="checkbox" />
                Keep me signed in for 30 days
              </label>
              <button className="self-start font-semibold text-brand-muted sm:self-auto" disabled type="button">
                Forgot password (coming soon)
              </button>
            </div>
          )}
          {error && (
            <p className="text-sm font-semibold text-brand-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="w-full rounded-xl bg-brand-gold px-4 py-3 text-sm font-bold text-brand-gold-text transition hover:bg-brand-gold-hover disabled:cursor-wait disabled:opacity-70"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting
              ? "Please wait..."
              : mode === "login"
                ? "Login"
                : "Create account"}
          </button>
        </form>
        <div className="my-4 flex items-center gap-3 text-xs text-brand-muted">
          <span className="h-px flex-1 bg-brand-border" />
          <span>or</span>
          <span className="h-px flex-1 bg-brand-border" />
        </div>
        <button
          className="w-full rounded-xl border border-brand-border bg-white px-4 py-3 text-sm font-semibold text-brand-muted disabled:cursor-not-allowed"
          disabled
          type="button"
        >
          Continue with Google (coming soon)
        </button>
        <p className="mt-4 text-center text-xs leading-5 text-brand-muted">
          Your session is secured with an HttpOnly, SameSite cookie. The privacy notice and terms require owner review before launch.
        </p>
      </section>
    </div>
  );
}

export default AuthModal;
