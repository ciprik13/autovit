/**
 * The request form's rules. The site has no server: once these pass, the form opens WhatsApp or Viber
 * with `composeRequest`'s text already typed, and the visitor sends it from their own account.
 */
export type RequestInput = {
  name: string;
  car: string;
  budget: string;
  country: string;
  message: string;
};

export type ErrorCode = "required" | "tooShort" | "tooLong" | "invalidCountry";
export type RequestErrors = Partial<Record<keyof RequestInput, ErrorCode>>;
export type ValidationResult = { ok: true; data: RequestInput } | { ok: false; errors: RequestErrors };

export const COUNTRY_VALUES = ["", "usa", "europe", "korea", "china", "any"] as const;
export const LIMITS = { name: 60, car: 80, budget: 40, message: 1000 } as const;

function lengthCheck(value: string, min: number, max: number, required: boolean): ErrorCode | undefined {
  if (value.length === 0) return required ? "required" : undefined;
  if (value.length < min) return "tooShort";
  if (value.length > max) return "tooLong";
  return undefined;
}

export function validateRequest(input: RequestInput): ValidationResult {
  const d: RequestInput = {
    name: (input.name ?? "").trim(),
    car: (input.car ?? "").trim(),
    budget: (input.budget ?? "").trim(),
    country: (input.country ?? "").trim(),
    message: (input.message ?? "").trim(),
  };
  const errors: RequestErrors = {};
  const set = (k: keyof RequestInput, e: ErrorCode | undefined) => {
    if (e) errors[k] = e;
  };
  set("name", lengthCheck(d.name, 2, LIMITS.name, true));
  set("car", lengthCheck(d.car, 2, LIMITS.car, true));
  set("budget", lengthCheck(d.budget, 1, LIMITS.budget, true));
  if (!(COUNTRY_VALUES as readonly string[]).includes(d.country)) errors.country = "invalidCountry";
  set("message", lengthCheck(d.message, 0, LIMITS.message, false));
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: d };
}

export type MessageLabels = Record<"intro" | keyof RequestInput, string>;

/** The chat message: a greeting line, then "Label: value" for every filled field. */
export function composeRequest(
  data: RequestInput,
  labels: MessageLabels,
  countryNames: Record<Exclude<(typeof COUNTRY_VALUES)[number], "">, string>,
): string {
  const country = data.country ? countryNames[data.country as keyof typeof countryNames] : "";
  const lines: [string, string][] = [
    [labels.name, data.name],
    [labels.car, data.car],
    [labels.budget, data.budget],
    [labels.country, country],
    [labels.message, data.message],
  ];
  return [labels.intro, ...lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)].join("\n");
}
