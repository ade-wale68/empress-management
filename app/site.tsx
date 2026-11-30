'use client';
import {useEffect,useRef,useState} from 'react';
import {ThemeSwitch} from './preferences';
import {contacts,contactHref,initial} from './content';
import Intake from './form';
import Admin from './studio';
export function Icon({name,size=25}:{name:string,size?:number}){
 const p:Record<string,React.ReactNode>={spark:<><path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7Z"/><path d="m20 2 .6 1.4L22 4l-1.4.6L20 6l-.6-1.4L18 4l1.4-.6Z"/></>,growth:<><path d="M3 19h18M5 15l5-6 4 3 6-8m-5 0h5v5"/></>,chat:<><path d="M20.5 11a8.5 7.4 0 0 1-8.5 7.4c-1.2 0-2.6-.2-3.7-.7L3 20l1.2-5A7 7 0 0 1 3.5 11a8.5 7.4 0 1 1 17 0Z"/><path d="M8 11h.1m3.9 0h.1m3.9 0h.1" strokeWidth="2.5"/></>,cal:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18"/></>,menu:<path d="M3 6h18M3 12h18M3 18h18"/>};
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">{p[name]||p.spark}</svg>
}
function Kicker({children}:{children:React.ReactNode}){return <div className="kicker"><i/>{children}</div>}
const nav=[['/','Home'],['/about','About'],['/services','Services'],['/sourcing','Creator sourcing'],['/careers','Careers']];
export default function Site({section}:{section:string}){
 const [c,C]=useState(initial),[reviews,R]=useState<{name:string,note:string}[]>([]),[open,O]=useState(false),[err,E]=useState(false);
 useEffect(()=>{fetch('/api/agency').then(async r=>{if(!r.ok)throw Error();const d=await r.json() as {content:typeof initial,reviews:{name:string,note:string}[]};C(d.content);R(d.reviews)}).catch(()=>E(true))},[]);
 useEffect(() => {
   if (section === 'admin' || !('IntersectionObserver' in window)) return;
   const observer = new IntersectionObserver(entries => {
     for (const entry of entries) {
       if (entry.isIntersecting) {
         entry.target.classList.add('entered');
         observer.unobserve(entry.target);
       }
     }
   }, {threshold: 0.12});
   const elements = document.querySelectorAll('main .card, main .pathways > div, main .split > div');
   elements.forEach(element => observer.observe(element));
   return () => {
     observer.disconnect();
   };
 }, [section, c]);
 const [motionPaused, setMotionPaused] = useState(false);
 const menuButton = useRef<HTMLButtonElement>(null);
 useEffect(() => {
   if (!open) return;
   const wideScreen = window.matchMedia('(min-width: 961px)');
   function onResize() { if (wideScreen.matches) O(false); }
   function onKey(event: KeyboardEvent) {
     if (event.key === 'Escape') {
       O(false);
       menuButton.current?.focus();
     }
   }
   function onOutside(event: PointerEvent) {
     if (event.target instanceof Element && !event.target.closest('header')) O(false);
   }
   wideScreen.addEventListener('change', onResize);
   document.addEventListener('keydown', onKey);
   document.addEventListener('pointerdown', onOutside);
   return () => {
     wideScreen.removeEventListener('change', onResize);
     document.removeEventListener('keydown', onKey);
     document.removeEventListener('pointerdown', onOutside);
   };
 }, [open]);
 const activeContacts = contacts.flatMap(([key, label]) => {
   const href = contactHref(key, c[key]);
   return href ? [{key, label, href}] : [];
 });
 const contactLogos = activeContacts.length > 0 && (
   <div className="contactRow" role="group" aria-label="Contact channels">
     {activeContacts.map(({key, label, href}) => (
       <a key={key} href={href} aria-label={label} title={label}>
         <i aria-hidden="true" style={{maskImage: `url(/contact/${key}.svg)`}}/>
       </a>
     ))}
   </div>
 );
 const home=section==='home';
 const brand=<a className="brand" href="/"><img src={c.logo} alt=""/><span>{c.brand.split(' ')[0]}<small>{c.brand.split(' ').slice(1).join(' ')}</small></span></a>;
 const services=<div className="cards">{c.services.map((s,i)=><article className="card" key={i}><div className="icon"><Icon name={s.icon}/></div><h3>{s.title}</h3><p>{s.description}</p></article>)}</div>;
 const consultation=<a className="gold" href="/book"><Icon name="cal" size={17}/>Book a consultation</a>;
 return <><header><div className="bar wrap">{brand}<button className="toggle" ref={menuButton} aria-controls="main-navigation" onClick={()=>O(!open)} aria-expanded={open} aria-label="Toggle navigation"><Icon name="menu"/></button><nav id="main-navigation" aria-label="Main navigation" className={open?'open':''}>{nav.map(([url,n])=><a key={url} className={(home?'/':'/'+section)===url?'active':''} href={url}>{n}</a>)}<a className="mobileBook" href="/book">Book a call</a></nav><a className="headerBook" href="/book">Book a call</a><ThemeSwitch/></div></header>
 {home?<main><section className="hero"><div className="wrap heroInner">
 <div className="heroText"><Kicker>{c.heroLabel}</Kicker><h1><span style={{display:"block",fontSize:"0.4em",lineHeight:1.4}}>{c.brand}</span>{c.headline}<em>{c.accent}</em></h1><p>{c.intro}</p>
 <div className="actions"><a className="gold" href="/sourcing#creator-application">{c.creatorTitle}</a>{consultation}</div>{contactLogos}</div>
 <div className="studioArt" data-paused={motionPaused}><div className="orbit"/><div className="portraitFrame"><img src={c.heroImage} alt="Portrait in warm studio light" fetchPriority="high"/></div><div className="serviceTags">{c.services.slice(0,3).map(s=><span key={s.title}><Icon name={s.icon} size={16}/>{s.title}</span>)}</div>
 <button type="button" className="motionControl" onClick={() => setMotionPaused(paused => !paused)}>
 {motionPaused ? 'Play motion' : 'Pause motion'}
 </button></div>
 </div></section>
 <section className="wrap block"><Kicker>{c.serviceLabel}</Kicker><div className="sectionHead"><h2>{c.serviceHeading}</h2><a href="/services">View all services</a></div>{services}</section>
 <section className="band"><div className="wrap split"><div><Kicker>Our story</Kicker><h2>{c.aboutTitle}</h2></div><div><p>{c.about}</p><a className="textlink" href="/about">Meet the agency</a></div></div></section>
 <section className="wrap block" aria-labelledby="creator-roster"><Kicker>Creator roster</Kicker><h2 id="creator-roster">2 active creators</h2><p>As of <time dateTime="2026-12-01">December 1, 2026</time>, Empress Management represents two creators.</p></section>
 <section className="wrap block pathways"><div><Kicker>Creator partnerships</Kicker><h2>{c.sourcingTitle}</h2><p>{c.sourcing}</p><a className="gold" href="/sourcing">Explore creator sourcing</a></div><div><Kicker>Join the team</Kicker><h2>{c.careersTitle}</h2><p>{c.careersIntro}</p><a className="outline" href="/careers">View agency roles</a></div></section>
 <section className="wrap block"><Kicker>Testimonials</Kicker><h2>{c.reviewsTitle}</h2>{reviews.length?<blockquote>“{reviews[0].note}”<cite>{reviews[0].name}</cite></blockquote>:<p>{c.reviewsIntro}</p>}<a className="outline" href="/voices">{reviews.length?'Read creator stories':'Share your experience'}</a></section></main>:
 <main className="wrap inner">{section==='admin'?<Admin/>:<><Kicker>{({about:'About Empress',services:'Our services',book:'Appointments',sourcing:'Creator sourcing',careers:'Careers',voices:'Testimonials'} as Record<string,string>)[section]}</Kicker>
 <h1>{({about:c.aboutTitle,services:'OnlyFans Creator Management Services',book:c.bookingTitle,sourcing:'Apply for Creator Management',careers:c.careersTitle,voices:c.reviewsTitle} as Record<string,string>)[section]}</h1>
 {section==='about'&&<><p className="lead">{c.about}</p><section className="panel"><h2>{c.historyTitle}</h2><p>{c.history}</p></section><h2>Common questions</h2>{c.faq.map((f,i)=><details key={i}><summary>{f.title}</summary><p>{f.description}</p></details>)}<div className="actions">{consultation}</div></>}
 {section==='services'&&<>{services}<div className="actions">{consultation}</div></>}
 {section==='book'&&<><p className="lead">{c.bookingIntro}</p><div className="panel"><Intake kind="booking"/></div></>}
 {section==='sourcing'&&<><p className="lead">{c.sourcing}</p><div className="cards">{c.steps.map((s,i)=><article className="card" key={i}><h3>{s.title}</h3><p>{s.description}</p></article>)}</div><section className="panel" id="creator-application"><h2>{c.creatorTitle}</h2><p>{c.creatorIntro}</p><Intake kind="creator"/></section><section className="panel"><h2>Introduce a creator</h2><Intake kind="referral"/></section><a href="/careers">Apply to the sourcing team</a></>}
 {section==='careers'&&<><p className="lead">{c.careersIntro}</p><a className="outline" href="/sourcing#creator-application">Apply as a creator</a>{c.jobs.map((j,i)=><section className="panel" key={i}><small className="status">{j.status}</small><h2>{j.title}</h2><p>{j.description}</p>{j.status!=='Closed'&&<details><summary>{j.status==='Talent pool'?'Register interest':'Apply for this role'}</summary><Intake kind="application" role={j.title}/></details>}</section>)}</>}
 {section==='voices'&&<><p className="lead">{c.reviewsIntro}</p>{reviews.map((v,i)=><blockquote key={i}>“{v.note}”<cite>{v.name}</cite></blockquote>)}<section className="panel"><h2>Share your experience</h2><Intake kind="testimonial"/></section></>}
 </>}</main>}{err&&<div className="wrap" role="alert">Live content could not be loaded. Refresh to try again.</div>}
 <footer><div className="wrap foot">{brand}<div><a href="/sourcing">Creator sourcing</a><a href="/careers">Careers</a><a href="/voices">Testimonials</a><a href="/book">Appointments</a></div></div>{activeContacts.length > 0 && <div className="wrap">{contactLogos}</div>}<div className="wrap fine">{c.footer}</div></footer></>
}
