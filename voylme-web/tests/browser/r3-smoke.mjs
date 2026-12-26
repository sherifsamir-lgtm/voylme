import { createRequire } from "node:module";
const require = createRequire(process.env.VOYLME_BROWSER_RUNTIME || import.meta.url);
const {chromium} = require("playwright");
const chromiumBin = process.env.VOYLME_BROWSER_RUNTIME ? require("@sparticuz/chromium").default : null;
import assert from "node:assert/strict";
import path from "node:path";
import {mkdirSync} from "node:fs";
const base=process.env.VOYLME_BASE_URL || "http://127.0.0.1:8738";
const out=path.resolve(process.env.VOYLME_EVIDENCE_DIR || "browser-evidence-r3");
mkdirSync(out,{recursive:true});
const results=[];
const security=[];
function checkHeaders(res) {
  assert.equal(res.headers.get("x-content-type-options"),"nosniff");
  assert.equal(res.headers.get("x-frame-options"),"DENY");
  assert.equal(res.headers.get("referrer-policy"),"no-referrer");
  assert.match(res.headers.get("content-security-policy")||"",/frame-ancestors 'none'/);
  assert.match(res.headers.get("cache-control")||"",/no-store/);
  assert.match(res.headers.get("x-robots-tag")||"",/noindex/);
}
for(const route of ["/flights/passengers","/flights/extras","/flights/results","/flights/results/test"]){
 const res=await fetch(base+route+"?test=PRIVATE_TEST_MARKER",{redirect:"manual"});
 assert.equal(res.status,303,route); assert.ok(res.headers.get("location").endsWith("/journey-preview#trip-brief")); assert.ok(!res.headers.get("location").includes("PRIVATE_TEST_MARKER")); checkHeaders(res);security.push({route,status:res.status,queryStripped:true,headers:true});
}
for(const route of ["/flights/payment","/flights/confirmation"]){
 const unsafe=await fetch(base+route+"?passenger=PRIVATE_TEST_MARKER&paymentTotal=1&seat=FAKE_TEST",{redirect:"manual"});
 assert.equal(unsafe.status,303);assert.ok(unsafe.headers.get("location").endsWith(route));assert.ok(!unsafe.headers.get("location").includes("PRIVATE_TEST_MARKER"));checkHeaders(unsafe);
 const content=await fetch(base+route);assert.equal(content.status,200);checkHeaders(content);
 const post=await fetch(base+route,{method:"POST",body:"test=synthetic",redirect:"manual"});assert.equal(post.status,405);assert.equal(post.headers.get("allow"),"GET, HEAD");checkHeaders(post);
 security.push({route,queryStripped:true,postRejected:true,headers:true});
}
for(const view of [{name:"desktop",width:1440,height:1000},{name:"mobile",width:390,height:844},{name:"compact",width:360,height:780}]){
 const browser=await chromium.launch(chromiumBin?{executablePath:await chromiumBin.executablePath(),args:chromiumBin.args.filter(a=>!["--disable-web-security","--allow-running-insecure-content"].includes(a)),headless:true}:{headless:true});
 const errors=[];
 try{
 const page=await browser.newPage({viewport:{width:view.width,height:view.height},deviceScaleFactor:view.name==="mobile"?2:1,colorScheme:"light"});
 page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"/journey-preview",{waitUntil:"networkidle"});
 assert.equal(await page.locator("[data-variant=journey]").evaluate(el=>getComputedStyle(el).colorScheme),"dark");
 assert.equal(await page.getByText("Confirm your trip brief to see the departure, stay and return dates in one place.").count(),1);
 const directory=page.getByRole("region",{name:"Explore travel services"});
 assert.equal(await directory.getByRole("heading",{level:3}).count(),6);
 await directory.getByRole("button",{name:"Plan a flight"}).click();
 assert.equal(await page.locator("#origin").count(),1);
 assert.equal(await page.locator("#checkIn").count(),0);
 await directory.getByRole("button",{name:"Plan a stay"}).click();
 assert.equal(await page.locator("#origin").count(),0);
 assert.equal(await page.locator("#checkIn").count(),1);
 await page.getByRole("button",{name:"Flights + hotel",exact:true}).first().click();
 await page.getByRole("button",{name:"Build my brief",exact:true}).click();
 await page.getByRole("button",{name:"Confirm trip brief",exact:true}).click();
 await page.getByText("Brief confirmed",{exact:true}).waitFor();
 const timeline=page.getByRole("region",{name:"Your timeline"});
 assert.equal(await timeline.getByRole("listitem").count(),4);
 assert.equal(await timeline.getByText("Outbound travel").count(),1);
 assert.equal(await timeline.getByText("Return travel").count(),1);
 const budget=page.getByRole("region",{name:"Budget planner"});
 await budget.getByLabel("Flights",{exact:true}).fill("1400.20");
 await budget.getByLabel("Stays",{exact:true}).fill("2200.10");
 await budget.getByLabel("Activities",{exact:true}).fill("500.70");
 assert.equal(await budget.getByText("AED 4,101.00",{exact:true}).count(),1);
 assert.equal(await budget.getByText("AED 899.00",{exact:true}).count(),1);
 await budget.getByLabel("Activities",{exact:true}).fill("2000.70");assert.equal(await budget.getByText("Over budget",{exact:true}).count(),1);
 await budget.getByLabel("Activities",{exact:true}).fill("-1");assert.equal(await budget.getByRole("alert").count(),1);
 await budget.getByLabel("Activities",{exact:true}).fill("500.70");
 await page.getByRole("checkbox",{name:"Check passport and entry requirements"}).check();
 assert.equal(await page.getByRole("progressbar",{name:"Travel readiness checklist"}).getAttribute("aria-valuenow"),"1");
 await budget.scrollIntoViewIfNeeded(); await page.screenshot({path:out+"/VOYLME_R3_"+view.name+"_Budget.png"});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.locator("#travel-command").fill("budget 4500 AED");await page.getByRole("button",{name:"Build my brief",exact:true}).click();
 assert.equal(await page.locator("#origin").inputValue(),"Dubai");
 assert.equal(await page.locator("#budget").inputValue(),"4500");
 assert.equal(await budget.getByLabel("Flights",{exact:true}).count(),0);
 await page.locator("#departureDate").fill("2020-01-01");await page.getByRole("button",{name:"Confirm trip brief"}).click();await page.getByText("Must not be in the past",{exact:true}).waitFor();
 // Actual navigation through React Link (not simply HTTP fetch).
 await page.getByRole("link",{name:"Review safe handoff"}).click();
 await page.getByRole("heading",{name:"Payment is disabled"}).waitFor();
 assert.equal(await page.locator("input").count(),0);
 assert.equal(await page.locator("form").count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.getByRole("link",{name:"View ticket specimen",exact:true}).click();
 await page.getByRole("heading",{name:"Interactive Digital E-Ticket"}).waitFor();
 assert.match(await page.locator("article").innerText(),/NOT VALID FOR TRAVEL/);
 assert.match(await page.locator("article").innerText(),/Not issued/);
 assert.equal(await page.getByRole("button",{name:"Print specimen / PDF"}).count(),1);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 assert.equal(await page.locator("article").getByText("Verified code").count(),1);
 await page.screenshot({path:out+"/VOYLME_R3_"+view.name+"_Ticket.png",fullPage:true});
 await page.goto(base+"/flights/confirmation?passenger=PRIVATE_TEST_MARKER&seat=FAKE_TEST&paymentTotal=1",{waitUntil:"networkidle"});
 assert.ok(!page.url().includes("?"));
 assert.ok(!(await page.locator("body").innerText()).includes("PRIVATE_TEST_MARKER"));
 assert.ok(!(await page.locator("article").innerText()).includes("FAKE_TEST"));
 assert.deepEqual(errors,[]);
 results.push({viewport:view.name,passed:true,journey:true,directory:true,timeline:true,budget:true,followUp:true,checklist:true,invalidDate:true,linkNavigation:true,safeHandoff:true,specimen:true,queryIgnored:true,noOverflow:true,pageErrors:errors});
 }catch(e){results.push({viewport:view.name,passed:false,error:String(e),pageErrors:errors})}
 finally{await browser.close()}
}
console.log(JSON.stringify({security,results},null,2));
if(results.some(x=>!x.passed))process.exitCode=1;
