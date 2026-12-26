import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DiplomaTrust",
  description: "Consent-based verification of Rwandan diplomas",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
