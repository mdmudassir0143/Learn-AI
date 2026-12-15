/**
 * Editor: a code board lying flat, its Python written as rounded blocks, one
 * per word. The line under the pointer lifts out of the board, its neighbours
 * less, staggered out from it on the 700ms lift curve. At rest the line being
 * run stands a little proud, with its gutter dot lit. The slider is the lift.
 */
import HL from "./kernel";

const { Cam, fit, prism, proj, facing, rings, unproj, seg, tween, tset, tval, tdone, mk, flatDot, place, pointer, put, register, disposer, solid } = HL;

export const CODE = [
  [0, [["def", "kw"], ["summarize", "fn"], ["(expenses):", "var"]]],
  [4, [["total", "var"], ["=", "op"], ["0", "num"]]],
  [4, [["for", "kw"], ["name,", "var"], ["paise", "var"], ["in", "kw"], ["expenses:", "var"]]],
  [8, [["total", "var"], ["+=", "op"], ["paise", "var"]]],
  [4, [["return", "kw"], ["rupees", "fn"], ["(total)", "var"]]],
  [0, []],
  [0, [["week", "var"], ["=", "op"], ["load", "fn"], ['"week-2.csv"', "str"]]],
  [0, [["print", "fn"], ["(summarize(week))", "var"]]],
];
const CU = 3.1, G = 12, TD = 2.4, TH = 2.6, BW = 128, REST_LINE = 2, REST_LIFT = 5;
const X0 = -14, Y0 = -16, X1 = 108, Y1 = (CODE.length - 1) * G + 9;
const text = (j) => " ".repeat(CODE[j][0]) + CODE[j][1].map((t) => t[0]).join(" ");

export function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value;
  const C = Cam(45, 0.5, 2.3);
  fit(C, [[X0, Y0, -5], [X1, Y1, -5], [X1, Y0, 0], [X0, Y1, 0], [BW * 0.6, 2 * G, 26]], 200, 168);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [br, bi] = rings(X0, Y0, X1, Y1, 9, 2);
  put(solid(g), prism(P, front, br, bi, -5, 0));
  mk("path", { d: seg(P(X0 + 2, -8, 0), P(X1 - 2, -8, 0)), class: "nf lo" }, g);
  [0, 1, 2].forEach((k) => place(flatDot(g, C, 1.3, k === 0 ? "dot m" : "dot off"), P(-6 + k * 5, -12, 0)));

  const gut = CODE.map(([, toks]) => (toks.length ? flatDot(g, C, 0.9, "dot off") : null));
  gut.forEach((el, row) => el && place(el, P(-7, row * G, 0)));

  const toks = [];
  CODE.forEach(([ind, words], j) => {
    let x = ind * CU;
    words.forEach(([w, role], k) => {
      const x1 = x + w.length * CU;
      const [ring, inner] = rings(x, j * G - TD, x1, j * G + TD, 2, 0.7);
      toks.push({ j, k, ring, inner, mid: (x + x1) / 2 + j * G, role, z: tween(j === REST_LINE ? REST_LIFT : 0), drawn: NaN });
      x = x1 + CU;
    });
  });
  toks.sort((a, b) => a.mid - b.mid);
  for (const t of toks) {
    t.el = solid(g);
    t.el.sil.classList.add("t-" + t.role);
    t.el.cr.classList.add("t-" + t.role);
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const t of toks) {
      const z = tval(t.z, now);
      if (!tdone(t.z, now)) moving = true;
      if (z === t.drawn) continue;
      t.drawn = z;
      put(t.el, prism(P, front, t.ring, t.inner, z, z + TH));
    }
    return moving;
  });
  bag.add(B.unregister);

  let act = null;
  const fall = [1, 0.34, 0.1];
  function setActive(a) {
    if (a === act) return;
    act = a;
    const now = performance.now(), at = a < 0 ? REST_LINE : a;
    for (const t of toks) {
      const d = Math.abs(t.j - at);
      const z = a < 0 ? (t.j === REST_LINE ? REST_LIFT : 0) : d < fall.length ? lift * fall[d] : 0;
      tset(t.z, z, now, d * 45 + t.k * 18);
      t.el.sil.classList.toggle("hi", t.j === at);
    }
    gut.forEach((el, j) => el && el.setAttribute("class", j === at ? "dot" : "dot off"));
    read.textContent = a < 0 ? "rest" : "line " + (a + 1) + ": " + text(a).trim();
    B.wake();
  }
  setActive(-1);

  function hit(p) {
    const [x, y] = unproj(C, p[0], p[1], 0);
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return -1;
    const j = Math.round(y / G);
    return j >= 0 && j < CODE.length && CODE[j][1].length ? j : -1;
  }
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { lift = v; const a = act; act = null; setActive(a); }, destroy: bag.dispose };
}

export const TOUR = [[150, 120], [205, 175], [250, 225], null];
export const REST = REST_LINE;
export const RANGE = [8, 16, 24];
