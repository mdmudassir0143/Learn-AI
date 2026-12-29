import type { Metadata, Viewport } from "next";
import { Shell } from "@/components/Shell";
import { LESSONS, PREVIEWS } from "@/content";
import "./globals.css";


export const metadata: Metadata = {
  title: { default: "Grove · AI engineering", template: "%s | Grove · AI engineering" },
  description: "130 lessons in order. Each one tells you what to learn, what to leave out and what to build.",
};
export const viewport: Viewport = { themeColor: "#fcfbf5" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const written = LESSONS.map(({ n, title, skill, practice, topics }) => ({ n, title, skill, practice, reading:topics[0]?.link?.name }));
  return (
    <html lang="en">
      <body><Shell written={written} previews={[...PREVIEWS]}>{children}</Shell></body>
    </html>
  );
}
