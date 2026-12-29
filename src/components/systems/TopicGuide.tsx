"use client";
import type { ReactNode } from "react";
import type guides from "@/content/systems/guides.json";
import type { SystemLesson } from "@/content/systems";
import { experiments } from "@/content/systems/demos";
import s from "./TopicGuide.module.css";

import { Experiment, Walkthrough } from "../VisualLesson";

export type Guide = typeof guides[number];

export function TopicGuide({lesson,guide,i,children}:{
  lesson:SystemLesson;guide:Guide;i:number;children:ReactNode
}){
  const topic=lesson.topics[i], text=guide.topics[i];
  return <div className={"body topicGrid "+s.guide}>
    <section className={"col "+s.story}>
      <p className="eyebrow">Topic {i+1} of 3 · {lesson.skill}</p>
      <h2>{topic.name}</h2>
      <div className={s.analogy}><strong>Picture this</strong><p>{text.analogy}</p></div>
      <p className="read">{text.explain}</p>
      <div className="col"><h3>In practice</h3><p className="read">{topic.text}</p></div>
    </section>
    <div className={s.side}>
      <Walkthrough guide={guide} start={i} names={lesson.path} events={lesson.topics.map(t=>t.example)}/>
      <Experiment demo={experiments[lesson.n]}/>
    </div>
    <div className={s.quiz}>{children}</div>
  </div>;
}
