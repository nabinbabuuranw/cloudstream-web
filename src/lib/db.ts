import {PrismaClient} from '@prisma/client';
const g=globalThis as any;
export const db:PrismaClient=g.__db||new PrismaClient();
if(process.env.NODE_ENV!=='production')g.__db=db;
export const parseArr=(s:string):string[]=>{try{const v=JSON.parse(s);return Array.isArray(v)?v.map(String):[]}catch{return[]}};
