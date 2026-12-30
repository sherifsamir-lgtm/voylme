import React,{useEffect,useState} from "react";
import {createRoot} from "react-dom/client";
import Experience from "../../app/experience-preview/Experience";
import DiscoveryWorkbench from "../../app/discovery-preview/DiscoveryWorkbench";
import PaymentPreview from "../../app/flights/payment/page";
import TicketSpecimen from "../../app/flights/safe-preview/TicketSpecimen";
import SplashReview from "../../app/splash-review/page";
const routes={"/experience-preview":Experience,"/journey-preview":()=> <DiscoveryWorkbench variant="journey"/>,"/flights/payment":PaymentPreview,"/flights/confirmation":TicketSpecimen,"/splash-review":SplashReview};
function route(){return (location.hash.slice(1).split("#")[0]||"/experience-preview") as keyof typeof routes}
function App(){
 const [path,setPath]=useState(route);
 useEffect(()=>{function change(){setPath(route());window.scrollTo(0,0);const id=location.hash.slice(1).split("#")[1];if(id)setTimeout(()=>document.getElementById(id)?.scrollIntoView(),100)}window.addEventListener("hashchange",change);return()=>window.removeEventListener("hashchange",change)},[]);
 const View=routes[path]||Experience;
 return <>{path!=="/experience-preview"&&<a style={{display:"block",position:"sticky",top:0,zIndex:100,background:"#182537",color:"#f4d395",padding:"14px 22px",fontWeight:750,textDecoration:"none"}} href="#/experience-preview">← VOYLME Home</a>}<View/></>
}
createRoot(document.getElementById("root")!).render(<App/>)
