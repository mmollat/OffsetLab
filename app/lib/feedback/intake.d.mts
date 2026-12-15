export type SubmitResult = {outcome:string;receipt?:string|null};
export type Submit = (id:string,bucket:Buffer,payload:{note:string;[key:string]:unknown})=>SubmitResult|Promise<SubmitResult>;
export function createIntake(opts:{rateSecret:Buffer;submit:Submit;trustedBucketSubject:(request:Request)=>string|null}):(request:Request)=>Promise<Response>;
