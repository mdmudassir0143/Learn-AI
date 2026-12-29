import { LIBRARY, planned, weekOf } from "@/lib/course";
import { drills } from "./drills";
import cases from "./labs.json";

export const LABS = cases.map(row => {
  const { n, question, reference, ...content } = row;
  const week = weekOf(n);
  const resource = LIBRARY.find(r => r.name === reference);
  if (!resource) throw new Error("Missing reading for lab " + n);
  return {
    ...planned(n), ...content, resource, exercise: drills[n], practice: [question],
    skill: week.n >= 26 ? "Portfolio and interviews" : week.n >= 24 ? "Product delivery" : week.title,
  };
});
export type Lab = typeof LABS[number];
export const labBy = (n: number) => LABS.find(l => l.n === n);
