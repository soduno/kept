import {
  LONG_PASSWORD_LENGTH,
  PASSWORD_HINT,
  PASSWORD_METER_BARS,
  PASSWORD_MIN_LENGTH,
  PASSWORD_TOO_SHORT,
} from "@/constants/auth/auth.constants";
import type { PasswordStrength, PasswordStrengthTone } from "@/types/auth";

export function passwordStrength(password: string): PasswordStrength {
  const score = passwordScore(password);
  const filled = password === "" ? 0 : Math.max(score, 1);

  return {
    bars: Array.from({ length: PASSWORD_METER_BARS }, (_, index) => index < filled),
    tone: strengthTone(score),
    label: strengthLabel(password, score),
  };
}

/** One point each for length, mixed case, a digit, and a symbol or a long password. */
function passwordScore(password: string): number {
  let score = 0;
  if (password.length >= PASSWORD_MIN_LENGTH) score++;
  if (/[A-ZÆØÅ]/.test(password) && /[a-zæøå]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9ÆØÅæøå]/.test(password) || password.length >= LONG_PASSWORD_LENGTH) score++;
  return score;
}

function strengthTone(score: number): PasswordStrengthTone {
  if (score <= 1) return "warn";
  if (score === 2) return "amber";
  return "brand";
}

function strengthLabel(password: string, score: number): string {
  if (password === "") return PASSWORD_HINT;
  if (password.length < PASSWORD_MIN_LENGTH) return PASSWORD_TOO_SHORT;
  if (score === 4) return "Stærk";
  if (score === 3) return "God";
  if (score === 2) return "OK";
  return "Svag";
}
