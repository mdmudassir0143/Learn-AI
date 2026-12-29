"use client";
import { useMemo } from "react";
import { useSnapshot, NO_REVIEW, type Review, type Evidence } from "@/lib/learn";
import { splitKey, type RecordState } from "@/lib/records";
import { EMPTY, nextLesson } from "@/lib/rules";
import type { Progress, PracticeAnswer } from "@/lib/types";
import { systems, offset, reviewOffset, weekNames, weekLessons } from "@/content/systems";

export function systemState(data:RecordState) {
  const progress:Record<number,Progress>={}, reviews:Record<number,Review>={}, evidence:Record<string,Evidence>={};
  const answers:PracticeAnswer[]=[];
  for (const [key,{v}] of Object.entries(data.recs)){
    const [table,id]=splitKey(key);
    if(table==="lesson_progress" && +id>offset && +id<=offset+systems.length) progress[+id-offset]={...EMPTY,...v};
    if(table==="week_reviews" && +id>reviewOffset && +id<=reviewOffset+weekNames.length) reviews[+id-reviewOffset]={...NO_REVIEW,...v};
    if(table==="project_evidence" && id.startsWith("sd-")) evidence[id.slice(3)]={done:false,link:"",...v};
    if(table==="practice_answers" && String(v.question).startsWith("sd-")) answers.push({...v,question:String(v.question).slice(3)} as PracticeAnswer);
  }
  const finished = new Set(systems.filter(l=>progress[l.n]?.finished_at).map(l=>l.n));
  const next=nextLesson(finished);
  const review=weekNames.findIndex((_,i)=>!reviews[i+1]?.finished_at && weekLessons(i+1).every(l=>finished.has(l.n)))+1;
  return {progress,reviews,answers,evidence,finished,next,review,written:systems};
}
export function useSystems(){
  const {data}=useSnapshot();
  return useMemo(()=>systemState(data),[data]);
}
