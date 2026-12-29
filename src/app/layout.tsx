import type { Metadata, Viewport } from "next";
import { Shell } from "@/components/Shell";
import { LESSONS, PREVIEWS } from "@/content";
import "./globals.css";


export const metadata: Metadata = {
  title: { default: "Grove · AI engineering", template: "%s | Grove · AI engineering" },
  description: "Learn AI engineering and system design with guided lessons, browser exercises and weekly projects.",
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
