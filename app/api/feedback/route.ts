import { isIP } from "node:net";
import { Pool } from "pg";
import { createIntake } from "../../lib/feedback/intake.mjs";
import { makeEnvelope } from "../../lib/feedback/report-envelope.mjs";
import { bindFeedbackStore } from "../../lib/feedback/pg-store.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
let handler: ReturnType<typeof createIntake> | undefined;
const disabled = () => Response.json({error:"not_found"},{status:404,headers:{"Cache-Control":"no-store"}});

export async function POST(request: Request) {
  const mode=process.env.ISSUE_REPORTS_MODE;
  const host=request.headers.get("host");
  const configHost=process.env.VERCEL_URL;
  const local=process.env.NODE_ENV==="development" && mode==="local-qa" && host==="127.0.0.1:54380";
  const preview=process.env.VERCEL==="1" && process.env.VERCEL_ENV==="preview" &&
    mode==="private-preview" && typeof configHost==="string" &&
    /^[a-z0-9-]+\.vercel\.app$/.test(configHost) && host===configHost &&
    request.headers.get("x-forwarded-proto")==="https";
  if(!local&&!preview) return disabled();
  if(!handler) {
    const dsn=process.env.ISSUE_REPORTS_WRITER_DSN;
    const rateKey=process.env.ISSUE_REPORTS_HMAC_KEY;
    if(!dsn||!rateKey||!/^[0-9a-f]{64}$/i.test(rateKey)) return disabled();
    try {
      const db=new URL(dsn);
      if(db.protocol!=="postgresql:"||!/^offset_feedback_writer_login(?:\.[a-z0-9]+)?$/.test(db.username)) return disabled();
      if(local && (db.hostname!=="127.0.0.1"||db.pathname!=="/postgres")) return disabled();
      if(preview && (db.hostname!==process.env.ISSUE_REPORTS_STAGING_DB_HOST||
                    db.searchParams.get("sslmode")!=="verify-full")) return disabled();
      const ca = preview ? process.env.ISSUE_REPORTS_DATABASE_CA : undefined;
      if(preview && (!ca || !ca.startsWith("-----BEGIN CERTIFICATE-----"))) return disabled();
      if(preview && [...db.searchParams.keys()].some(key => key !== "sslmode")) return disabled();
      db.searchParams.delete("sslmode");
      const pool=new Pool({connectionString:db.toString(),ssl:preview?{ca,rejectUnauthorized:true}:undefined,max:2,connectionTimeoutMillis:3500,idleTimeoutMillis:10000,query_timeout:4500});
      pool.on("error",()=>{ /* Frontend receives only a generic failure. */ });
      const encryptionKey=process.env.ISSUE_REPORTS_ENVELOPE_KEY;
      const fingerprintKey=process.env.ISSUE_REPORTS_FINGERPRINT_KEY;
      if(preview && (![encryptionKey,fingerprintKey].every(k=>k && /^[0-9a-f]{64}$/i.test(k)) ||
          [encryptionKey,fingerprintKey].includes(rateKey))) return disabled();
      const seal=preview ? makeEnvelope({encryptionKey:Buffer.from(encryptionKey!,"hex"),
        idempotencyKey:Buffer.from(fingerprintKey!,"hex"),keyId:"preview-1"}) : null;
      const submit=bindFeedbackStore(pool,{sealed:!!seal});
      handler=createIntake({rateSecret:Buffer.from(rateKey,"hex"),
        submit:(id,bucket,payload)=> preview && !payload.note.startsWith("HOSTED-QA ONLY:")
          ? {outcome:"invalid"} : submit(id,bucket,seal ? seal(id,payload) : payload),
        trustedBucketSubject: req=>{
          if(local) return "local-simulator";
          const address=req.headers.get("x-vercel-forwarded-for");
          return address&&isIP(address) ? address : null;
        }
      });
    } catch { return disabled(); }
  }
  return handler(request);
}
