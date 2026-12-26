"use client";
export default function CookieSettingsButton({label="Gérer mes cookies"}:{label?:string}){
 return <button type="button" onClick={()=>window.dispatchEvent(new Event("sanko:cookie-settings"))} style={{background:"none",border:0,color:"inherit",font:"inherit",cursor:"pointer",padding:0}}>{label}</button>;
}