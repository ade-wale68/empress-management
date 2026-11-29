export const initial = {
 brand:"Empress Management", logo:"/empress.webp", heroImage:"/portrait.webp",
 heroLabel:"OnlyFans creator management", headline:"Your brand.", accent:"Our support.",
 intro:"You set the direction for your OnlyFans. We help plan your content, promote your page, and keep fan conversations true to your voice.",
 serviceLabel:"What we do", serviceHeading:"Behind your OnlyFans page",
 services:[
 {title:"Content strategy",description:"A content direction built around your voice, your audience, and the brand you want to grow.",icon:"spark"},
 {title:"Audience growth",description:"Platform-specific planning, audience discovery, and consistent promotion for your creator business.",icon:"growth"},
 {title:"Fan engagement",description:"Chatting support tailored to your tone and boundaries, so fans hear a consistent voice while you focus on creating.",icon:"chat"}],
 aboutTitle:"The agency behind the creator", about:"Empress Management is an independent OnlyFans management agency bringing marketing, chatting, and creator acquisition together. We work with adult creators who want a personal relationship with the people supporting their business.",
 historyTitle:"How Empress took shape",history:"By November 2026, the two founders were working with four creators and had built dedicated chatting and marketing teams. They began expanding client acquisition to give more creators a direct introduction to the agency.",
 creatorTitle:"Apply as a creator",creatorIntro:"Tell us where you create and what support you want. Our acquisition team will review your profile and follow up by email.",
 sourcingTitle:"A personal introduction",sourcing:"Our sourcing team looks for creators whose content, engagement, and goals align with the agency. Scouts introduce themselves with a personal message and invite interested creators to speak with our team.",
 steps:[{title:"Discover",description:"Review public creator profiles, content style, and audience interaction to understand the fit."},{title:"Connect",description:"Reference something specific about the creator’s work, explain the opportunity, and respect their response."},{title:"Follow through",description:"Track outreach and agreed follow-ups, then arrange an introduction with the management team."}],
 careersTitle:"Work with Empress",careersIntro:"Explore opportunities in creator sourcing, fan engagement, and social media marketing.",
 jobs:[{title:"Creator sourcing specialist",status:"Accepting applications",description:"Find prospective creators, personalize outreach, track conversations, and coordinate introductions. This is a commission-based role."},{title:"Fan engagement chatter",status:"Talent pool",description:"Build thoughtful fan conversations in a creator’s voice. Register your interest for future opportunities."},{title:"Social media & marketing assistant",status:"Talent pool",description:"Help plan content, support social channels, and review audience engagement. Register for future opportunities."}],
 reviewsTitle:"Creator voices",reviewsIntro:"Worked with Empress? Share your experience with the team. Approved stories appear here with your chosen display name.",
 bookingTitle:"Book a consultation",bookingIntro:"Tell us when you’d like to meet. The team will review your request and contact you by email to confirm availability.",
 faq:[{title:"What happens on a consultation?",description:"We discuss your current platforms, your goals, and the areas where you would like support. You can ask about the team, terms, and day-to-day work."},{title:"Can I introduce a creator?",description:"Yes. Use the creator sourcing page with their permission. The team will review the introduction before following up."},{title:"Who can apply?",description:"Creator partnerships and team roles are for adults aged 18 or older. Each role lists its current application status."}],
 telegram:"", discord:"", instagram:"", threads:"", x:"", email:"",
 footer:"Independent management for adult creators."
};
export type Content = typeof initial;
export function validContent(value:any, model:any=initial):boolean {
 if(model==='') return typeof value==='string' && value.length<=2000;
 if(typeof model==='string') return typeof value==='string' && value.trim().length>0 && value.length<=4000;
 if(Array.isArray(model)) return Array.isArray(value) && value.length<=50 && value.every(v=>validContent(v,model[0]));
 return value && typeof value==='object' && Object.keys(value).length===Object.keys(model).length && Object.keys(model).every(k=>validContent(value[k],model[k]));
}

export const contacts = [
 ['telegram','Telegram'], ['discord','Discord'], ['instagram','Instagram'],
 ['threads','Threads'], ['x','X'], ['email','Email']
] as const;

export function contactHref(key: string, raw: string) {
 const value = raw.trim();
 if (key === 'email') return /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(value) ? 'mailto:' + value : '';
 try {
   const url = new URL(value);
   return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
 } catch { return ''; }
}
