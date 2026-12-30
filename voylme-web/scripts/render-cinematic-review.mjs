/*
 * Independent, silent VOYLME animatic. Deterministic 2-D composition from
 * approved service photos + proposed image-generated photographic/pose plates.
 * Requires locally available Playwright, Chromium and ffmpeg; no paid API.
 */
import {createRequire} from "node:module";
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {resolve} from "node:path";
import {spawn} from "node:child_process";
import {once} from "node:events";
const req=createRequire(process.env.VOYLME_BROWSER_RUNTIME||import.meta.url),{chromium}=req("playwright");
const bin=process.env.VOYLME_BROWSER_RUNTIME?req("@sparticuz/chromium").default:null;
const root=process.cwd(),asset=resolve(root,"public");
const out=resolve(asset,"splash-review"),file=resolve(out,"cinematic-review.mp4");
const home=process.env.VOYLME_HOME_FRAME;
if(!home||!existsSync(home))throw Error("Set VOYLME_HOME_FRAME to a verified 1920x1080 Home capture.");
const paths={
 plate:"docs/design/cinematic/living-room-plate.png",
 speaking:"public/journey-assets/proposed-2026-12-30/Home_Side_Speaking.png",
 selecting:"public/journey-assets/proposed-2026-12-30/Home_Side_Selecting.png",
 home,logo:"public/brand/voylme-logo-clean.png",
 Flights:"public/assets/home/services/images/service-flights.png",
 Stay:"public/assets/home/services/images/service-hotels.png",
 Marine:"public/assets/home/services/images/service-yachts.png",
 Mobility:"public/assets/home/services/images/service-cars.png",
 Activities:"public/assets/home/services/images/service-activities.jpeg",
 Services:"public/assets/home/services/images/service-insurance.png"
};
const images=Object.fromEntries(Object.entries(paths).map(([k,p])=>[k,"data:image/"+(/\.jpe?g$/i.test(p)?"jpeg":"png")+";base64,"+readFileSync(resolve(root,p)).toString("base64")]));
const browser=await chromium.launch(bin?{executablePath:await bin.executablePath(),args:bin.args.filter(a=>!["--disable-web-security","--allow-running-insecure-content"].includes(a)),headless:true}:{headless:true});
let ff;
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}});
 await page.setContent("<canvas id='movie' width='1920' height='1080'></canvas>");
 await page.evaluate(async({images})=>{
  const canvas=document.querySelector("canvas"),g=canvas.getContext("2d",{alpha:false});
  const art={};for(const [id,url] of Object.entries(images)){const im=new Image();im.src=url;await im.decode();art[id]=im}
  const W=1672,H=941,clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
  function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
  function cover(im,x,y,w,h){const z=Math.max(w/im.width,h/im.height),sw=w/z,sh=h/z;g.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,w,h)}
  function fit(im,x,y,w,h){const z=Math.min(w/im.width,h/im.height);g.drawImage(im,x+(w-im.width*z)/2,y+(h-im.height*z)/2,im.width*z,im.height*z)}
  function text(text,x,y,size,color="#fff",weight=650,align="left"){g.font=weight+" "+size+"px Arial, sans-serif";g.textAlign=align;g.textBaseline="middle";g.fillStyle=color;g.fillText(text,x,y)}
  function pill(x,y,w,h,label,alpha){g.save();g.globalAlpha=alpha;rr(x,y,w,h,h/2);g.fillStyle="#121c2bdc";g.fill();g.strokeStyle="#e8ae456c";g.lineWidth=1.4;g.stroke();text(label,x+w/2,y+h/2,19,"#f6dcaf",700,"center");g.restore()}
  function wave(t,x,y,alpha,responding){g.save();g.globalAlpha=alpha;g.translate(x,y);g.strokeStyle=responding?"#d2c2ff":"#f4cb83";g.lineWidth=3.1;g.lineCap="round";
   for(let i=0;i<24;i++){const h=(4+Math.pow(Math.sin(i*.74+t*10),2)*30)*(.7+.3*Math.sin(i*.4+t*2));g.beginPath();g.moveTo(i*6,-h/2);g.lineTo(i*6,h/2);g.stroke()}g.restore()}
  function card(name,x,y,w,h,alpha,scale,highlight=false){g.save();g.globalAlpha=alpha;g.translate(x+w/2,y+h/2);g.scale(scale,scale);g.translate(-w/2,-h/2);
   g.shadowColor=highlight?"#e8ae457b":"#98b2e350";g.shadowBlur=highlight?21:12;g.shadowOffsetY=7;
   rr(0,0,w,h,13);g.fillStyle="#142132";g.fill();g.shadowBlur=0;g.shadowOffsetY=0;
   g.save();rr(3,3,w-6,h-6,11);g.clip();cover(art[name],3,3,w-6,h-26);const grd=g.createLinearGradient(0,h-55,0,h);grd.addColorStop(0,"#10172400");grd.addColorStop(.67,"#101724e5");grd.addColorStop(1,"#101724ff");g.fillStyle=grd;g.fillRect(3,h-56,w-6,53);g.restore();
   rr(0,0,w,h,13);g.strokeStyle=highlight?"#f5c66c":"#cddcf6ad";g.lineWidth=highlight?2.6:1.2;g.stroke();text(name,w/2,h-16,22,"#fff",700,"center");g.restore();
  }
  function stage(t){
   g.resetTransform();g.fillStyle="#111824";g.fillRect(0,0,1920,1080);g.scale(1920/W,1080/H);
   const end=smooth((t-4.52)/.53);
   if(end<1){
   // Camera drifts gently toward the conversation. Phone/character/card coordinates remain linked.
   g.save();g.translate(W/2,H/2);g.scale(1+.014*clamp(t/4.8),1+.014*clamp(t/4.8));g.translate(-W/2,-H/2);
   cover(art.plate,0,0,W,H);
   const vignette=g.createRadialGradient(W*.59,H*.43,220,W*.5,H*.49,960);vignette.addColorStop(0,"#090d1600");vignette.addColorStop(.83,"#080c1420");vignette.addColorStop(1,"#060a135c");g.fillStyle=vignette;g.fillRect(0,0,W,H);
   // A restrained lavender projection from the physical phone.
   const emerge=smooth((t-.33)/.98),beam=smooth((t-.22)/.45)*(1-smooth((t-1.48)/.72))*.8,footX=mix(790,1034,emerge),footY=mix(482,476,emerge),height=mix(28,416,emerge),width=height*art.speaking.width/art.speaking.height;
   if(beam>.001){g.save();g.globalAlpha=beam;const grad=g.createLinearGradient(790,480,1050,240);grad.addColorStop(0,"#d4bdff9a");grad.addColorStop(1,"#a18be500");g.fillStyle=grad;g.beginPath();g.moveTo(718,456);g.lineTo(864,448);g.lineTo(1152,82);g.lineTo(925,123);g.closePath();g.fill();g.restore()}
   const halo=smooth((t-.40)/.80)*.75;
   if(halo>.001){g.save();g.globalAlpha=halo;const diffuse=g.createRadialGradient(footX,260,30,footX,260,240);diffuse.addColorStop(0,"#d1b4f53b");diffuse.addColorStop(.6,"#b8a2e519");diffuse.addColorStop(1,"#bf99ff00");g.fillStyle=diffuse;g.fillRect(footX-250,10,500,510);g.strokeStyle="#e8d8ff3d";g.lineWidth=1.5;g.beginPath();g.ellipse(footX,footY+3,84,13,0,0,Math.PI*2);g.stroke();g.restore()}
   // Six cards orbit around the assistant without covering the woman's face.
   const orbitLayouts=[["Flights",1210,65],["Stay",555,82],["Marine",1225,214],["Mobility",541,231],["Activities",1240,364],["Services",555,380]];
   const cards=[];
   for(let i=0;i<orbitLayouts.length;i++){
    const [name,baseX,baseY]=orbitLayouts[i],appear=smooth((t-1.12-i*.09)/.72);
    const ang=t*1.45+i*Math.PI/3,dx=18*Math.sin(ang),dy=12*Math.cos(ang);
    let x=mix(790,baseX+dx,appear),y=mix(475,baseY+dy,appear),w=177,h=108,s=1,alpha=appear;
    const right=name==="Flights",left=name==="Stay";
    // Character points to right, then left; selected card settles near the palm.
    const pull=right?smooth((t-2.37)/.46)*(1-smooth((t-3.16)/.48)):left?smooth((t-3.20)/.48)*(1-smooth((t-4.22)/.37)):0;
    const rightPull=smooth((t-2.37)/.46)*(1-smooth((t-3.16)/.48)),leftPull=smooth((t-3.20)/.48)*(1-smooth((t-4.22)/.37));
    if(name==="Marine"){x+=193*rightPull;y-=12*rightPull}
    if(name==="Mobility")x-=43*leftPull;
    if(pull){x=mix(x,right?1160:710,pull);y=mix(y,right?255:280,pull);s=1+.20*pull}
    if(t>4.25)alpha*=1-.48*smooth((t-4.25)/.31);
    if(alpha>.01)cards.push({name,x,y,w,h,alpha,s,pull})
   }
   // Far-side cards are drawn behind the pose.
   for(const c of cards.filter(c=>c.pull<.02))card(c.name,c.x,c.y,c.w,c.h,c.alpha,c.s);
   if(emerge>.002){
    const bob=emerge*2.6*Math.sin(t*3.5),rotation=emerge*.012*Math.sin(t*2.4);
    const y=footY-height*.915+bob,x=footX-width*.51;
    const alt=smooth((t-2.13)/.23)*(1-smooth((t-3.12)/.23));
    g.save();g.translate(footX,footY);g.rotate(rotation);g.translate(-footX,-footY);
    g.globalAlpha=emerge*(1-alt);g.drawImage(art.speaking,x,y,width,height);
    g.globalAlpha=emerge*alt;g.drawImage(art.selecting,x,y,width,height);
    g.restore();
   }
   for(const c of cards.filter(c=>c.pull>=.02))card(c.name,c.x,c.y,c.w,c.h,c.alpha,c.s,true);
   const voiceOn=(1-smooth((t-1.62)/.3)),answer=smooth((t-1.65)/.24)*(1-smooth((t-4.20)/.25));wave(t,695,561,voiceOn*.95,false);wave(t,963,523,answer*.8,true);
   // Voice command captions establish meaning without audio.
   const status1=smooth(t/.26)*(1-smooth((t-1.58)/.25)),status2=smooth((t-1.58)/.25)*(1-smooth((t-4.34)/.24));
   if(status1>.001){g.save();g.globalAlpha=status1;pill(615,598,300,39,"VOICE COMMAND",1);rr(56,777,548,76,18);g.fillStyle="#101724d9";g.fill();text("“Help me plan a weekend away.”",80,815,28,"#fff",600);g.restore()}
   if(status2>.001){g.save();g.globalAlpha=status2;pill(896,559,285,39,t<2.4?"SEARCHING":"EXPLORING OPTIONS",1);rr(56,777,595,76,18);g.fillStyle="#101724d9";g.fill();text("“Let’s explore your travel options.”",80,815,28,"#fff",600);g.restore()}
   // Subtle logo, no other wording near the scene.
   g.globalAlpha=.95;fit(art.logo,1406,825,210,76);g.globalAlpha=1;
   g.restore();
   }
   if(end>0){g.save();g.globalAlpha=end;cover(art.home,0,0,W,H);g.restore()}
   if(end>.99){cover(art.home,0,0,W,H)}
   return canvas.toDataURL("image/jpeg",.94).split(",")[1];
  }
  window.renderFrame=stage;
 },{images});
 const fps=30,frames=165;ff=spawn("ffmpeg",["-y","-hide_banner","-loglevel","error","-f","image2pipe","-framerate",String(fps),"-vcodec","mjpeg","-i","-","-an","-c:v","libx264","-preset","medium","-crf","17","-pix_fmt","yuv420p","-movflags","+faststart",file],{stdio:["pipe","ignore","inherit"]});
 for(let i=0;i<frames;i++){
  const frame=Buffer.from(await page.evaluate(t=>window.renderFrame(t),i/fps),"base64");
  if(i===81)writeFileSync(resolve(out,"cinematic-poster.jpg"),frame);
  if(!ff.stdin.write(frame))await once(ff.stdin,"drain");
 }
 ff.stdin.end();const [code]=await once(ff,"close");if(code!==0)throw Error("ffmpeg failed "+code);console.log(file+" — 165 frames at 30 fps, 5.5s, silent")
}finally{await browser.close();if(ff&&!ff.killed&&ff.exitCode===null)ff.kill()}
