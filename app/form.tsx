'use client';
import {useState} from 'react';
export async function post(data:unknown){const r=await fetch('/api/agency',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await r.json() as {error?:string};if(!r.ok)throw Error(result.error||'Please try again.');return result}
const bookingZone = 'Europe/Belgrade';
const bookingDate = new Intl.DateTimeFormat('en-CA', {timeZone: bookingZone, year: 'numeric', month: '2-digit', day: '2-digit'});

export default function Intake({kind,role}:{kind:string,role?:string}){
 const [busy,B]=useState(false),[done,D]=useState(false),[error,E]=useState('');
 const creator=kind==='creator',booking=kind==='booking',app=kind==='application',ref=kind==='referral',review=kind==='testimonial';
 if(done)return <div className="success" role="status"><h3>{booking?'Request received':review?'Thank you for sharing':'Submission received'}</h3><p>{booking?'The team will email you to confirm the appointment.':review?'The team will review your story before publication.':'The team will review your details and follow up by email when appropriate.'}</p><a href="/">Return home</a></div>;
 return <form className="form" onSubmit={async e=>{e.preventDefault();if(busy)return;const data=Object.fromEntries(new FormData(e.currentTarget));B(true);E('');try{await post({kind,body:{...data,role},consent:data.consent==='on'});D(true)}catch(err){E((err as Error).message)}finally{B(false)}}}>
 <div className="pair"><label>{review?'Public display name':'Your name'}<input required name="name" maxLength={120} autoComplete="name"/></label><label>Email address<input type="email" required name="email" maxLength={254} autoComplete="email"/></label></div>
 {booking&&<><div className="pair"><label>Preferred date<input type="date" name="date" min={bookingDate.format(new Date())} required/></label><label>Preferred time (Belgrade)<input type="time" name="time" required/></label></div><input type="hidden" name="zone" value={bookingZone}/><p>Choose your appointment in Belgrade time (CET in winter, CEST in summer).</p></>}
 {app&&<label>Portfolio or profile URL (optional)<input type="url" name="portfolio" placeholder="https://"/></label>}
 {(ref||creator)&&<label>{creator?'Your public creator profile URL':'Creator’s public profile URL'}<input type="url" name="profile" placeholder="https://" required/></label>}
 <label>{creator?'What would you like support with? (optional)':app?'Tell us about your experience':review?'Your testimonial':ref?'What makes this a good fit? (optional)':'What would you like to discuss? (optional)'}<textarea name="note" rows={4} maxLength={3000} required={app||review}/></label>
 <label className="check"><input name="consent" type="checkbox" required/>{review?'I am 18+ and agree that Empress may publish my display name and testimonial.':ref?'I am 18+ and have the creator’s permission to share their profile.':'I am 18+ and agree to be contacted about this request.'}</label>
 <button className="gold" disabled={busy}>{busy?'Sending…':booking?'Request appointment':(app||creator)?'Submit application':ref?'Send introduction':'Submit testimonial'}</button>{error&&<p role="alert">{error}</p>}</form>
}
