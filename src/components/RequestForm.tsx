"use client";
import { useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { validateRequest, type RequestErrors, type RequestInput } from "@/lib/validate-request";

type Status = "idle" | "sending" | "success" | "failure";
type Field = Exclude<keyof RequestInput, "website">;

const FIELD_ORDER: Field[] = ["name", "phone", "car", "budget", "country", "message"];
const COUNTRIES = ["usa", "europe", "korea", "china", "any"] as const;

const inputClass =
  "glow mt-2 block w-full rounded-md border border-field-line bg-black px-3 py-3 text-white placeholder:text-silver aria-[invalid=true]:border-signal-red";

/** Gets only the texts it needs: a client component's props are serialized into every page. */
export function RequestForm({
  form,
  actions,
  countryNames,
  locale,
}: {
  form: Dictionary["form"];
  actions: Pick<Dictionary["actions"], "send" | "sending">;
  countryNames: Dictionary["countryNames"];
  locale: Locale;
}) {
  const [errors, setErrors] = useState<RequestErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const formRef = useRef<HTMLFormElement>(null);

  function showErrors(next: RequestErrors) {
    setErrors(next);
    const first = FIELD_ORDER.find((k) => next[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const input = Object.fromEntries(
      [...FIELD_ORDER, "website"].map((k) => [k, String(fd.get(k) ?? "")]),
    ) as RequestInput;

    const result = validateRequest(input);
    if (!result.ok && !result.spam) {
      setStatus("idle");
      showErrors(result.errors);
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...input, locale }),
      });
      if (res.status === 400) {
        // The server uses the same rules; if it still disagrees, show its field errors.
        const body = (await res.json().catch(() => ({}))) as { errors?: RequestErrors };
        if (body.errors && Object.keys(body.errors).length) {
          setStatus("idle");
          showErrors(body.errors);
          return;
        }
      }
      setStatus(res.ok ? "success" : "failure");
      if (res.ok) formRef.current?.reset();
    } catch {
      setStatus("failure");
    }
  }

  // Error and hint ids are wired to the field with aria-describedby, so they are read with it.
  const describe = (key: Field, hint?: string) =>
    [hint ? `${key}-hint` : "", errors[key] ? `${key}-error` : ""].filter(Boolean).join(" ") || undefined;

  const error = (key: Field) =>
    errors[key] && (
      <p id={`${key}-error`} className="mt-2 flex gap-2 text-sm leading-normal text-white">
        <span aria-hidden="true" className="text-signal-red">
          ●
        </span>
        {form.errors[errors[key]!]}
      </p>
    );

  const text = (
    key: "name" | "phone" | "car" | "budget",
    opts: { type?: string; autoComplete?: string; hint?: string; inputMode?: "tel" } = {},
  ) => (
    <div>
      <label htmlFor={key} className="block font-medium">
        {form.fields[key]}
      </label>
      <input
        id={key}
        name={key}
        type={opts.type ?? "text"}
        inputMode={opts.inputMode}
        autoComplete={opts.autoComplete}
        aria-required="true"
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={describe(key, opts.hint)}
        className={inputClass}
      />
      {/* Hint under the field, so inputs in the two columns line up. */}
      {opts.hint && (
        <p id={`${key}-hint`} className="mt-1.5 text-sm leading-normal text-silver">
          {opts.hint}
        </p>
      )}
      {error(key)}
    </div>
  );

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="relative grid gap-6 rounded-xl bg-graphite p-5 md:grid-cols-2 lg:p-8">
      {text("name", { autoComplete: "name" })}
      {text("phone", { type: "tel", inputMode: "tel", autoComplete: "tel", hint: form.hints.phone })}
      {text("car")}
      {text("budget", { hint: form.hints.budget })}

      <div className="md:col-span-2">
        <label htmlFor="country" className="block font-medium">
          {form.fields.country}
        </label>
        <select
          id="country"
          name="country"
          defaultValue=""
          aria-invalid={errors.country ? true : undefined}
          aria-describedby={describe("country")}
          className={`${inputClass} md:max-w-[calc(50%-0.75rem)]`}
        >
          <option value="">—</option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {countryNames[c]}
            </option>
          ))}
        </select>
        {error("country")}
      </div>

      <div className="md:col-span-2">
        <label htmlFor="message" className="block font-medium">
          {form.fields.message}
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          maxLength={1000}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describe("message")}
          className={inputClass}
        />
        {error("message")}
      </div>

      {/* Spam trap: invisible, out of the Tab order and hidden from screen readers. Bots fill it; people never see it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="md:col-span-2">
        <button type="submit" disabled={status === "sending"} className="btn btn-primary glow w-full disabled:opacity-60 md:w-auto">
          {status === "sending" ? actions.sending : actions.send}
        </button>
        <p role="status" className="mt-4 min-h-6 leading-normal">
          {status === "success" && form.success}
          {status === "failure" && form.failure}
        </p>
      </div>
    </form>
  );
}
