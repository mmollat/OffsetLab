import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const KEY_BYTES=32;
const KEY_ID=/^[a-z0-9_-]{1,16}$/;
const UUID=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const CIPHER="aes-256-gcm";
const b64=x=>x.toString("base64url");
const decode=x=>{
 if(typeof x!=="string" || !/^[a-zA-Z0-9_-]*$/.test(x)) throw new Error("bad envelope");
 const bytes=Buffer.from(x,"base64url");
 if(b64(bytes)!==x) throw new Error("bad envelope");
 return bytes;
};
function canonical(x){
 if(x===null||typeof x==="string"||typeof x==="boolean"||
    (typeof x==="number"&&Number.isFinite(x))) return JSON.stringify(x);
 if(Array.isArray(x)) return "["+x.map(canonical).join(",")+"]";
 if(typeof x==="object"&&Object.getPrototypeOf(x)===Object.prototype) {
   return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
 }
 throw new Error("noncanonical feedback");
}
function requireKey(k){
 if(!Buffer.isBuffer(k)||k.length!==KEY_BYTES) throw new Error("need a 256-bit key");
}
const metadata=({category,surface,build})=>({category,surface,build});
const aad=(id,meta,digest,kid)=>Buffer.from(canonical(["offset-feedback-envelope",1,kid,id,meta,digest]));
const fingerprint=(key,id,payload)=>createHmac("sha256",key)
 .update(canonical(["offset-feedback-idempotency",1,id,payload])).digest("hex");
export function makeEnvelope({encryptionKey,idempotencyKey,keyId}){
 requireKey(encryptionKey); requireKey(idempotencyKey);
 if(timingSafeEqual(encryptionKey,idempotencyKey)||!KEY_ID.test(keyId)) throw new Error("invalid feedback key configuration");
 return (requestId,payload)=>{
   if(!UUID.test(requestId)) throw new Error("invalid report ID");
   const meta=metadata(payload);
   const {note,source,vehicle,shown}=payload;
   const protectedFields={note,source,vehicle,shown};
   const digest=fingerprint(idempotencyKey,requestId,{...meta,...protectedFields});
   const iv=randomBytes(12);
   const cipher=createCipheriv(CIPHER,encryptionKey,iv,{authTagLength:16});
   cipher.setAAD(aad(requestId,meta,digest,keyId));
   const ciphertext=Buffer.concat([cipher.update(canonical(protectedFields),"utf8"),cipher.final()]);
   return {...meta,digest,sealed:{v:1,kid:keyId,iv:b64(iv),tag:b64(cipher.getAuthTag()),ct:b64(ciphertext)}};
 };
}
export function openEnvelope({keysById},requestId,row){
 if(!UUID.test(requestId)||!row?.sealed||row.sealed.v!==1||
    !KEY_ID.test(row.sealed.kid)||!/^([0-9a-f]{64})$/.test(row.digest)) throw new Error("bad envelope");
 const {sealed: e,digest}=row;
 const key=keysById.get(e.kid);
 requireKey(key);
 const iv=decode(e.iv),tag=decode(e.tag),ct=decode(e.ct);
 if(iv.length!==12||tag.length!==16||ct.length>4096) throw new Error("bad envelope");
 const meta=metadata(row);
 const cipher=createDecipheriv(CIPHER,key,iv,{authTagLength:16});
 cipher.setAAD(aad(requestId,meta,digest,e.kid));cipher.setAuthTag(tag);
 const data=JSON.parse(Buffer.concat([cipher.update(ct),cipher.final()]).toString("utf8"));
 if(typeof data.note!=="string"||typeof data.source!=="string") throw new Error("bad envelope");
 return {...meta,note:data.note,source:data.source,vehicle:data.vehicle,shown:data.shown};
}
