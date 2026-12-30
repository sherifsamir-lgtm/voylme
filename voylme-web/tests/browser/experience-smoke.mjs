import {createRequire} from "node:module";
import {mkdirSync,writeFileSync} from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const req=createRequire(process.env.VOYLME_BROWSER_RUNTIME||import.meta.url),{chromium}=req("playwright");
const bin=process.env.VOYLME_BROWSER_RUNTIME?req("@sparticuz/chromium").default:null;
const base=process.env.VOYLME_BASE_URL||"http://127.0.0.1:8738";
const out=path.resolve(process.env.VOYLME_EVIDENCE_DIR||"browser-evidence-experience");mkdirSync(out,{recursive:true});
const results=[],security=[];
for(const route of ["/experience-preview","/splash-review"]){
 const res=await fetch(base+route);assert.equal(res.status,200);assert.match(res.headers.get("x-robots-tag"),/noindex/);assert.match(res.headers.get("cache-control"),/no-store/);
 const post=await fetch(base+route,{method:"POST",body:"preview"});assert.equal(post.status,405);security.push({route,noindex:true,noStore:true,postRejected:true});
}
const viewports=[{name:"desktop",width:1440,height:1000},{name:"tablet",width:768,height:1024},{name:"mobile",width:390,height:844},{name:"compact",width:360,height:780}];
const services=[["Flights","02_Flights.png"],["Stay","03_Stay.png"],["Marine","04_Marine.png"],["Mobility","05_Mobility.png"],["Activities","06_Activities.png"],["Services","07_Services.png"]];
for(const vp of viewports){
 const browser=await chromium.launch(bin?{executablePath:await bin.executablePath(),args:bin.args.filter(x=>!["--disable-web-security","--allow-running-insecure-content"].includes(x)),headless:true}:{headless:true});
 const errors=[],checks=[];let page;
 try{
 page=await browser.newPage({viewport:{width:vp.width,height:vp.height},deviceScaleFactor:vp.name==="mobile"?2:1,colorScheme:"dark",reducedMotion:"reduce"});
 page.setDefaultTimeout(7500);
 page.on("pageerror",e=>errors.push(e.message));
 const btn=name=>page.getByRole("button",{name,exact:true}).filter({visible:true}).first();
 const mainNav=name=>page.locator("nav:visible").getByRole("button",{name,exact:true}).first();
 const noOverflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.goto(base+"/experience-preview",{waitUntil:"networkidle"});await page.locator("[data-hydrated=true]").waitFor();
 assert.equal(await page.getByRole("heading",{name:"Every journey starts here."}).count(),1);await noOverflow();
 assert.match(await page.getByTestId("companion-art").getAttribute("src"),/Male\/01_Home/);
 const imageErrors=await page.locator("img").evaluateAll(async imgs=>{await Promise.allSettled(imgs.map(im=>im.decode()));return imgs.filter(im=>!im.complete||!im.naturalWidth).map(im=>im.src)});assert.deepEqual(imageErrors,[]);checks.push("CORE-02");
 await page.screenshot({path:out+"/Home-"+vp.name+".png",fullPage:true});
 if(vp.name==="desktop"){await page.setViewportSize({width:1920,height:1080});await page.screenshot({path:out+"/Home-Cinematic-1920.png"});await page.setViewportSize({width:vp.width,height:vp.height});}
 await mainNav("My VOYLME").click();await page.getByRole("heading",{name:"Choose your companion"}).waitFor();await btn("Female").click();assert.match(await page.getByTestId("companion-art").getAttribute("src"),/Female\/01_Home/);
 await page.getByLabel("Voice style",{exact:true}).selectOption("formal");
 await page.getByLabel("Currency",{exact:true}).selectOption("USD");
 await page.getByLabel("Automatically change outfits by service").uncheck();await page.getByLabel("Manual outfit").selectOption("marine");
 assert.match(await page.getByTestId("companion-art").getAttribute("src"),/Female\/04_Marine/);
 await page.getByLabel("Automatically change outfits by service").check();await page.getByLabel("Show character").uncheck();assert.equal(await page.getByTestId("companion-art").count(),0);await page.getByLabel("Show character").check();await noOverflow();
 await page.screenshot({path:out+"/My-VOYLME-"+vp.name+".png",fullPage:true});checks.push("ACC-03","CORE-06 controls");
 await page.reload({waitUntil:"networkidle"});await page.locator("[data-hydrated=true]").waitFor();assert.match(await page.getByTestId("companion-art").getAttribute("src"),/Female\/01_Home/);
 for(const [name,file] of services){
  await mainNav("Search").click();assert.equal(await page.getByRole("heading",{name:"Manual search"}).count(),1);await btn(name).click();await noOverflow();
  assert.ok((await page.getByTestId("companion-art").getAttribute("src")).endsWith("Female/"+file));
  await btn("Review request").click();assert.ok(await page.getByRole("alert").count()>0);
  const origin=page.getByRole("textbox",{name:/Departure city|Pickup location/});if(await origin.count())await origin.fill("Dubai");
  const location=page.getByRole("textbox",{name:/Destination|City or property|Departure marina|Drop-off or rental city/}).first();await location.fill("Paris");
  const starts=page.locator('input[type="date"]');await starts.nth(0).fill("2028-01-10");if(await starts.count()>1)await starts.nth(1).fill("2028-01-12");
  await btn("Review request").click();await page.getByRole("heading",{name:"Your request summary"}).waitFor();
  assert.ok(await page.getByText("No quote, reservation, payment or confirmation has been issued.").count());await noOverflow();
  if(name==="Stay")await page.screenshot({path:out+"/Stay-Female-"+vp.name+".png",fullPage:true});
  await btn("Save planning draft").click();await page.getByRole("heading",{name:"My trips & bookings"}).waitFor();
 }
 assert.equal(await page.getByRole("button",{name:"Remove draft"}).count(),6);await btn("Remove draft").click();assert.equal(await page.getByRole("button",{name:"Remove draft"}).count(),5);checks.push("CORE-03","six dedicated manual request prototypes","BKG-01");
 await mainNav("Assistant").click();await page.getByLabel("Tell me your travel plans").fill("Find a hotel in Paris");await btn("Send command").click();await btn("Open Stay").waitFor();await page.getByLabel("Allow browser microphone recognition").check();await page.getByLabel("Allow browser microphone recognition").uncheck();await noOverflow();checks.push("JRN-04 controls/text fallback");
 await mainNav("Home").click();await btn("Save Dubai").click();await page.getByRole("button",{name:/Saved destinations/}).click();assert.ok(await btn("Dubai").count());await btn("Remove Dubai").click();assert.ok(await page.getByText("No saved destinations yet.").count());checks.push("CORE-08");
 await mainNav("Home").click();await btn("Explore all").click();assert.equal(await page.getByRole("heading",{name:"Destination discovery"}).count(),1);await btn("Paris").click();assert.equal(await page.getByRole("textbox",{name:"City or property"}).inputValue(),"Paris");checks.push("CORE-05");
 await mainNav("Home").click();await page.getByRole("button",{name:/Compare your options/}).click();
 const names=page.getByLabel("Name or provider"),amounts=page.getByLabel(/Total quoted price/);await names.nth(0).fill("My option A");await names.nth(1).fill("My option B");await amounts.nth(0).fill("125.50");await amounts.nth(1).fill("130.00");await btn("Compare totals").click();assert.ok(await page.getByText("Lower entered price: My option A").count());assert.ok(await page.getByText(/\$4\.50/).count());checks.push("manual comparison");
 await mainNav("Home").click();await page.getByRole("button",{name:/Budget planner/}).click();await page.getByLabel(/Budget ceiling/).fill("500");await page.getByLabel("Flights",{exact:true}).fill("100.01");await page.getByLabel("Stay",{exact:true}).fill("200.20");assert.ok(await page.getByText(/\$300\.21/).count());assert.ok(await page.getByText(/\$199\.79/).count());checks.push("JRN-07 regression");
 await btn("Help").click();await page.getByText("Can I book or pay?").click();assert.ok(await page.getByText("No. This private review version does not connect to suppliers or payments.").isVisible());checks.push("ACC-06");
 await btn("Preview disclosures").click();assert.ok(await page.getByRole("heading",{name:"Preview disclosures"}).count());checks.push("ACC-05");
 await btn("Privacy").first().click();await btn("Clear local preview data").click();await mainNav("My VOYLME").click();assert.match(await page.getByTestId("companion-art").getAttribute("src"),/Male\/01_Home/);assert.equal(await page.getByLabel("Currency",{exact:true}).inputValue(),"AED");checks.push("ACC-04 reset");
 await page.getByRole("button",{name:"Switch to Arabic"}).click();assert.equal(await page.locator("[lang=ar]").getAttribute("dir"),"rtl");await noOverflow();
 await page.screenshot({path:out+"/RTL-"+vp.name+".png",fullPage:true});
 assert.deepEqual(errors,[]);checks.push("RTL","no overflow","no JS errors");
 results.push({viewport:vp.name,passed:true,checks});
 }catch(e){if(page){await page.screenshot({path:out+"/FAIL-"+vp.name+".png",fullPage:true}).catch(()=>{});};console.log(vp.name,e.stack||String(e));results.push({viewport:vp.name,passed:false,error:e.stack||String(e),checks,errors})}finally{await browser.close()}
}
const result={security,results};writeFileSync(out+"/experience-results.json",JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));if(results.some(x=>!x.passed))process.exitCode=1;
