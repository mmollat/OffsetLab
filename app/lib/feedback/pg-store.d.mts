import type {Pool} from "pg";
import type {SubmitResult} from "./intake.mjs";
export function bindFeedbackStore(pool:Pool, opts?:{sealed?:boolean}):
 (id:string,bucket:Buffer,payload:Record<string,unknown>)=>Promise<SubmitResult>;
