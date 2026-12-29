import { notFound } from "next/navigation";
import { DesignLesson } from "@/components/systems/DesignLesson";
import guides from "@/content/systems/guides.json";
import { systems } from "@/content/systems";

type Props = { params: Promise<{n:string}> };
export const dynamicParams = false;
export function generateStaticParams(){ return systems.map((_,i)=>({n:String(i+1)})); }
export async function generateMetadata({params}:Props){
  const {n}=await params;
  const title=systems[Number(n)-1]?.title;
  return {title:{absolute:title+" | Grove · System Design"}};
}
export default async function Page({params}:Props){
  const {n}=await params;
  if(!systems[Number(n)-1])notFound();
  return <DesignLesson n={Number(n)} guide={guides[Number(n)-1]}/>;
}
