"use client";
import { useState } from "react";
import { PHASES, WEEKS } from "@/lib/course";
import { useSnapshot } from "@/lib/learn";
import { signIn } from "@/lib/session";

const COLORS = ["#ffffff", "#cfe3f8", "#8fb8ee", "#f5a05a", "#e9a3c0", "#1b1f3b"];

export function SignIn() {
  const { signInError } = useSnapshot();
  const [busy, setBusy] = useState(false);
  const go = async () => { setBusy(true); await signIn(); setBusy(false); };
  return (
    <div className="sign">
      <div className="intro">
        <h1>Learn AI engineering one small step at a time</h1>
        <p>130 lessons, already in order. Each one tells you what to learn, what to leave out and what to build.</p>
        <div className="squares" aria-hidden>
          {WEEKS.flatMap((w) => w.lessons.map((l) => <span key={l.n} style={{ background: COLORS[PHASES.findIndex((p) => w.n <= p.to)] }} />))}
        </div>
      </div>
      <main className="door"><div>
        <h2>Sign in or create an account</h2>
        <p>Your progress follows you from laptop to phone.</p>
        <button className="btn dark" disabled={busy} onClick={go}>Continue with Google</button>
        <p role="alert">{signInError}</p>
        <p className="small soft">Use the same Google account each time to find your progress.</p>
      </div></main>
    </div>
  );
}
