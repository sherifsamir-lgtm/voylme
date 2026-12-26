"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, BedDouble, CalendarDays, Check, CircleAlert, ClipboardCopy, Globe2, MapPin, Mic, Plane, RotateCcw, Send, Wallet, Waypoints, X, Compass, ListChecks, Sparkles, Luggage, ShieldCheck, Route } from "lucide-react";
import { VOYLME_CURRENCIES } from "@/lib/voylme/currency/currencies";
import { extractTripCommand, type TripDraftPatch } from "@/lib/voylme/discovery/command";
import { validateTripRequest, type TripRequest, type Issue, type TravelKind, type FlightDirection, type Language } from "@/lib/voylme/discovery/trip-request";
import baseStyles from "./workbench.module.css";
import journeyStyles from "../journey-preview/journey.module.css";
import JourneyPlanTools from "../journey-preview/components/JourneyPlanTools";

type Draft = Required<TripDraftPatch>;
const emptyDraft = (): Draft => ({
  kind:"trip", direction:"round-trip", origin:"", destination:"",
  departureDate:"", returnDate:"", checkIn:"", checkOut:"",
  adults:1, children:0, infants:0, rooms:1, budget:"", currency:"AED"
});
const currencyList = VOYLME_CURRENCIES.filter(x => ["AED","USD","EUR","GBP","SAR"].includes(x.code));
const copy = {
  en:{
    preview:"Design preview", headline:"A trip begins with a thought.", sub:"Tell us what you have in mind. Turn it into one connected travel brief.",
    composer:"Your travel command", placeholder:"Plan a trip from Dubai to Istanbul for two, with flights and a hotel…",
    parse:"Build my brief", voice:"Voice", listening:"Listening…", voiceUnavailable:"Voice is unavailable in this browser. You can still type.",
    voicePrivacy:"Voice uses your browser’s speech service, which may process audio remotely. VOYLME does not store recordings.",
    voiceError:"Voice could not start. Please type your request or check microphone permissions.",
    local:"Preview mode · limited on-device text extraction, not a live AI or booking service.",
    examples:"Try an example", full:"Flights + hotel", flight:"Flight only", stay:"Stay only",
    updated:"Details extracted. Review or edit your brief before confirming.", noMatch:"No supported details detected. Enter your destination, dates or budget below.",
    brief:"Your trip brief", briefSub:"One set of details for every travel service.", reset:"Reset", service:"Travel scope", route:"Route", origin:"Departing from", destination:"Going to",
    direction:"Flight type", round:"Round trip", oneWay:"One way", dates:"Travel dates", departure:"Departure", returning:"Return", checkIn:"Check-in", checkOut:"Check-out",
    guests:"Travellers", adults:"Adults", children:"Children", infants:"Infants", rooms:"Rooms", budget:"Total trip budget", optional:"Optional", budgetPlaceholder:"Enter total",
    confirmation:"Confirm trip brief", ready:"Brief confirmed", readySub:"Your request is ready to send to approved providers when they are connected.",
    pending:"Supplier connection pending", noQuotes:"No live fares, hotel inventory, bookings or payments are available in this preview.",
    connected:"One connected journey", connectedSub:"Your brief carries through each service. No repeated inputs.",
    flights:"Flights", hotels:"Stays", waiting:"Awaiting verified providers", notRequested:"Not requested", included:"Included in brief",
    unset:"Not set", noDate:"Dates to be confirmed", requestedBudget:"Your budget ceiling", count:"details detected",
    invalid:"Check the highlighted fields before confirming.", required:"Required", past:"Must not be in the past", order:"Check the date order", mismatch:"Does not match the trip", invalidValue:"Enter a valid value",
    copy:"Copy brief", copied:"Copied to clipboard.", copyFailed:"Copy was unavailable. The brief remains visible.", clear:"Clear command",
    privacy:"Your request stays in this preview; no booking or payment is made.", changeLanguage:"Switch to Arabic", currency:"Currency"
  },
  ar:{
    preview:"معاينة التصميم", headline:"كل رحلة تبدأ بفكرة.", sub:"قل لنا ما الذي تفكر فيه، وحوّله إلى طلب سفر واحد متكامل.",
    composer:"أمر السفر", placeholder:"نظم رحلة من دبي إلى إسطنبول لشخصين، مع الطيران والفندق…",
    parse:"جهّز طلب رحلتي", voice:"الصوت", listening:"جاري الاستماع…", voiceUnavailable:"الإدخال الصوتي غير متاح في هذا المتصفح. يمكنك الكتابة.",
    voicePrivacy:"يستخدم الصوت خدمة التعرف في متصفحك وقد تُعالج الصوت عن بُعد. لا يحفظ VOYLME التسجيلات.",
    voiceError:"تعذر بدء الصوت. اكتب طلبك أو راجع صلاحية الميكروفون.",
    local:"وضع المعاينة · استخراج نصي محدود على الجهاز، وليس نظام ذكاء اصطناعي أو حجز مباشر.",
    examples:"جرّب مثالًا", full:"طيران وفندق", flight:"طيران فقط", stay:"إقامة فقط",
    updated:"تم استخراج التفاصيل. راجع طلبك أو عدّله قبل التأكيد.", noMatch:"لم يتم التعرف على تفاصيل مدعومة. أدخل الوجهة أو التواريخ أو الميزانية أدناه.",
    brief:"طلب رحلتك", briefSub:"مجموعة تفاصيل واحدة لكل خدمات السفر.", reset:"إعادة ضبط", service:"نطاق الرحلة", route:"المسار", origin:"من", destination:"إلى",
    direction:"نوع الرحلة الجوية", round:"ذهاب وعودة", oneWay:"ذهاب فقط", dates:"تواريخ السفر", departure:"المغادرة", returning:"العودة", checkIn:"الوصول للفندق", checkOut:"المغادرة من الفندق",
    guests:"المسافرون", adults:"بالغون", children:"أطفال", infants:"رضع", rooms:"غرف", budget:"إجمالي ميزانية الرحلة", optional:"اختياري", budgetPlaceholder:"أدخل الإجمالي",
    confirmation:"تأكيد طلب الرحلة", ready:"تم تأكيد الطلب", readySub:"طلبك جاهز لإرساله إلى الموردين المعتمدين عند ربطهم.",
    pending:"ربط الموردين قيد الانتظار", noQuotes:"لا تتوفر أسعار أو مخزون فنادق أو حجوزات أو مدفوعات فعلية في هذه المعاينة.",
    connected:"رحلة واحدة مترابطة", connectedSub:"تنتقل تفاصيل طلبك بين الخدمات دون تكرارها.",
    flights:"الطيران", hotels:"الإقامة", waiting:"بانتظار موردين معتمدين", notRequested:"غير مطلوب", included:"ضمن الطلب",
    unset:"غير محدد", noDate:"التواريخ غير مؤكدة", requestedBudget:"سقف ميزانيتك", count:"تفاصيل تم التعرف عليها",
    invalid:"راجع الحقول المحددة قبل التأكيد.", required:"مطلوب", past:"لا يمكن أن يكون في الماضي", order:"راجع ترتيب التواريخ", mismatch:"غير متوافق مع الرحلة", invalidValue:"أدخل قيمة صحيحة",
    copy:"نسخ الطلب", copied:"تم النسخ.", copyFailed:"تعذر النسخ. الطلب لا يزال ظاهرًا.", clear:"مسح الأمر",
    privacy:"يبقى طلبك داخل هذه المعاينة؛ لا تتم عملية حجز أو دفع.", changeLanguage:"Switch to English", currency:"العملة"
  }
} as const;

