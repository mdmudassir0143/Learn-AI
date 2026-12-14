import { Review } from "@/components/Pages";
import { WEEKS } from "@/lib/course";

export const dynamicParams = false;
export const generateStaticParams = () => WEEKS.map((w) => ({ week: String(w.n) }));
export const metadata = { title: "Week review" };
export default async function Page({ params }: { params: Promise<{ week: string }> }) {
  return <Review n={Number((await params).week)} />;
}
