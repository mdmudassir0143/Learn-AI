import guides from "@/content/ai-guides.json";
import cases from "@/content/cases.json";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/lesson/LessonView";
import { lessonBy, LESSONS } from "@/content";

export const dynamicParams = false;
export const generateStaticParams = () => LESSONS.map((l) => ({ n: String(l.n) }));
type Props = { params: Promise<{ n: string }> };

export async function generateMetadata({ params }: Props) {
  const n = Number((await params).n), l = lessonBy(n);
  return { title: l ? `Lesson ${l.n}: ${l.title}` : "Lesson" };
}
export default async function Page({ params }: Props) {
  const n = Number((await params).n);
  const lesson = lessonBy(n);
  if (!lesson) notFound();
  const examples = cases[String(n) as keyof typeof cases];
  // Pass only this lesson and reserve example three for the graded quiz.
  const guide = {...guides[n-1], comparisons:examples?.map(({args,expr,bug,examples,fix})=>({
    args,expr,bug,fix,samples:examples.slice(0,2)
  }))};
  return <LessonView key={lesson.n} lesson={lesson} guide={guide} />;
}
