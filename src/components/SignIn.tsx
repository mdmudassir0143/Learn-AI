"use client";
import { Terminal } from "@lucasmarkes/hairline/react";
import { useState } from "react";
import { STEPS } from "@/lib/rules";
import { useSnapshot } from "@/lib/learn";
import { signIn } from "@/lib/session";
import s from "./SignIn.module.css";

export function SignIn() {
  const { signInError } = useSnapshot();
  const [busy, setBusy] = useState(false);
  const go = async () => { setBusy(true); await signIn(); setBusy(false); };
  return (
    <div className={s.page}>
      <header className={s.bar}><span className={s.wordmark}>Learn AI engineering</span></header>
      <main className={s.main}>
        <div className={s.copy}>
          <h1>From Python basics to shipping AI features</h1>
          <p className={s.lede}>A 27-week course you take one short lesson at a time</p>
          <button className={s.google} disabled={busy} onClick={go}>
            <svg viewBox="0 0 24 24" aria-hidden><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h6a5.1 5.1 0 0 1-2.2 3.4v2.8h3.6c2-1.9 3.2-4.7 3.2-8.2z" /><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23z" /><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z" /><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z" /></svg>
            {busy ? "Opening Google" : "Continue with Google"}
          </button>
          <p className={s.alert} role="alert">{signInError}</p>
          <p className={s.note}>Use the same Google account on any device to carry on where you stopped</p>
        </div>
        <figure className={s.figure}>
          <Terminal play theme="dark" intensity={0.6} label="A line drawing of a terminal. The line under the pointer lifts out of its history." />
          <ol className={s.steps} aria-label="Every lesson has five steps">{STEPS.map((step) => <li key={step}>{step}</li>)}</ol>
          <figcaption className={s.caption}>Every lesson: read, write real Python, add to your project, check and explain</figcaption>
        </figure>
      </main>
    </div>
  );
}
