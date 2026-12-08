"use client";

import { useId, useState } from "react";
import { prefilledLinks } from "@/lib/contact";

/**
 * The FAQ's way out: type the question here, then open WhatsApp or Viber with it already written.
 * Nothing is sent from the site; the visitor still presses Send in the app.
 * Without JavaScript the two links still open the chats, just empty.
 */
export function AskQuestion({
  label,
  placeholder,
  prefix,
  via,
}: {
  label: string;
  placeholder: string;
  prefix: string;
  via: string;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const links = prefilledLinks(text.trim() ? prefix + text.trim() : "");
  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      <textarea
        id={id}
        rows={3}
        maxLength={500}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="glow mt-2 block w-full resize-y rounded-md border border-field-line bg-black px-3 py-3 text-white placeholder:text-silver"
      />
      <ul role="list" className="mt-4 flex flex-wrap gap-3">
        {(["whatsapp", "viber"] as const).map((c) => (
          <li key={c}>
            <a href={links[c]} className="btn btn-sm glow border border-steel text-white hover:border-headlight">
              <span className="sr-only">{via} </span>
              {c === "whatsapp" ? "WhatsApp" : "Viber"}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
