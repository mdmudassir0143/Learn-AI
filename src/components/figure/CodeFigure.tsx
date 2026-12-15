"use client";
import { useEffect, useRef, useState } from "react";
import HL from "./kernel";
import { CODE, REST, TOUR, RANGE, mount } from "./editor";
import s from "./CodeFigure.module.css";

type Token = [string, string];
const LINES = CODE as [number, Token[]][];

/** The Hairline editor figure, and under it the line it has lifted, written out in the same colours. */
export function CodeFigure() {
  const stage = useRef<HTMLDivElement>(null);
  const [line, setLine] = useState<number>(REST);
  useEffect(() => {
    const el = stage.current!;
    HL.inject(document);
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, el);
    const read = { set textContent(v: string) { const m = /^line (\d+)/.exec(v); setLine(m ? Number(m[1]) - 1 : REST); } };
    const fig = mount({ stage: el, svg, read }, RANGE[1]);
    const walk = HL.tour(el, TOUR);
    return () => { walk.stop(); fig.destroy(); svg.remove(); };
  }, []);
  const [indent, words] = LINES[line];
  return (
    <div className={s.wrap}>
      <div ref={stage} className={s.stage} data-hairline="editor" data-hairline-theme="dark" role="img"
        aria-label="Python code drawn as blocks on a board. The line under the pointer lifts out." />
      <p className={s.code} aria-hidden>
        <span className={s.ln}>{String(line + 1).padStart(2, "0")}</span>
        <span>{" ".repeat(indent)}{words.map(([w, role], i) => <span key={i} className={s[role]}>{i ? " " : ""}{w}</span>)}</span>
      </p>
    </div>
  );
}
