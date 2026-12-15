export function makeEnvelope(options:{encryptionKey:Buffer;idempotencyKey:Buffer;keyId:string}):
 (requestId:string,payload:{note:string;[key:string]:unknown})=>Record<string,unknown>;
export function openEnvelope(options:{keysById:Map<string,Buffer>},requestId:string,row:unknown):unknown;
