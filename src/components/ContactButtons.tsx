import type { Dictionary } from "@/lib/i18n";
import { contactLinks, type ContactLinks } from "@/lib/contact";

type Channel = "viber" | "whatsapp" | "telegram" | "tiktok";

const LABELS: Record<Channel, string> = {
  viber: "Viber",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  tiktok: "TikTok",
};

/**
 * Messenger / social buttons. The visible label is the app name; screen readers hear
 * "Scrie-ne pe Viber" (the visible word stays part of the name, for voice control).
 * variant "buttons": outlined buttons. variant "links": plain text links (footer).
 */
export function ContactButtons({
  writeOn,
  channels = ["viber", "whatsapp", "telegram"],
  variant = "buttons",
}: {
  writeOn: Dictionary["contact"]["writeOn"];
  channels?: Channel[];
  variant?: "buttons" | "links";
}) {
  const links: ContactLinks = contactLinks();
  return (
    <ul role="list" className={variant === "buttons" ? "flex flex-wrap gap-3" : "flex flex-wrap gap-x-5 gap-y-2"}>
      {channels.map((c) => (
        <li key={c}>
          <a
            href={links[c]}
            className={
              variant === "buttons"
                ? "btn btn-sm glow border border-steel text-white hover:border-headlight"
                : "glow rounded text-silver transition-colors hover:text-white"
            }
          >
            {c !== "tiktok" && <span className="sr-only">{writeOn} </span>}
            {LABELS[c]}
          </a>
        </li>
      ))}
    </ul>
  );
}
