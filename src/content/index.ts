import type { Lesson } from "@/lib/types";
import { GUIDED } from "./guided";
import early from "./early.json";
import { lesson as l1 } from "./lessons/001";
import { lesson as l2 } from "./lessons/002";
import { lesson as l3 } from "./lessons/003";
import { lesson as l4 } from "./lessons/004";
import { lesson as l5 } from "./lessons/005";
import { lesson as l6 } from "./lessons/006";
import { lesson as l7 } from "./lessons/007";
import { lesson as l8 } from "./lessons/008";
import { lesson as l9 } from "./lessons/009";
import { lesson as l10 } from "./lessons/010";
import { lesson as l11 } from "./lessons/011";
import { lesson as l12 } from "./lessons/012";
import { lesson as l13 } from "./lessons/013";
import { lesson as l14 } from "./lessons/014";
import { lesson as l15 } from "./lessons/015";
import { lesson as l16 } from "./lessons/016";
import { lesson as l17 } from "./lessons/017";
import { lesson as l18 } from "./lessons/018";
import { lesson as l19 } from "./lessons/019";
import { lesson as l20 } from "./lessons/020";
import { lesson as l21 } from "./lessons/021";
import { lesson as l22 } from "./lessons/022";
import { lesson as l23 } from "./lessons/023";
import { lesson as l24 } from "./lessons/024";
import { lesson as l25 } from "./lessons/025";
import { lesson as l26 } from "./lessons/026";
import { lesson as l27 } from "./lessons/027";
import { lesson as l28 } from "./lessons/028";
import { lesson as l29 } from "./lessons/029";
import { lesson as l30 } from "./lessons/030";
import { lesson as l31 } from "./lessons/031";
import { lesson as l32 } from "./lessons/032";
import { lesson as l33 } from "./lessons/033";
import { lesson as l34 } from "./lessons/034";
import { lesson as l35 } from "./lessons/035";
import { lesson as l36 } from "./lessons/036";
import { lesson as l37 } from "./lessons/037";
import { lesson as l38 } from "./lessons/038";
import { lesson as l39 } from "./lessons/039";
import { lesson as l40 } from "./lessons/040";
import { lesson as l41 } from "./lessons/041";
import { lesson as l42 } from "./lessons/042";
import { lesson as l43 } from "./lessons/043";
import { lesson as l44 } from "./lessons/044";
import { lesson as l45 } from "./lessons/045";
import { lesson as l46 } from "./lessons/046";
import { lesson as l47 } from "./lessons/047";
import { lesson as l48 } from "./lessons/048";
import { lesson as l49 } from "./lessons/049";

/** Every written lesson, in order. Add new ones here. */
export const LESSONS: Lesson[] = [l1, l2, l3, l4, l5, l6, l7, l8, l9, l10, l11, l12, l13, l14, l15, l16, l17, l18, l19, l20, l21, l22, l23, l24, l25, l26, l27, l28, l29, l30, l31, l32, l33, l34, l35, l36, l37, l38, l39, l40, l41, l42, l43, l44, l45, l46, l47, l48, l49, ...GUIDED];
// Append tasks so saved checkbox positions and previous completions remain valid.
for (const [key, [title, task, evidence]] of Object.entries(early)) {
  const i = Number(key) - 1, lesson = LESSONS[i];
  LESSONS[i] = { ...lesson, build: { ...lesson.build,
    tasks: [...lesson.build.tasks, title + ". " + task, evidence],
  }};
}
export const lessonBy = (n: number) => LESSONS.find((l) => l.n === n);
/** Lessons shown early. They can be read but not finished yet. */
export const PREVIEWS = new Set<number>(LESSONS.map(l=>l.n));
