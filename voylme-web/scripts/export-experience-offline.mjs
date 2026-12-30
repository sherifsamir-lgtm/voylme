/* Offline owner-review export, built from actual React code. No hosting. */
import {createRequire} from "node:module";
import {readFileSync,writeFileSync,readdirSync,statSync,existsSync} from "node:fs";
import {resolve,relative} from "node:path";
const req=createRequire(process.env.VOYLME_ESBUILD_RUNTIME||import.meta.url),{build}=req("esbuild");
const base=process.cwd(),pub=resolve(base,"public");
const result=await build({absWorkingDir:base,entryPoints:["scripts/offline/entry.tsx"],bundle:true,minify:true,write:false,outdir:"out",jsx:"automatic",platform:"browser",format:"iife",target:["chrome100"],define:{"process.env.NODE_ENV":'"production"'},plugins:[{
 name:"offline-preview-adapter",setup(b){
  b.onResolve({filter:/^next\/(link|image)$/},a=>({path:a.path,namespace:"offline"}));
  b.onLoad({filter:/.*/,namespace:"offline"},a=>({loader:"jsx",contents:a.path==="next/link"?
   'import React from "react";export default function Link({href,children,...props}){return <a {...props} href={typeof href==="string"&&href.startsWith("/")?"#"+href:href}>{children}</a>}':
   'import React from "react";export default function Image({src,priority,unoptimized,fill,sizes,...props}){return <img {...props} src={window.asset(src)} />}' ,resolveDir:base}));
  b.onLoad({filter:/(Experience\.tsx|splash-review\/page\.tsx)$/},a=>{
   let s=readFileSync(a.path,"utf8");
   s=s.replace(/src="(\/[^"]+)"/g,(_,x)=>"src={window.asset("+JSON.stringify(x)+")}")
    .replace('src={avatar}','src={window.asset(avatar)}')
    .replace('src={getCharacterAsset({...pref,presentation:id,autoWardrobe:true})}','src={window.asset(getCharacterAsset({...pref,presentation:id,autoWardrobe:true}))}')
    .replace(/src=\{("\/assets\/home\/services\/images\/"\+[^}]+)\}/g,'src={window.asset($1)}')
    .replace(/poster="(\/[^"]+)"/g,(_,x)=>"poster={window.asset("+JSON.stringify(x)+")}")
    .replace('href="/splash-review/approved-2026-12-28.mp4"','download="VOYLME_Redesign_Splash_Animation.mp4" href={window.asset("/splash-review/approved-2026-12-28.mp4")}');
   return {contents:s,loader:"tsx",resolveDir:resolve(a.path,"..")};
  });
 }
}]});
const wanted=["brand/voylme-logo-clean.png","images/hero-bg-clean.png","journey-assets/wingly-bear.png","journey-assets/approved-2026-12-28","assets/home/services/images","splash-review"];
const assets={};
function add(p){const absolute=resolve(pub,p);if(statSync(absolute).isDirectory()){for(const x of readdirSync(absolute))add(p+"/"+x);return}let mime=p.endsWith(".mp4")?"video/mp4":p.endsWith(".jpg")||p.endsWith(".jpeg")?"image/jpeg":"image/png";assets["/"+p]="data:"+mime+";base64,"+readFileSync(absolute).toString("base64")}
for(const p of wanted)add(p);
const js=result.outputFiles.find(f=>f.path.endsWith(".js")).text,css=result.outputFiles.find(f=>f.path.endsWith(".css")).text;
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>VOYLME • Owner review</title><style>html,body{margin:0;background:#151c27;color:#f5f4f1;font-family:Arial,sans-serif}*{box-sizing:border-box}button,input,select,textarea{font:inherit}'+css+'</style></head><body><div id="root"></div><script>const VOYLME_ASSETS='+JSON.stringify(assets)+';window.asset=function(p){return VOYLME_ASSETS[p]||p};</script><script>'+js.replace(/<\/script/gi,"<\\/script")+'</script></body></html>';
const out=resolve(process.env.VOYLME_OFFLINE_OUTPUT||"VOYLME_R3_Experience_Review.html");writeFileSync(out,html);console.log(out,Buffer.byteLength(html),"bytes",Object.keys(assets).length,"embedded assets");
