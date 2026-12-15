const categories = new Set(["incorrect_spec","missing_data","app_bug"]);
const surfaces = new Set(["torque","fitment","compare","tools"]);
const catalogFields = new Set(["make","model","year","trim","rowId","fastener","component","shownValue","shownUnits"]);
const plain = value => value !== null && typeof value === "object" && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype;
const short = (s,max) => {
 if(typeof s!=="string"||s.length>max||/[\u0000-\u001f\u007f]/.test(s)) throw Error("invalid_text");
 return s.trim();
};
export function normalizeReport(body) {
 if(!plain(body)||Object.keys(body).some(k=>!["category","surface","context","note","sourceUrl","version","clientId"].includes(k))) throw Error("unknown_fields");
 const {category,surface}=body;
 if(!categories.has(category)||!surfaces.has(surface)) throw Error("invalid_type");
 if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(body.clientId??"")) throw Error("invalid_receipt_token");
 const version=short(body.version,32);
 if(!/^\d+\.\d+\.\d+\s?\(\d{1,9}\)$/.test(version)) throw Error("invalid_version");
 const note=body.note===undefined?"":short(body.note.replace(/\r\n|\r|\n/g," "),1500);
 let sourceUrl="";
 if(body.sourceUrl) {
  const u=new URL(short(body.sourceUrl,500));
  if(u.protocol!=="https:"||u.username||u.password) throw Error("invalid_source");
  // Store for human review only; never fetch untrusted URLs inside intake.
  u.search=""; u.hash=""; sourceUrl=u.toString();
 }
 const context={};
 if(body.context!==undefined){
  if(!plain(body.context)||Object.keys(body.context).some(k=>!catalogFields.has(k))) throw Error("unknown_context");
  for(const [k,v] of Object.entries(body.context)) context[k]=short(v,120);
 }
 if(!note&&!sourceUrl&&!context.rowId&&!context.model) throw Error("missing_details");
 const queue=category==="app_bug"?"app":category==="missing_data"&&!context.model?"vehicle_coverage":surface==="torque"?"torque":"vehicle_coverage";
 return {category,surface,context,note,sourceUrl,version,queue,clientId:body.clientId};
}
export function reportRoute({allow,store}) {
 const answer = (status,value)=>Response.json(value,{status,headers:{"cache-control":"no-store"}});
 return async(req,rateKey)=>{
  if(req.method!=="POST") return answer(405,{error:"method"});
  if(req.headers.get("content-type")?.split(";")[0]!=="application/json")return answer(415,{error:"content_type"});
  try{if(!await allow(rateKey))return answer(429,{error:"retry_later"});}
  catch{return answer(503,{error:"try_again"});}
  let normalized;
  try{
   const reader=req.body?.getReader(); if(!reader) return answer(400,{error:"empty"});
   let n=0, body=""; const decoder=new TextDecoder("utf8",{fatal:true});
   for(;;){const {done,value}=await reader.read(); if(done)break; n+=value.byteLength;
    if(n>4096){await reader.cancel().catch(()=>{});return answer(413,{error:"too_large"});}
    body+=decoder.decode(value,{stream:true});
   }
   normalized=normalizeReport(JSON.parse(body+decoder.decode()));
  }catch{return answer(400,{error:"invalid_report"});}
  try{
   const receipt=await store(normalized);
   if(typeof receipt!=="string"||!/^\w{6,50}$/.test(receipt))return answer(503,{error:"not_saved"});
   return answer(201,{receipt});
  }catch{return answer(503,{error:"not_saved"});}
 };
}
