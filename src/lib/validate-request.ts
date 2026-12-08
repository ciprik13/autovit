export type RequestInput = {
  name: string;
  phone: string;
  car: string;
  budget: string;
  country: string;
  message: string;
  website: string;
};

export type ErrorCode = "required" | "tooShort" | "tooLong" | "invalidPhone" | "invalidCountry";
export type RequestErrors = Partial<Record<keyof RequestInput, ErrorCode>>;
export type ValidationResult =
  | { ok: true; data: RequestInput }
  | { ok: false; errors: RequestErrors; spam?: true };

export const COUNTRY_VALUES = ["", "usa", "europe", "korea", "china", "any"] as const;

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-().]/g, "");
}

function lengthCheck(value: string, min: number, max: number, required: boolean): ErrorCode | undefined {
  if (value.length === 0) return required ? "required" : undefined;
  if (value.length < min) return "tooShort";
  if (value.length > max) return "tooLong";
  return undefined;
}

export function validateRequest(input: RequestInput): ValidationResult {
  const d: RequestInput = {
    name: (input.name ?? "").trim(),
    phone: normalizePhone((input.phone ?? "").trim()),
    car: (input.car ?? "").trim(),
    budget: (input.budget ?? "").trim(),
    country: (input.country ?? "").trim(),
    message: (input.message ?? "").trim(),
    website: (input.website ?? "").trim(),
  };

  if (d.website !== "") return { ok: false, errors: {}, spam: true };

  const errors: RequestErrors = {};
  const set = (k: keyof RequestInput, e: ErrorCode | undefined) => {
    if (e) errors[k] = e;
  };

  set("name", lengthCheck(d.name, 2, 60, true));
  if (d.phone === "") errors.phone = "required";
  else if (!/^\+?\d{8,15}$/.test(d.phone)) errors.phone = "invalidPhone";
  set("car", lengthCheck(d.car, 2, 80, true));
  set("budget", lengthCheck(d.budget, 1, 40, true));
  if (!(COUNTRY_VALUES as readonly string[]).includes(d.country)) errors.country = "invalidCountry";
  set("message", lengthCheck(d.message, 0, 1000, false));

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: d };
}
