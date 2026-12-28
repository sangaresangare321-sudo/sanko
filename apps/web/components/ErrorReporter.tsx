"use client";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ErrorReporter() {
  useEffect(() => {
    const supabase=createClient();
    const send=(message:string)=>{
      void supabase.rpc("record_app_error",{error_route:window.location.pathname,error_message:message.slice(0,800)});
    };
    const onError=(event:ErrorEvent)=>send(event.message||"Erreur JavaScript");
    const onRejection=(event:PromiseRejectionEvent)=>send(event.reason instanceof Error?event.reason.message:String(event.reason??"Promesse rejetée"));
    window.addEventListener("error",onError);
    window.addEventListener("unhandledrejection",onRejection);
    return ()=>{window.removeEventListener("error",onError);window.removeEventListener("unhandledrejection",onRejection);};
  },[]);
  return null;
}
