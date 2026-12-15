import { headers } from "next/headers";
import { notFound } from "next/navigation";
import ReportCheck from "./report-check";
export const dynamic="force-dynamic";
export default function FeedbackQA(){
  if(process.env.VERCEL!=="1"||process.env.VERCEL_ENV!=="preview"||
    process.env.ISSUE_REPORTS_MODE!=="private-preview"||
    headers().get("host")!==process.env.VERCEL_URL) notFound();
  return <main className="mx-auto max-w-xl p-6"><h1>Private feedback QA</h1><ReportCheck/></main>;
}
