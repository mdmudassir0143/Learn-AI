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
  return <LessonView key={lesson.n} lesson={lesson} />;
}
