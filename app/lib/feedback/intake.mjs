import { createHmac } from 'node:crypto';
import { normalizeReport } from './report.mjs';
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const known = new Set(['tools','torque','fitment']);
const reply = (status, value) => Response.json(value, { status, headers: { 'Cache-Control': 'no-store' }});
export function createIntake({ submit, rateSecret, trustedBucketSubject }) {
  if (!Buffer.isBuffer(rateSecret) || rateSecret.length < 32) throw new Error('need strong rate secret');
  return async function intake(req) {
    if(req.method !== 'POST') return reply(405, { error: 'method' });
    if(req.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(415, { error: 'content_type' });
    let info;
    try {
      const reader = req.body?.getReader();
      if(!reader) return reply(400,{error:'invalid_report'});
      const decoder=new TextDecoder('utf8',{fatal:true});
      let n=0, body='';
      for(;;) {
        const next=await reader.read();
        if(next.done) break;
        n+=next.value.byteLength;
        if(n>4096) { void reader.cancel().catch(()=>{}); return reply(413,{error:'too_large'}); }
        body+=decoder.decode(next.value,{stream:true});
      }
      info=normalizeReport(JSON.parse(body+decoder.decode()));
      if(!known.has(info.surface)) return reply(400,{error:'invalid_report'});
    } catch { return reply(400,{error:'invalid_report'}); }
    try {
      // Application-provided verified ingress only. No client headers, cookies, or identities here.
      const subject=await trustedBucketSubject(req);
      if(typeof subject!=='string'||!subject||subject.length>128) return reply(503,{error:'not_saved'});
      const bucket=createHmac('sha256',rateSecret).update(subject).digest();
      const payload={
        category: info.category==='app_bug'?'bug':info.category,
        surface: info.surface, note: info.note, source: info.sourceUrl,
        vehicle: Object.fromEntries(Object.entries(info.context).filter(([x])=>['make','model','year','trim'].includes(x))),
        shown: Object.fromEntries(Object.entries(info.context).filter(([x])=>['rowId','component','fastener','shownValue','shownUnits'].includes(x))),
        build: info.version
      };
      const result=await submit(info.clientId.toLowerCase(),bucket,payload);
      if(result?.outcome==='accepted' && uuid.test(result.receipt??'')) return reply(201,{receipt:result.receipt});
      if(result?.outcome==='conflict') return reply(409,{error:'conflict'});
      if(result?.outcome==='rate_limited') return reply(429,{error:'retry_later'});
      if(result?.outcome==='invalid') return reply(400,{error:'invalid_report'});
      return reply(503,{error:'not_saved'});
    } catch { return reply(503,{error:'not_saved'}); }
  };
}
