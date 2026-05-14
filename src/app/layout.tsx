import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maqas Barbershop | Premium Grooming",
  description: "Experience the art of premium grooming at Maqas Barbershop.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
