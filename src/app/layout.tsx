import "@fontsource-variable/montserrat";
import "@fontsource-variable/inter";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro">
      <body className="bg-black font-body text-white antialiased">{children}</body>
    </html>
  );
}
