"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useRef } from "react";
import { TOTAL } from "@/lib/course";
import { Lessons, useLearn, useSnapshot } from "@/lib/learn";
import { duePractice, type Summary } from "@/lib/rules";
import { tryAgain } from "@/lib/session";
import { SignIn } from "./SignIn";

const TABS = [
  ["/", "Home", "M4 11l8-7 8 7v9H4z"], ["/course", "Course", "M4 6h16M4 12h16M4 18h10"], ["/practice", "Practice", "M20 12a8 8 0 1 1-3-6.2M20 3v5h-5"],
  ["/projects", "Projects", "M3 7h7l2 3h9v10H3z"], ["/certifications", "Certifications", "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14 7 22l5-3 5 3-1.5-8", "Certs"], ["/notes", "Notes", "M6 3h12v18H6zM9 8h6M9 12h6"], ["/library", "Library", "M5 4h5v16H5zM14 4h5v16h-5z"],
];

export function Shell({ written, previews, children }: { written: Summary[]; previews: number[]; children: React.ReactNode }) {
  const { status } = useSnapshot();
  const lessons = useMemo(() => ({ written, previews }), [written, previews]);
  if (status === "loading") return <p className="wait" role="status">Opening your course</p>;
  if (status === "signed-out") return <SignIn />;
  return <Lessons.Provider value={lessons}><Frame>{children}</Frame></Lessons.Provider>;
}

function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname(), L = useLearn(), { finished } = L, due = duePractice(L.written, L.progress, L.answers);
  const active = (href: string) => (href === "/" ? path === "/" || path.startsWith("/lesson") || path.startsWith("/review") : path === href);
  return (
    <div className="app">
      <aside className="side">
        <nav className="tabs" aria-label="Main">
          {TABS.map(([href, name, icon, short]) => (
            <Link key={href} href={href} className={href === "/notes" ? "deskOnly" : undefined} aria-current={active(href) ? "page" : undefined}>
              <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg>
              {short ? <><span className="long">{name}</span><span className="short" aria-hidden>{short}</span></> : <span>{name}</span>}{href === "/practice" && due > 0 && <span className="due" aria-label={`${due} questions due`}>{due}</span>}
            </Link>
          ))}
        </nav>
        <div className="sum">
          <strong>{finished.size} of {TOTAL} lessons</strong>
          <div className="bar"><span style={{ width: `${(finished.size / TOTAL) * 100}%` }} /></div>
          <SaveStatus />
        </div>
        <Link className="btn acct" href="/account" aria-current={path === "/account" ? "page" : undefined}>Your account</Link>
        <Me here={path === "/account" || path === "/notes"} path={path} />
      </aside>
      <main className="main"><div>{children}</div></main>
    </div>
  );
}

/** On phones: a profile button in the top corner, with Notes and the account behind it. */
function Me({ here, path }: { here: boolean; path: string }) {
  const menu = useRef<HTMLDivElement>(null), close = () => menu.current?.hidePopover();
  return (
    <>
      <button className={`me${here ? " here" : ""}`} popoverTarget="me-menu" aria-label="Profile menu">
        <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
      </button>
      <div id="me-menu" ref={menu} popover="auto" className="meMenu">
        <Link href="/notes" onClick={close} aria-current={path === "/notes" ? "page" : undefined}>
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12v18H6zM9 8h6M9 12h6" /></svg>Notes
        </Link>
        <Link href="/account" onClick={close} aria-current={path === "/account" ? "page" : undefined}>
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>Your account
        </Link>
      </div>
    </>
  );
}

function SaveStatus() {
  const { sync, status } = useSnapshot();
  if (sync === "failed") return <p className="small" role="status">Not saved to your account yet. Your work is safe on this device. <button className="link" onClick={tryAgain}>Try again</button></p>;
  if (sync === "full") return <p className="small" role="alert">This browser can&apos;t store more. Your newest changes may be lost if you close the page.</p>;
  if (status === "device") return <p className="small soft saved" role="status">Saved on this device only</p>;
  // Saving to the account is automatic, so it is only announced to screen readers. Problems still show above.
  return <p className="sr" role="status">{sync === "saving" ? "Saving" : "Saved to your account"}</p>;
}
