import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "MARTES FINANCE", template: "%s · MARTES FINANCE" },
  description: "A inteligência financeira ao alcance de todos.",
  applicationName: "MARTES FINANCE",
  appleWebApp: { title: "MARTES" },
};

export const viewport: Viewport = { themeColor: "#071330" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-AO" data-scroll-behavior="smooth">
      <body className="font-sans antialiased">
        {process.env.NEXT_PUBLIC_TEST_ENV && (
          <p className="bg-amber-100 p-2 text-center text-sm font-semibold text-amber-900">Ambiente de testes: use apenas dados fictícios.</p>
        )}
        {children}
      </body>
    </html>
  );
}
