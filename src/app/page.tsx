// Temporary token preview. Replaced by the /ro and /ru routes in Task 7.
const swatches = [
  ["black", "bg-black border border-steel"],
  ["graphite", "bg-graphite"],
  ["steel", "bg-steel"],
  ["field-line", "bg-field-line"],
  ["silver", "bg-silver"],
  ["headlight", "bg-headlight"],
  ["signal-red", "bg-signal-red"],
  ["white", "bg-white"],
];

export default function TokenPreview() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="font-heading text-metal text-4xl font-bold tracking-[0.2em]">AUTO VIT</h1>
      <p className="mt-4 text-silver">Ș ț ă î â — Привет, автомобиль из США.</p>
      <ul className="mt-8 grid grid-cols-4 gap-4">
        {swatches.map(([name, cls]) => (
          <li key={name}>
            <div className={`h-16 rounded ${cls}`} />
            <p className="mt-2 text-sm text-silver">{name}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
