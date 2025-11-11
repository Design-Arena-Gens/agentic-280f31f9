import "./globals.css";
import type { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Word Formatter",
  description: "Instantly reformat Microsoft Word documents with professional presets.",
  icons: { icon: "/favicon.ico" }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="layout-body">
        <div className="layout-container">{children}</div>
      </body>
    </html>
  );
}
