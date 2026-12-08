"use client";
import { useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { prefilledLinks } from "@/lib/contact";
import { composeRequest, LIMITS, validateRequest, type RequestErrors, type RequestInput } from "@/lib/validate-request";

type Field = keyof RequestInput;
type App = "whatsapp" | "viber";

const FIELD_ORDER: Field[] = ["name", "car", "budget", "country", "message"];
const COUNTRIES = ["usa", "europe", "korea", "china", "any"] as const;
const APP_NAME: Record<App, string> = { whatsapp: "WhatsApp", viber: "Viber" };

const inputClass =
  "glow mt-2 block w-full rounded-md border border-field-line bg-black px-3 py-3 text-white placeholder:text-silver aria-[invalid=true]:border-signal-red";

/**
 * No server: the two submit buttons check the fields, then open WhatsApp or Viber with the request
 * already written to Auto VIT. The visitor presses Send in the app, from their own account.
 * Gets only the texts it needs: a client component's props are serialized into every page.
 */
export function RequestForm({ form, countryNames }: { form: Dictionary["form"]; countryNames: Dictionary["countryNames"] }) {
  const [errors, setErrors] = useState<RequestErrors>({});
  const [opened, setOpened] = useState<App | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const app: App = submitter?.value === "viber" ? "viber" : "whatsapp";
    const fd = new FormData(e.currentTarget);
    const input = Object.fromEntries(FIELD_ORDER.map((k) => [k, String(fd.get(k) ?? "")])) as RequestInput;
    const result = validateRequest(input);
    if (!result.ok) {
      setOpened(null);
      setErrors(result.errors);
      const first = FIELD_ORDER.find((k) => result.errors[k]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setOpened(app);
    // same tab: on phones this hands over to the app; window.open (not location) so tests can watch it
    window.open(prefilledLinks(composeRequest(result.data, form.msg, countryNames))[app], "_self");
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

  const text = (key: "name" | "car" | "budget", opts: { autoComplete?: string; hint?: string } = {}) => (
    <div>
      <label htmlFor={key} className="block font-medium">
        {form.fields[key]}
      </label>
      <input
        id={key}
        name={key}
        type="text"
        autoComplete={opts.autoComplete}
        maxLength={LIMITS[key]}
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
    <form ref={formRef} noValidate onSubmit={onSubmit} className="grid gap-6 rounded-xl bg-graphite p-5 md:grid-cols-2 lg:p-8">
      {text("name", { autoComplete: "name" })}
      {text("car")}
      {text("budget", { hint: form.hints.budget })}

      <div>
        <label htmlFor="country" className="block font-medium">
          {form.fields.country}
        </label>
        <select
          id="country"
          name="country"
          defaultValue=""
          aria-invalid={errors.country ? true : undefined}
          aria-describedby={describe("country")}
          className={inputClass}
        >
          <option value="">{form.countryEmpty}</option>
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
          maxLength={LIMITS.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describe("message")}
          className={inputClass}
        />
        {error("message")}
      </div>

      <div className="md:col-span-2">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" name="via" value="whatsapp" className="btn btn-primary glow">
            {form.sendVia} WhatsApp
          </button>
          <button type="submit" name="via" value="viber" className="btn btn-secondary glow">
            {form.sendVia} Viber
          </button>
        </div>
        <p role="status" className="mt-4 min-h-6 leading-normal">
          {opened && (
            <>
              {form.opened.replace("{app}", APP_NAME[opened])}{" "}
              <span className="text-silver">{form.openedHelp}</span>
            </>
          )}
        </p>
      </div>
    </form>
  );
}
