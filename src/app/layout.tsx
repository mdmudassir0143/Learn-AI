import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Familjen_Grotesk } from "next/font/google";
import { Shell } from "@/components/Shell";
import { LESSONS, PREVIEWS } from "@/content";
import "./globals.css";

const body = Atkinson_Hyperlegible({ variable: "--font-body", subsets: ["latin"], weight: ["400", "700"] });
const head = Familjen_Grotesk({ variable: "--font-head", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Learn AI engineering", template: "%s | Learn AI engineering" },
  description: "130 lessons in order. Each one tells you what to learn, what to leave out and what to build.",
};
export const viewport: Viewport = { themeColor: "#eef0f7" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const written = LESSONS.map(({ n, title, skill, practice }) => ({ n, title, skill, practice }));
  return (
    <html lang="en" className={`${body.variable} ${head.variable}`}>
      <body><Shell written={written} previews={[...PREVIEWS]}>{children}</Shell></body>
    </html>
  );
}
