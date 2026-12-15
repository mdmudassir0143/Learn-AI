import type { Lesson } from "@/lib/types";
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

/** Every written lesson, in order. Add new ones here. */
export const LESSONS: Lesson[] = [l1, l2, l3, l4, l5, l6, l7, l8, l9, l10, l11, l12, l13, l14, l15, l16, l17, l18, l19];
export const lessonBy = (n: number) => LESSONS.find((l) => l.n === n);
/** Lessons shown early. They can be read but not finished yet. */
export const PREVIEWS = new Set<number>();
