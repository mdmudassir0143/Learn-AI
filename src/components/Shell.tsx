"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { TOTAL } from "@/lib/course";
import { Lessons, useLearn, useSnapshot } from "@/lib/learn";
import { duePractice, type Summary } from "@/lib/rules";
import { tryAgain } from "@/lib/session";
import { SignIn } from "./SignIn";
import { useSystems } from "./systems/state";
import { base } from "@/content/systems";
import { Plant, StepSlot } from "./Grove";

const primary = [["/course", "Course"], ["/practice", "Practice"], ["/projects", "Projects"]];
const secondary = [["/notes", "Notes"], ["/library", "Library"], ["/certifications", "Certifications"], ["/account", "Account"]];

export function Shell({ written, previews, children }: { written: Summary[]; previews: number[]; children: React.ReactNode }) {
  const { status } = useSnapshot();
  const lessons = useMemo(() => ({ written, previews }), [written, previews]);
  if (status === "loading") return <p className="wait" role="status">Opening your course</p>;
  if (status === "signed-out") return <SignIn />;
  return <Lessons.Provider value={lessons}><Frame>{children}</Frame></Lessons.Provider>;
}

function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const design = path === base || path.startsWith(base + "/");
  const studying = path.startsWith("/lesson/") || path.startsWith(base + "/lesson/");
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  return (
    <div className={studying ? "app studying" : "app"}>
      <header className="mast"><div>
        <Link className="brand" href={design ? base : "/"} aria-label={design ? "System design home" : "Grove home"}><Plant stage={4} />Grove</Link>
        {studying && <div className="stepSlot" ref={setSlot} />}
        {studying && <button className="quickNotes" aria-haspopup="dialog" onClick={() => document.querySelector<HTMLDialogElement>("#quick-note")?.showModal()}>
          <svg width="18" height="18" aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 3h15v18H5zM2 7h6M2 12h6M2 17h6M11 8h6M11 12h6"/></svg>Notes</button>}
        {design ? <DesignMenu path={path} studying={studying}/> : <AIMenu path={path} studying={studying}/>}
      </div></header>
      <main className="main"><StepSlot.Provider value={slot}>{children}</StepSlot.Provider></main>
      <SaveStatus />
    </div>
  );
}

type MenuProps = {path:string; studying:boolean};
function AIMenu(props:MenuProps){
  const state=useLearn();
  return <Navigation {...props} state={state} design={false}/>;
}
function DesignMenu(props:MenuProps){
  const state=useSystems();
  return <Navigation {...props} state={state} design/>;
}
function Navigation({path, studying, design, state}:MenuProps & {
  design:boolean; state:Pick<ReturnType<typeof useLearn>,"written"|"progress"|"finished"|"answers">
}) {
  const menu = useRef<HTMLDivElement>(null);
  const { finished, written, progress, answers } = state;
  const total=design ? written.length : TOTAL;
  const mainLinks=design ? [[base,"Course"],[base+"/practice","Practice"],[base+"/projects","Projects"]] : primary;
  const extras=design ? [[base+"/notes","Notes"],["/","AI Engineering"],[base+"/account","Account"]] : [["/system-design","System Design"],...secondary];
  const { status } = useSnapshot();
  const due = duePractice(written, progress, answers);
  const link = ([href, name]: string[]) => (
    <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => menu.current?.hidePopover()}>
      {studying && href.endsWith("/notes") ? "All notes" : name}
      {href.endsWith("/practice") && due > 0 && <span className="due" aria-label={`${due} questions due`}>{due}</span>}
    </Link>
  );
  return <nav className="navigation" aria-label="Main">
    {!studying && <div className="primaryLinks">{mainLinks.map(link)}</div>}
    <button className="menuTrigger" popoverTarget="course-menu">
      {!studying && <span className="moreLabel">More</span>}
      <span className="menuLabel">Menu</span>
      <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <div className="courseMenu" ref={menu} id="course-menu" popover="auto">
      <div className="compactLinks">{mainLinks.map(link)}</div>
      {extras.map(link)}
      <div className="summary">
        <strong>{finished.size} of {total} lessons</strong>
        <div className="bar"><span style={{width: `${100 * finished.size / total}%`}}/></div>
        {status === "device" && <span>Saved on this device only</span>}
      </div>
    </div>
  </nav>;
}

function SaveStatus() {
  const { sync, status } = useSnapshot();
  if (sync === "failed") return <p className="small syncWarning" role="status">Not saved to your account yet. Your work is safe on this device. <button className="link" onClick={tryAgain}>Try again</button></p>;
  if (sync === "full") return <p className="small syncWarning" role="alert">This browser can&apos;t store more. Your newest changes may be lost if you close the page.</p>;
  if (status === "device") return null;
  return <p className="sr" role="status">{sync === "saving" ? "Saving" : "Saved to your account"}</p>;
}
