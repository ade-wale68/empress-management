import {env} from 'cloudflare:workers';
import {neon} from '@neondatabase/serverless';
function database(){return neon((env as unknown as {EMPRESS_DATABASE_URL:string}).EMPRESS_DATABASE_URL)}
import {initial,validContent,contacts,contactHref} from '../../content';
export const dynamic='force-dynamic';
const reply=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
const fields:Record<string,string[]>={creator:['name','email','profile','note'],booking:['name','email','date','time','zone','note'],application:['name','email','role','note','portfolio'],referral:['name','email','profile','note'],testimonial:['name','email','note']};
const statuses:Record<string,string[]>={creator:['New','In review','Contacted','Closed'],booking:['New','In review','Confirmed','Closed'],application:['New','In review','Contacted','Closed'],referral:['New','In review','Contacted','Closed'],testimonial:['New','Published','Hidden']};
async function setting(k:string){return (await database()`SELECT value FROM settings WHERE key=${k}`)[0]?.value}
async function content(){return {...initial,...JSON.parse(await setting('content')||'{}')}}
async function admin(req:Request){
 const user=req.headers.get('oai-authenticated-user-id');
 if(!user)return false;
 const owner=await setting('owner');
 if(owner)return user===owner;
 const email=req.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
 if(!email)return false;
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email));
 if(Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')!=='1b284a8108ce8fa7e993112a0c400728fa0175a1ebee6d76f62ccb385c84cb7f')return false;
 await database()`INSERT INTO settings(key,value) VALUES('owner',${user}) ON CONFLICT(key) DO NOTHING`;
 return user===await setting('owner');
}
export async function GET(req:Request){
 if(new URL(req.url).searchParams.has('admin')){
 if(!await admin(req))return reply({error:'Owner access required.',signedIn:!!req.headers.get('oai-authenticated-user-id'),claimed:!!await setting('owner')},403);
 const rows=await database()`SELECT * FROM submissions ORDER BY created DESC`;
 return reply({content:await content(),rows:rows.map(r=>({...r,created:Number(r.created),body:JSON.parse(String(r.body))}))})}
 const rows=await database()`SELECT body FROM submissions WHERE kind='testimonial' AND status='Published' ORDER BY created DESC`;
 return reply({content:await content(),reviews:rows.map(r=>{const b=JSON.parse(r.body);return {name:b.name,note:b.note}})})}
export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).origin)return reply({error:'Invalid origin.'},403);
 const raw=await req.text();if(raw.length>180000)return reply({error:'Submission too large.'},413);
 let x;try{x=JSON.parse(raw)}catch{return reply({error:'Invalid request.'},400)}if(!x||typeof x!=='object')return reply({error:'Invalid request.'},400);
 if(x.action==='save'||x.action==='update'){
 if(!await admin(req))return reply({error:'Owner access required.'},403);
 if(x.action==='save'){if(!validContent(x.content)||![x.content.logo,x.content.heroImage].every(s=>/^\/(?!\/)|^https:\/\//.test(s)))return reply({error:'Complete all content fields and use valid image paths.'},400);
 if(contacts.some(([key])=>x.content[key].trim() && !contactHref(key,x.content[key])))return reply({error:'Enter HTTPS social links and a valid email address, or leave the fields blank.'},400);
 await database()`INSERT INTO settings(key,value) VALUES('content',${JSON.stringify(x.content)}) ON CONFLICT(key) DO UPDATE SET value=excluded.value`}
 else{const row=(await database()`SELECT kind FROM submissions WHERE id=${String(x.id)}`)[0];if(!row||!statuses[row.kind]?.includes(x.status))return reply({error:'Invalid status.'},400);
 await database()`UPDATE submissions SET status=${x.status} WHERE id=${x.id}`}return reply({ok:true})}
 if(x.action==='editReview'){
 if(!await admin(req))return reply({error:'Owner access required.'},403);
 if(typeof x.note!=='string'||!x.note.trim()||x.note.length>3000||typeof x.name!=='string'||!x.name.trim()||x.name.length>120)return reply({error:'Check the display name and testimonial.'},400);
 const result=await database()`UPDATE submissions SET body=(body::jsonb || jsonb_build_object('name',${x.name.trim()}::text,'note',${x.note.trim()}::text))::text WHERE id=${String(x.id)} AND kind='testimonial' RETURNING id`;
 return result.length?reply({ok:true}):reply({error:'Testimonial unavailable.'},404)}
 const allowed=Object.hasOwn(fields,x.kind)?fields[x.kind]:null;
 if(!allowed||x.consent!==true||!x.body)return reply({error:'Please complete the form.'},400);
 const b:Record<string,string>={};for(const k of allowed){const v=x.body[k]??'';if(typeof v!=='string'||v.length>3000||(!v.trim()&&!['portfolio','note'].includes(k)))return reply({error:'Please check your details.'},400);b[k]=v.trim()}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)||(!b.note&&['testimonial','application'].includes(x.kind)))return reply({error:'Enter a valid email and complete required fields.'},400);
 if(x.kind==='booking'&&(!/^\d{4}-\d{2}-\d{2}$/.test(b.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time)||b.date<new Date(Date.now()-86400000).toISOString().slice(0,10)))return reply({error:'Choose a future appointment time.'},400);
 if(x.kind==='application'&&!(await content()).jobs.some((j:any)=>j.title===b.role&&j.status!=='Closed'))return reply({error:'This role is unavailable.'},400);
 await database()`INSERT INTO submissions(id,kind,body,status,created) VALUES(${crypto.randomUUID()},${x.kind},${JSON.stringify(b)},'New',${Date.now()})`;return reply({ok:true},201)}
