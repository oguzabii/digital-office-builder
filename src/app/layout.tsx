import type { Metadata } from "next";
import "./globals.css";
import { OfficeStateProvider } from "@/components/providers/OfficeStateProvider";

export const metadata: Metadata = {
  title: {
    default: "Digital Office Builder — Bauen Sie Ihr digitales Büro",
    template: "%s · Digital Office Builder",
  },
  description:
    "Erstellen Sie Ihr digitales Büro, wählen Sie KI-Mitarbeiter aus und lassen Sie tägliche Büroarbeit digital erledigen.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className="h-full">
      <body className="min-h-full">
        <OfficeStateProvider>{children}</OfficeStateProvider>
      </body>
    </html>
  );
}
