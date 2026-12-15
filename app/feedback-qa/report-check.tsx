"use client";
import {useRef,useState} from "react";
export default function ReportCheck(){
 const id=useRef<string | null>(null);
 const [status,setStatus]=useState("");
 const busy=useRef(false);
 async function send(){
   if(busy.current) return;
   busy.current=true;
   try {
    id.current??=crypto.randomUUID();
    const response=await fetch("/api/feedback",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
     clientId:id.current, version:"1.0.0 (5)", surface:"tools", category:"app_bug", note:"HOSTED-QA ONLY: synthetic preview receipt check",
    })});
    const result=await response.json();
    setStatus(response.status===201&&result.receipt?`Report received: ${result.receipt}`:`Report did not save (HTTP ${response.status}).`);
   } catch {setStatus("Report request did not complete.");}
   finally {busy.current=false;}
 }
 return <section className="space-y-4"><p>Send synthetic data only. A repeated click should return the same receipt.</p>
 <button type="button" onClick={send}>Submit synthetic report</button><p role="status">{status}</p></section>;
}
