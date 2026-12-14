import type { Lesson } from "@/lib/types";
import { lesson as l1 } from "./lessons/001";
import { lesson as l2 } from "./lessons/002";
import { lesson as l3 } from "./lessons/003";
import { lesson as l4 } from "./lessons/004";
import { lesson as l18 } from "./lessons/018";
import { lesson as l19 } from "./lessons/019";

/** Every written lesson, in order. Add new ones here. */
export const LESSONS: Lesson[] = [l1, l2, l3, l4, l18, l19];
export const lessonBy = (n: number) => LESSONS.find((l) => l.n === n);
/** Lessons shown early. They can be read but not finished yet. */
export const PREVIEWS = new Set([18, 19]);
