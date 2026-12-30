import type { Metadata } from "next";
import Experience from "./Experience";
export const metadata: Metadata={title:"VOYLME • Experience review",description:"Owner-review interface; no live bookings or payments.",robots:{index:false,follow:false}};
export default function ExperiencePage(){return <Experience/>}
