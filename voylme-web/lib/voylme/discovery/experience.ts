import { budgetMinor, fractionDigits } from "./journey-plan.ts";

export const serviceCatalog = [
  { id:"flights", name:"Flights", ar:"الطيران", image:"service-flights.png", wardrobe:"02_Flights.png", location:"Destination", arLocation:"الوجهة", needsOrigin:true, needsEnd:true, options:["Round trip","One way"], arOptions:["ذهاب وعودة","ذهاب فقط"] },
  { id:"stay", name:"Stay", ar:"الإقامة", image:"service-hotels.png", wardrobe:"03_Stay.png", location:"City or property", arLocation:"المدينة أو مكان الإقامة", needsOrigin:false, needsEnd:true, options:["Hotel","Resort","Apartment"], arOptions:["فندق","منتجع","شقة"] },
  { id:"marine", name:"Marine", ar:"الرحلات البحرية", image:"service-yachts.png", wardrobe:"04_Marine.png", location:"Departure marina", arLocation:"مرسى المغادرة", needsOrigin:false, needsEnd:false, options:["Yacht","Boat tour"], arOptions:["يخت","جولة بحرية"] },
  { id:"mobility", name:"Mobility", ar:"التنقل", image:"service-cars.png", wardrobe:"05_Mobility.png", location:"Drop-off or rental city", arLocation:"موقع الوصول أو مدينة التأجير", needsOrigin:true, needsEnd:false, options:["Transfer","Car rental"], arOptions:["توصيل","تأجير سيارة"] },
  { id:"activities", name:"Activities", ar:"الأنشطة", image:"service-activities.jpeg", wardrobe:"06_Activities.png", location:"Destination", arLocation:"الوجهة", needsOrigin:false, needsEnd:false, options:["Attractions","Experiences","Outdoor"], arOptions:["معالم","تجارب","مغامرات"] },
  { id:"services", name:"Services", ar:"الخدمات", image:"service-insurance.png", wardrobe:"07_Services.png", location:"Destination or country", arLocation:"الوجهة أو الدولة", needsOrigin:false, needsEnd:false, options:["Travel insurance","Airport assistance","Travel concierge"], arOptions:["تأمين سفر","مساعدة المطار","كونسيرج السفر"] },
] as const;
export type Sector = typeof serviceCatalog[number]["id"];
export type Presentation = "male" | "female";
export type DisplayLanguage = "en" | "ar";
export type Preferences = { presentation:Presentation; language:DisplayLanguage; currency:string; autoWardrobe:boolean; showCharacter:boolean; reducedMotion:boolean; tone:string; voice:string; manualWardrobe:Sector|"home" };
export const tones = ["Young & Energetic","Elegant & Sophisticated","Business & Professional","Friendly & Casual","Sporty & Adventurous","Classic & Mature"] as const;
export const voiceProfiles = ["system","calm","formal","friendly","energetic"] as const;
export const currencies = ["AED","USD","EUR","GBP","SAR","EGP"] as const;
export const defaultPreferences: Preferences = {presentation:"male",language:"en",currency:"AED",autoWardrobe:true,showCharacter:true,reducedMotion:false,tone:"Friendly & Casual",voice:"system",manualWardrobe:"home"};
export function validatePreferences(value:unknown):Preferences{
  const v=value&&typeof value==="object"?value as Record<string,unknown>:{};
  return {presentation:v.presentation==="female"?"female":"male",language:v.language==="ar"?"ar":"en",currency:currencies.find(x=>x===v.currency)||"AED",
    autoWardrobe:v.autoWardrobe!==false,showCharacter:v.showCharacter!==false,reducedMotion:v.reducedMotion===true,
    tone:tones.find(x=>x===v.tone)||defaultPreferences.tone,voice:voiceProfiles.find(x=>x===v.voice)||"system",
    manualWardrobe:serviceCatalog.find(x=>x.id===v.manualWardrobe)?.id||"home"};
}
export function getCharacterAsset(p:Preferences,sector?:Sector){
  const outfit=p.autoWardrobe?sector:p.manualWardrobe;
  const name=serviceCatalog.find(x=>x.id===outfit)?.wardrobe||"01_Home.png";
  return "/journey-assets/approved-2026-12-28/"+(p.presentation==="female"?"Female":"Male")+"/"+name;
}
export type ServiceDraft = {origin:string; location:string; start:string; end:string; people:string; option:number; notes:string};
export const emptyServiceDraft=():ServiceDraft=>({origin:"",location:"",start:"",end:"",people:"1",option:0,notes:""});
function validISO(value:string):boolean{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const d=new Date(value+"T00:00:00Z");return !Number.isNaN(d.valueOf())&&d.toISOString().slice(0,10)===value;
}
export function validateServiceDraft(sector:Sector,draft:ServiceDraft,today:string){
  const config=serviceCatalog.find(x=>x.id===sector)!;
  const errors:Record<string,string>={};
  if(!draft.location.trim()||draft.location.length>100)errors.location="location";
  if(config.needsOrigin&&!draft.origin.trim())errors.origin="origin";
  if(draft.origin.length>100)errors.origin="origin";
  if(!validISO(draft.start)||draft.start<today)errors.start="date";
  if(config.needsEnd&&!(sector==="flights"&&draft.option===1)&&(!validISO(draft.end)||draft.end<draft.start||(sector==="stay"&&draft.end===draft.start)))errors.end="end";
  if(!/^\d+$/.test(draft.people)||+draft.people<1||+draft.people>20)errors.people="people";
  if(!Number.isInteger(draft.option)||draft.option<0||draft.option>=config.options.length)errors.option="option";
  if(draft.notes.length>250)errors.notes="notes";
  return errors;
}
export type Estimate={label:string; amount:string; details:string};
export function compareEstimates(a:Estimate,b:Estimate,currency:string){
  const digits=fractionDigits(currency);
  if(!a.label.trim()||!b.label.trim()||!a.amount.trim()||!b.amount.trim())return {ok:false as const};
  const x=budgetMinor(a.amount,digits),y=budgetMinor(b.amount,digits);
  if(x===null||y===null||x<=0||y<=0)return {ok:false as const};
  return {ok:true as const,cheaper:x===y?"tie":x<y?"a":"b",difference:Math.abs(x-y),digits,a:x,b:y};
}
export function selectServiceFromCommand(command:string):Sector|undefined{
  const c=command.toLowerCase();
  const patterns:Record<Sector,RegExp>={flights:/\b(flight|flights|fly|airfare)\b|طيران|رحلة جوية/,stay:/\b(hotel|hotels|stay|resort)\b|فندق|إقامة/,marine:/\b(yacht|boat|marine|cruise)\b|يخت|بحر/,mobility:/\b(car|transfer|mobility|taxi|rental)\b|سيارة|توصيل|تنقل/,activities:/\b(activity|activities|tour|adventure)\b|نشاط|أنشطة|مغامرة/,services:/\b(insurance|concierge|assistance|services)\b|تأمين|خدمات|مساعدة/};
  const matches=serviceCatalog.filter(s=>patterns[s.id].test(c));return matches.length===1?matches[0].id:undefined;
}
