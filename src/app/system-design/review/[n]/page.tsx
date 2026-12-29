import { notFound } from "next/navigation";
import { DesignReview } from "@/components/systems/Pages";
import { weekNames } from "@/content/systems";

type Props = { params: Promise<{n:string}> };
export const dynamicParams = false;
export function generateStaticParams(){ return weekNames.map((_,i)=>({n:String(i+1)})); }
export async function generateMetadata({params}:Props){
  const {n}=await params;
  const title="Week "+n+" review";
  return {title:{absolute:title+" | Grove · System Design"}};
}
export default async function Page({params}:Props){
  const {n}=await params;
  if(!weekNames[Number(n)-1])notFound();
  return <DesignReview n={Number(n)}/>;
}
