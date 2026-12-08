import Link from "next/link";
import "@fontsource-variable/inter";
import "./globals.css";

export default function NotFound() {
  return (
    <html lang="ro">
      <body className="grid min-h-screen place-items-center bg-black font-body text-white">
        <p>
          Pagina nu există.{" "}
          <Link className="text-headlight underline" href="/ro/">
            Înapoi la Auto VIT
          </Link>
        </p>
      </body>
    </html>
  );
}
