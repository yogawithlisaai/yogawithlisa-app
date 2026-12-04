export const PASSWORD_MIN_LENGTH = 8;

export const passwordRules = [
  { key: "length", label: `At least ${PASSWORD_MIN_LENGTH} characters`, test: (pw: string) => pw.length >= PASSWORD_MIN_LENGTH },
  { key: "letter", label: "One letter", test: (pw: string) => /[a-zA-Z]/.test(pw) },
  { key: "digit", label: "One number", test: (pw: string) => /[0-9]/.test(pw) },
];

export function passwordValid(password: string) {
  return passwordRules.every((rule) => rule.test(password));
}

/** Live checklist shown under a password field — one line per rule, turning green with a
 * checkmark as each is met. Shared by sign-up and /welcome's set-password form. */
export function PasswordChecklist({ password }: { password: string }) {
  return (
    <ul className="mt-1.5 space-y-1 text-xs">
      {passwordRules.map((rule) => {
        const met = rule.test(password);
        return (
          <li key={rule.key} style={{ color: met ? "var(--color-terracotta)" : "var(--color-ink-soft)" }}>
            {met ? "✓" : "•"} {rule.label}
          </li>
        );
      })}
    </ul>
  );
}

/** Never show Supabase's raw error text — map known auth error codes to short, friendly copy. */
export function authErrorMessage(code: string | undefined): string {
  switch (code) {
    case "email_exists":
    case "user_already_exists":
    case "identity_already_exists":
      return "That email already has an account.";
    case "weak_password":
      return `Password must be at least ${PASSWORD_MIN_LENGTH} characters and include both letters and numbers.`;
    case "email_address_invalid":
    case "validation_failed":
      return "That doesn't look like a valid email address.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Too many attempts. Please wait a moment and try again.";
    case "signup_disabled":
    case "email_provider_disabled":
      return "Sign-ups are temporarily unavailable. Please try again later.";
    case "captcha_failed":
      return "Verification failed. Please refresh the page and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}
