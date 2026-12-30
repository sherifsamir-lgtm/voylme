import test from "node:test";
import assert from "node:assert/strict";
import {serviceCatalog,defaultPreferences,validatePreferences,getCharacterAsset,emptyServiceDraft,validateServiceDraft,compareEstimates,selectServiceFromCommand} from "../lib/voylme/discovery/experience.ts";
import {existsSync} from "node:fs";
import {fileURLToPath} from "node:url";

test("official service names, exact order, original Home and 14 approved wardrobe assets",()=>{
 assert.deepEqual(serviceCatalog.map(x=>x.name),["Flights","Stay","Marine","Mobility","Activities","Services"]);
 const found=[];
 for(const presentation of ["male","female"]){
  const p={...defaultPreferences,presentation};
  for(const id of [undefined,...serviceCatalog.map(x=>x.id)]){
   const file=getCharacterAsset(p,id);assert.ok(existsSync(fileURLToPath(new URL("../public"+file,import.meta.url))),file);found.push(file);
  }
 }
 assert.equal(new Set(found).size,14);
});
test("character selection is independent of voice and user identity",()=>{
 const p=validatePreferences({presentation:"female",voice:"formal",email:"test@example.com",gender:"male"});
 assert.equal(p.presentation,"female");assert.equal(p.voice,"formal");assert.equal("email" in p,false);assert.equal("gender" in p,false);
 assert.equal(getCharacterAsset(p,"marine").endsWith("Female/04_Marine.png"),true);
});
test("manual outfit and original default",()=>{
 assert.equal(getCharacterAsset({...defaultPreferences,presentation:"female",autoWardrobe:false,manualWardrobe:"services"},"flights").endsWith("Female/07_Services.png"),true);
 assert.equal(getCharacterAsset(validatePreferences({presentation:"invalid"})).endsWith("Male/01_Home.png"),true);
});
const today="2026-12-30", valid={origin:"Dubai",location:"Paris",start:"2027-01-10",end:"2027-01-12",people:"2",option:0,notes:""};
for(const {id} of serviceCatalog){
 test(id+" local request validates, rejects missing location and past date",()=>{
  assert.deepEqual(validateServiceDraft(id,valid,today),{});
  assert.ok(validateServiceDraft(id,{...valid,location:"",start:"2020-01-01"},today).location);
  assert.ok(validateServiceDraft(id,{...valid,start:"2020-01-01"},today).start);
  assert.ok(validateServiceDraft(id,{...valid,start:"2027-02-30"},today).start);
  assert.ok(validateServiceDraft(id,{...valid,people:"0"},today).people);
 });
}
test("flight one-way does not require return; stay requires checkout after checkin",()=>{
 assert.deepEqual(validateServiceDraft("flights",{...valid,option:1,end:""},today),{});
 assert.equal(validateServiceDraft("stay",{...valid,end:valid.start},today).end,"end");
 assert.equal(validateServiceDraft("flights",emptyServiceDraft(),today).origin,"origin");
});
test("comparison uses exact user-entered amounts",()=>{
 const a={label:"Manual A",amount:"1500.11",details:""},b={label:"Manual B",amount:"1600.20",details:""};
 const r=compareEstimates(a,b,"AED");assert.equal(r.ok,true);assert.equal(r.cheaper,"a");assert.equal(r.difference,10009);
 assert.equal(compareEstimates(a,{...b,amount:"-5"},"AED").ok,false);
 assert.equal(compareEstimates(a,{...b,amount:""},"AED").ok,false);
 assert.equal(compareEstimates(a,{...b,amount:a.amount},"AED").cheaper,"tie");
});
test("assistant routing text respects service and refuses ambiguous requests",()=>{
 assert.equal(selectServiceFromCommand("Find a hotel in Paris"),"stay");
 assert.equal(selectServiceFromCommand("أريد يخت"),"marine");
 assert.equal(selectServiceFromCommand("flight and hotel"),undefined);
 assert.equal(selectServiceFromCommand("Hi"),undefined);
});