function isoLocal(date = new Date()): string {
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
}
function futureDate(days: number) {
  const d=new Date(); d.setDate(d.getDate()+days); return isoLocal(d);
}
function example(lang: Language, kind:TravelKind) {
  const start=futureDate(14), end=futureDate(20);
  if(lang==="ar") return kind==="trip"
    ? "طيران وفندق من دبي إلى إسطنبول، "+start+" إلى "+end+"، شخصين، ميزانية 5000 درهم"
    : kind==="flight" ? "طيران ذهاب وعودة من دبي إلى القاهرة، "+start+" إلى "+end+"، 2 بالغين، ميزانية 1800 درهم"
    : "فندق في مسقط، "+start+" إلى "+end+"، شخصين، 1 غرفة، ميزانية 1600 درهم";
  return kind==="trip" ? "Plan flights and hotel from Dubai to Istanbul, "+start+" to "+end+", 2 adults, budget 5000 AED"
    : kind==="flight" ? "Round-trip flight from Dubai to Cairo, "+start+" to "+end+", 2 adults, budget 1800 AED"
    : "Hotel in Muscat, "+start+" to "+end+", 2 adults, 1 room, budget 1600 AED";
}

type SpeechRecognitionLike = {
  lang:string; continuous:boolean; interimResults:boolean;
  onresult:((event:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void)|null;
  onerror:(()=>void)|null; onend:(()=>void)|null; start:()=>void; stop:()=>void; abort:()=>void;
};
type SpeechWindow = Window & { SpeechRecognition?:new()=>SpeechRecognitionLike; webkitSpeechRecognition?:new()=>SpeechRecognitionLike };

function inputRequest(draft:Draft, language:Language): unknown {
  const population={adults:draft.adults,children:draft.children,infants:draft.infants};
  const budget = draft.budget.trim();
  const digits = new Intl.NumberFormat("en",{style:"currency",currency:draft.currency}).resolvedOptions().maximumFractionDigits ?? 2;
  const validBudget = /^\d+(?:\.\d+)?$/.test(budget) && (budget.split(".")[1]?.length ?? 0) <= digits;
  return {
    kind:draft.kind, language, currency:draft.currency, destination:draft.destination,
    ...(draft.kind!=="stay"?{origin:draft.origin,flight:{direction:draft.direction,departureDate:draft.departureDate,
      ...(draft.direction==="round-trip"?{returnDate:draft.returnDate}:{}),...population}}:{}),
    ...(draft.kind!=="flight"?{stay:{checkIn:draft.checkIn,checkOut:draft.checkOut,rooms:draft.rooms,...population}}:{}),
    ...(budget?{budgetMinor:validBudget?Math.round(Number(budget)*10**digits):NaN}:{})
  };
}

export default function DiscoveryWorkbench({variant="workbench"}:{variant?:"workbench"|"journey"}={}){
  const isJourney=variant==="journey";
  const styles=isJourney?journeyStyles:baseStyles;
  const [checklist,setChecklist]=useState<string[]>([]);
  const [journeyTab,setJourneyTab]=useState<"plan"|"brief"|"journey">("plan");
  const checklistItems=[
    {id:"docs",label:"Check passport and entry requirements"},
    {id:"booking",label:"Verify booking details with providers"},
    {id:"bags",label:"Review baggage and essential items"},
    {id:"airport",label:"Check airport, terminal and ground transport"}
  ];
  function goTo(section:"plan"|"brief"|"journey"){
    setJourneyTab(section);
    document.getElementById(section==="plan"?"plan":section==="brief"?"trip-brief":"journey-overview")?.scrollIntoView({behavior:"smooth",block:"start"});
  }
  const [lang,setLang]=useState<Language>("en");
  const [draft,setDraft]=useState<Draft>(emptyDraft);
  const [command,setCommand]=useState("");
  const [issues,setIssues]=useState<Issue[]>([]);
  const [confirmed,setConfirmed]=useState<TripRequest|null>(null);
  const [commandMessage,setCommandMessage]=useState<"updated"|"noMatch"|null>(null);
  const [detected,setDetected]=useState(0);
  const [voiceSupported,setVoiceSupported]=useState(false);
  const [listening,setListening]=useState(false);
  const [voiceError,setVoiceError]=useState(false);
  const [copyStatus,setCopyStatus]=useState<"copied"|"copyFailed"|null>(null);
  const recognition=useRef<SpeechRecognitionLike|null>(null);
  const briefRef=useRef<HTMLElement|null>(null);
  const t=copy[lang];
  const hasFlight=draft.kind!=="stay";
  const hasStay=draft.kind!=="flight";

  useEffect(()=>{
    const w=window as SpeechWindow;
    setVoiceSupported(Boolean(w.SpeechRecognition||w.webkitSpeechRecognition));
    return ()=>recognition.current?.abort();
  },[]);
  useEffect(()=>{ document.documentElement.lang=lang; document.documentElement.dir=lang==="ar"?"rtl":"ltr"; return ()=>{document.documentElement.lang="en"; document.documentElement.dir="ltr";}; },[lang]);

  function revise(patch:Partial<Draft>){
    setDraft(old=>({...old,...patch}));
    setConfirmed(null);setIssues([]);setCopyStatus(null);
  }
  function selectKind(kind:TravelKind){
    revise({kind,...(kind==="trip"?{direction:"round-trip" as FlightDirection}:{})});
  }
  function reset(){
    recognition.current?.abort();setListening(false);setDraft(emptyDraft());setCommand("");setIssues([]);setConfirmed(null);setCommandMessage(null);setDetected(0);setCopyStatus(null);setVoiceError(false);setChecklist([]);
  }
  function parseCommand(){
    const patch=extractTripCommand(command);
    const count=Object.keys(patch).length;
    setDetected(count);
    setCommandMessage(count?"updated":"noMatch");
    if(count){
      if(patch.currency&&!currencyList.some(c=>c.code===patch.currency))delete patch.currency;
      revise(patch);
    }
  }
  function startVoice(){
    if(listening){recognition.current?.stop();return;}
    const w=window as SpeechWindow;
    const Speech=w.SpeechRecognition||w.webkitSpeechRecognition;
    if(!Speech)return;
    setVoiceError(false);
    try{
      const speech=new Speech();recognition.current=speech;
      speech.lang=lang==="ar"?"ar-AE":"en-US";speech.continuous=false;speech.interimResults=false;
      speech.onresult=(event)=>{const text=Array.from(event.results).map(result=>result[0]?.transcript||"").join(" ").trim();if(text)setCommand(old=>old?old+" "+text:text);};
      speech.onerror=()=>{setVoiceError(true);setListening(false);};
      speech.onend=()=>setListening(false);
      speech.start();setListening(true);
    }catch{setVoiceError(true);setListening(false);}
  }
  function confirm(){
    const result=validateTripRequest(inputRequest(draft,lang),isoLocal());
    if(result.ok){setConfirmed(result.value);setIssues([]);setCopyStatus(null);}
    else{setConfirmed(null);setIssues(result.issues);}
  }
  async function copyBrief(){
    if(!confirmed)return;
    try{await navigator.clipboard.writeText(JSON.stringify(confirmed,null,2));setCopyStatus("copied");}
    catch{setCopyStatus("copyFailed");}
  }
  const issueText=(fields:string[])=>{
    const issue=issues.find(i=>fields.includes(i.field));if(!issue)return "";
    return issue.code==="required"?t.required:issue.code==="past"?t.past:issue.code==="order"?t.order:issue.code==="mismatch"?t.mismatch:t.invalidValue;
  };
  function field(name:string,label:string,children:ReactNode,fieldIssues:string[]=[name]){
    const error=issueText(fieldIssues);
    return <div className={styles.field} data-error={error?"true":undefined}><label htmlFor={name}>{label}</label>{children}{error&&<span className={styles.fieldError} role="alert">{error}</span>}</div>;
  }
  function textInput(name:"origin"|"destination"|"budget",label:string,placeholder:string,fieldIssues:string[]=[name]){
    return field(name,label,<input id={name} value={draft[name]} onChange={e=>revise({[name]:e.target.value})} placeholder={placeholder} inputMode={name==="budget"?"decimal":"text"} aria-invalid={!!issueText(fieldIssues)}/>,fieldIssues);
  }
  function dateInput(name:"departureDate"|"returnDate"|"checkIn"|"checkOut",label:string,issue:string){
    return field(name,label,<input type="date" id={name} value={draft[name]} onChange={e=>revise({[name]:e.target.value})} aria-invalid={!!issueText([issue])}/>,[issue]);
  }
  function numberInput(name:"adults"|"children"|"infants"|"rooms",label:string,min:number,max:number){
    const keys=name==="rooms"?["stay.rooms"]:[`flight.${name}`,`stay.${name}`];
    return field(name,label,<input inputMode="numeric" type="number" id={name} min={min} max={max} value={draft[name]} onChange={e=>revise({[name]:e.target.value===""?0:Number(e.target.value)})} aria-invalid={!!issueText(keys)}/>,keys);
  }
  const money= draft.budget && Number.isFinite(Number(draft.budget)) && Number(draft.budget)>0
    ? new Intl.NumberFormat(lang==="ar"?"ar-AE":"en-AE",{style:"currency",currency:draft.currency,maximumFractionDigits:2}).format(Number(draft.budget)) : t.unset;
  return (
    <div className={styles.workspace} dir={lang==="ar"?"rtl":"ltr"} data-variant={variant}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Image src="/brand/voylme-logo-clean.png" alt="Voylme — Your Personal Travel Assistant" width={625} height={249} priority className={styles.logo}/>
          {isJourney&&<nav className={journeyStyles.desktopNav} aria-label="Journey sections">
            <button type="button" aria-pressed={journeyTab==="plan"} onClick={()=>goTo("plan")}><Compass size={18}/>Plan</button>
            <button type="button" aria-pressed={journeyTab==="brief"} onClick={()=>goTo("brief")}><ListChecks size={18}/>Trip brief</button>
            <button type="button" aria-pressed={journeyTab==="journey"} onClick={()=>goTo("journey")}><Route size={18}/>Journey</button>
          </nav>}
          <div className={styles.headerRight}>
            <span className={styles.previewLabel}><span/>{t.preview}</span>
            {!isJourney&&<button type="button" className={styles.language} onClick={()=>{setLang(lang==="en"?"ar":"en");setConfirmed(null);setIssues([]);setCopyStatus(null);}} aria-label={t.changeLanguage}><Globe2 size={17}/>{lang==="en"?"العربية":"EN"}</button>}
          </div>
        </div>
      </header>
      <main className={styles.main}>
        <div className={styles.commandColumn}>
          <section id="plan" className={styles.hero}>
            {isJourney?<div className={journeyStyles.assistantHero}>
              <div className={journeyStyles.assistantText}>
                <div className={journeyStyles.assistantLabel}><Sparkles size={15}/> Your travel assistant</div>
                <h1>Where to<br/>next<span>?</span></h1>
                <p>Tell me your plans. Let's shape the entire journey, not just the booking.</p>
                <div className={journeyStyles.assistantServices}><Plane size={17}/> Flights <span/> <BedDouble size={17}/> Stays</div>
              </div>
              <div className={journeyStyles.mascotArea}>
                <div className={journeyStyles.mascotHalo}/>
                <Image src="/journey-assets/wingly-bear.png" alt="Travel companion bear" width={330} height={400} priority unoptimized className={journeyStyles.mascot}/>
              </div>
            </div>:<div className={styles.heroContent}>
              <div className={styles.heroIcon}><Waypoints size={25}/></div>
              <h1>{t.headline}</h1><p>{t.sub}</p>
              <div className={styles.heroPath} aria-hidden="true"><span/><i/><span/><i/><span/></div>
            </div>}
            <div className={styles.command}>
              <div className={styles.commandLabel}><label htmlFor="travel-command">{t.composer}</label>{command&&<button type="button" aria-label={t.clear} onClick={()=>{setCommand("");setCommandMessage(null);setDetected(0);}} className={styles.clear}><X size={16}/></button>}</div>
              <textarea id="travel-command" placeholder={t.placeholder} value={command} onChange={e=>{setCommand(e.target.value);setCommandMessage(null);setDetected(0);}} maxLength={2000} rows={4}/>
              <div className={styles.commandActions}>
                <button type="button" className={styles.voice} disabled={!voiceSupported} onClick={startVoice} aria-pressed={listening}><Mic size={19}/>{listening?t.listening:t.voice}</button>
                <button type="button" className={styles.primary} disabled={!command.trim()} onClick={parseCommand}>{t.parse}<Send size={17}/></button>
              </div>
              <div className={styles.voiceNote}>{voiceError?t.voiceError:voiceSupported?t.voicePrivacy:t.voiceUnavailable}</div>
            </div>
          </section>
          <div className={styles.examples}><span>{t.examples}</span>{(["trip","flight","stay"] as const).map((kind,i)=><button type="button" key={kind} onClick={()=>{setCommand(example(lang,kind));setCommandMessage(null);setDetected(0);}}>{i===0?<Waypoints size={15}/>:i===1?<Plane size={15}/>:<BedDouble size={15}/>} {kind==="trip"?t.full:kind==="flight"?t.flight:t.stay}</button>)}</div>
          {commandMessage&&<div className={styles.commandStatus} role="status">{commandMessage==="updated"?<Check size={20}/>:<CircleAlert size={20}/>}<div>{commandMessage==="updated"?t.updated:t.noMatch}{detected>0&&<small>{detected} {t.count}</small>}</div><button type="button" className={styles.jump} onClick={()=>briefRef.current?.scrollIntoView({behavior:"smooth",block:"start"})} aria-label={t.brief}><ArrowDown size={19}/></button></div>}
          <p className={styles.notice}>{t.local}</p>
          <section id="journey-overview" className={styles.journey}>
            <div className={styles.journeyHeader}><div><h2>{t.connected}</h2><p>{t.connectedSub}</p></div><Waypoints size={25}/></div>
            <div className={styles.routeVisual}><div><MapPin size={17}/><strong>{hasFlight?(draft.origin||t.unset):t.stay}</strong></div><span/><ArrowRight size={20}/><span/><div><MapPin size={17}/><strong>{draft.destination||t.unset}</strong></div></div>
            <div className={styles.journeyCards}>
              <div className={styles.serviceCard}><span className={styles.serviceIcon}><Plane size={22}/></span><div><h3>{t.flights}</h3><p>{hasFlight?t.included:t.notRequested}</p><small>{hasFlight?t.waiting:"—"}</small></div>{hasFlight&&<span className={styles.pendingDot}/>}</div>
              <div className={styles.serviceCard}><span className={styles.serviceIcon}><BedDouble size={22}/></span><div><h3>{t.hotels}</h3><p>{hasStay?t.included:t.notRequested}</p><small>{hasStay?t.waiting:"—"}</small></div>{hasStay&&<span className={styles.pendingDot}/>}</div>
            </div>
            <div className={styles.budgetOverview}><Wallet size={22}/><div><span>{t.requestedBudget}</span><strong>{money}</strong></div></div>
            {isJourney&&<div className={journeyStyles.checklist}>
              <div className={journeyStyles.checklistHead}><div><h3><ShieldCheck size={20}/> Travel readiness</h3><p>Personal checklist, not verified booking status.</p></div><strong>{checklist.length}/{checklistItems.length}</strong></div>
              <div className={journeyStyles.checkProgress} role="progressbar" aria-label="Travel readiness checklist" aria-valuenow={checklist.length} aria-valuemin={0} aria-valuemax={checklistItems.length}><div style={{width:checklist.length/checklistItems.length*100+"%"}}/></div>
              {checklistItems.map(item=><label key={item.id} className={journeyStyles.checkItem}><input type="checkbox" checked={checklist.includes(item.id)} onChange={e=>setChecklist(old=>e.target.checked?[...old,item.id]:old.filter(id=>id!==item.id))}/><span>{item.label}</span></label>)}
              <div className={journeyStyles.airportNote}><Luggage size={21}/><div><strong>At the airport</strong><span>Live gate alerts and indoor navigation are planned; no live tracking in this preview.</span></div></div>
            </div>}
          </section>
        </div>
        <section ref={briefRef} id="trip-brief" className={styles.brief}>
          <div className={styles.briefHeader}><div><h2>{t.brief}</h2><p>{t.briefSub}</p></div><button type="button" onClick={reset} className={styles.reset}><RotateCcw size={15}/>{t.reset}</button></div>
          <div className={styles.briefBody}>
            <div className={styles.group}>
              <div className={styles.groupTitle}><Waypoints size={17}/><h3>{t.service}</h3></div>
              <div className={styles.tabs} role="group" aria-label={t.service}>
                {(["trip","flight","stay"] as const).map(kind=><button key={kind} type="button" aria-pressed={draft.kind===kind} onClick={()=>selectKind(kind)}>{kind==="trip"?t.full:kind==="flight"?t.flight:t.stay}</button>)}
              </div>
            </div>
            <div className={styles.group}>
              <div className={styles.groupTitle}><MapPin size={17}/><h3>{t.route}</h3></div>
              <div className={styles.fields2}>
                {hasFlight&&textInput("origin",t.origin,lang==="ar"?"مثال: دبي":"e.g. Dubai")}
                {textInput("destination",t.destination,lang==="ar"?"مثال: إسطنبول":"e.g. Istanbul")}
              </div>
              {hasFlight&&field("direction",t.direction,<select id="direction" value={draft.direction} onChange={e=>revise({direction:e.target.value as FlightDirection})} aria-invalid={!!issueText(["flight.direction"])}><option value="round-trip">{t.round}</option><option value="one-way">{t.oneWay}</option></select>,["flight.direction"])}
            </div>
            <div className={styles.group}>
              <div className={styles.groupTitle}><CalendarDays size={17}/><h3>{t.dates}</h3></div>
              {hasFlight&&<div className={styles.fields2}>{dateInput("departureDate",t.departure,"flight.departureDate")}{draft.direction==="round-trip"&&dateInput("returnDate",t.returning,"flight.returnDate")}</div>}
              {hasStay&&<div className={styles.fields2}>{dateInput("checkIn",t.checkIn,"stay.checkIn")}{dateInput("checkOut",t.checkOut,"stay.checkOut")}</div>}
            </div>
            <div className={styles.group}>
              <div className={styles.groupTitle}><Waypoints size={17}/><h3>{t.guests}</h3></div>
              <div className={styles.fields4}>{numberInput("adults",t.adults,1,9)}{numberInput("children",t.children,0,8)}{numberInput("infants",t.infants,0,9)}{hasStay&&numberInput("rooms",t.rooms,1,9)}</div>
              {issueText(["flight.travelers","stay.travelers"])&&<span className={styles.fieldError} role="alert">{issueText(["flight.travelers","stay.travelers"])}</span>}
            </div>
            <div className={styles.group}>
              <div className={styles.groupTitle}><Wallet size={17}/><h3>{t.budget}</h3><span className={styles.optional}>{t.optional}</span></div>
              <div className={styles.budgetFields}>{textInput("budget",t.budget,t.budgetPlaceholder,["budgetMinor"])}{field("currency",t.currency,<select id="currency" value={draft.currency} onChange={e=>revise({currency:e.target.value})}>{currencyList.map(c=><option key={c.code} value={c.code}>{c.code}</option>)}</select>)}</div>
            </div>
            {issues.length>0&&<div className={styles.errorBox} role="alert"><CircleAlert size={18}/>{t.invalid}</div>}
            {confirmed?<div className={styles.confirmed} role="status"><Check size={22}/><div><strong>{t.ready}</strong><p>{t.readySub}</p><button type="button" onClick={copyBrief}><ClipboardCopy size={16}/>{t.copy}</button>{copyStatus&&<span aria-live="polite">{t[copyStatus]}</span>}</div></div>:<button type="button" className={styles.confirm} onClick={confirm}>{t.confirmation}<ArrowUpRight size={20}/></button>}
            <div className={styles.supplierNote}><span className={styles.pendingDot}/><div><strong>{t.pending}</strong><p>{t.noQuotes}</p></div></div>
          </div>
        </section>
        {isJourney&&<JourneyPlanTools key={confirmed?JSON.stringify(confirmed):"unconfirmed"} trip={confirmed} onSelectService={kind=>{selectKind(kind);goTo("brief");}}/>}
      </main>
      <footer className={styles.footer}>{t.privacy}{isJourney&&<span className={journeyStyles.referenceNote}>Mascot artwork: <a href="https://www.figma.com/community/file/1555813848646910247/wingly-private-flights-booking-app-ui-mobile-web-design" target="_blank" rel="noreferrer">Irina Poliakova (Wingly)</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a> · Used in an adapted VOYLME interface.</span>}</footer>
      {isJourney&&<nav className={journeyStyles.mobileNav} aria-label="Journey sections">
        <button type="button" aria-pressed={journeyTab==="plan"} onClick={()=>goTo("plan")}><Compass size={22}/><span>Plan</span></button>
        <button type="button" aria-pressed={journeyTab==="brief"} onClick={()=>goTo("brief")}><ListChecks size={22}/><span>Trip brief</span></button>
        <button type="button" aria-pressed={journeyTab==="journey"} onClick={()=>goTo("journey")}><Route size={22}/><span>Journey</span></button>
      </nav>}
    </div>
  );
}
