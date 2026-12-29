"use client";
import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { TOTAL, WEEKS, weekOf, withProduct } from "./course";
import { keyOf, splitKey } from "./records";
import type { CertStatus } from "./certs";
import { EMPTY, nextLesson, type Summary } from "./rules";
import { change, getServerSnapshot, getSnapshot, subscribe } from "./session";
import type { PracticeAnswer, Progress } from "./types";

export type Review = { answers: Record<string, string>; rating: number; finished_at: string | null };
export const NO_REVIEW: Review = { answers: {}, rating: 0, finished_at: null };
export type Evidence = { done: boolean; link: string };

export const Lessons = createContext<{ written: Summary[]; previews: number[] }>({ written: [], previews: [] });
export const useSnapshot = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

export const saveLesson = (n: number, values: Partial<Progress>) => change(keyOf("lesson_progress", n), values);
export const saveReview = (week: number, values: Partial<Review>) => change(keyOf("week_reviews", week), values);
export const saveEvidence = (item: string, values: Partial<Evidence>) => change(keyOf("project_evidence", item), values);
export const saveCert = (id: string, status: CertStatus) => change(keyOf("certifications", id), { status });
export const saveProduct = (product: string) => change(keyOf("profiles", "me"), { product });
export const savePractice = (a: PracticeAnswer) => change(keyOf("practice_answers", crypto.randomUUID()), a);

export function useLearn() {
  const { written, previews } = useContext(Lessons), { data } = useSnapshot();
  return useMemo(() => {
    const progress: Record<number, Progress> = {}, reviews: Record<number, Review> = {}, evidence: Record<string, Evidence> = {};
    const answers: PracticeAnswer[] = [], certs: Record<string, CertStatus> = {};
    let product = "";
    for (const [key, { v }] of Object.entries(data.recs)) {
      const [table, id] = splitKey(key);
      if (table === "lesson_progress" && +id > TOTAL) continue;
      if (table === "week_reviews" && +id > WEEKS.length) continue;
      if (table === "project_evidence" && id.startsWith("sd-")) continue;
      if (table === "practice_answers" && String(v.question).startsWith("sd-")) continue;
      if (table === "lesson_progress") progress[+id] = { ...EMPTY, ...v };
      else if (table === "week_reviews") reviews[+id] = { ...NO_REVIEW, ...v };
      else if (table === "project_evidence") evidence[id] = { done: false, link: "", ...v };
      else if (table === "practice_answers") answers.push(v as PracticeAnswer);
      else if (table === "certifications") certs[id] = (v.status ?? "") as CertStatus;
      else product = String(v.product ?? "");
    }
    const finished = new Set(Object.keys(progress).map(Number).filter((n) => progress[n].finished_at));
    const next = nextLesson(finished);
    const toReview = WEEKS.find((w) => w.lessons.every((l) => finished.has(l.n)) && !reviews[w.n]?.finished_at);
    const week = toReview ?? (next <= 130 ? weekOf(next) : WEEKS[WEEKS.length - 1]);
    return {
      written, previews, progress, reviews, evidence, answers, certs, product, finished, next, toReview, week,
      named: (text: string) => withProduct(text, product),
      isWritten: (n: number) => written.some((l) => l.n === n),
    };
  }, [data, written, previews]);
}
