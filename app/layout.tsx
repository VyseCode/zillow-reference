import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nestwell — Find your next home",
  description:
    "Browse homes for sale and rent, save favorites, and connect with local agents.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
