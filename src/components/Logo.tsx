/** The flat logo for dark backgrounds. 1032×588 is the SVG's own viewBox, so the browser reserves the right space (no layout shift). */
export function Logo({ className = "", label = "Auto VIT" }: { className?: string; label?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/logo-dark.svg" alt={label} width={1032} height={588} className={className} />;
}
