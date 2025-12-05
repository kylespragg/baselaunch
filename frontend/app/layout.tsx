import type { Metadata } from "next";
import { Providers } from "@/lib/providers";
import { Footer } from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "FractionalPE | Tokenized Private Equity",
  description:
    "Access high-grade Private Equity seed rounds through fractional ownership. SEC Regulation A+ compliant security tokens on Base network.",
  keywords: [
    "private equity",
    "tokenized securities",
    "fractional ownership",
    "Base network",
    "security tokens",
    "Regulation A+",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-navy-950 text-slate-200 antialiased">
        <Providers>
          <div className="min-h-screen bg-grid-pattern bg-noise flex flex-col">
            <div className="flex-grow">
              {children}
            </div>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}

