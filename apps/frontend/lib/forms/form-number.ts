import { formText } from "@/lib/forms/form-text";

/** A number field's value, or null when it is empty or not a number. Accepts "2,5". */
export function formNumber(form: FormData, name: string): number | null {
  const text = formText(form, name).trim().replace(",", ".");
  if (text === "") return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

/** "1.995,00" kroner as øre, or null when the field is empty or not an amount. */
export function formMoney(form: FormData, name: string): number | null {
  const text = formText(form, name).trim().replaceAll(".", "").replace(",", ".");
  if (text === "") return null;
  const kroner = Number(text);
  return Number.isFinite(kroner) ? Math.round(kroner * 100) : null;
}

export function formChecked(form: FormData, name: string): boolean {
  return form.get(name) !== null;
}
