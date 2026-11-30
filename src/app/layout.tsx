import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coy — Mutual Crush & Discover",
  description: "Private, mutual-only crush discovery built for Coy SDE Intern Assignment.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0B0B0F",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#07070a] text-white antialiased flex justify-center">
        <div className="w-full max-w-[430px] min-h-screen bg-coy-bg border-x border-coy-border/60 flex flex-col relative shadow-2xl overflow-hidden">
          {children}
        </div>
      </body>
    </html>
  );
}
