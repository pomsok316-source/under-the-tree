import type { Metadata } from "next";
import { Gaegu, Noto_Sans_KR } from "next/font/google";
import Snowfall from "@/components/Snowfall";
import Stars from "@/components/Stars";
import ChristmasCountdown from "@/components/ChristmasCountdown";
import "./globals.css";

const heading = Gaegu({
  variable: "--font-heading",
  weight: ["700"],
  subsets: ["latin"],
  display: "swap",
});

const body = Noto_Sans_KR({
  variable: "--font-body",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "트리밑에",
  description: "친구에게 크리스마스 편지를 받을 수 있는 나만의 링크를 만들어보세요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${heading.variable} ${body.variable} h-full`}>
      <body className="relative min-h-full">
        <Stars />
        <Snowfall />
        <div className="relative z-10">
          <ChristmasCountdown />
          {children}
        </div>
      </body>
    </html>
  );
}
