"use client";

import { useState } from "react";

export default function ShareButton({postId}:{postId:string}) {
  const [message,setMessage]=useState("");
  async function share() {
    const url=new URL("/publication/"+encodeURIComponent(postId),window.location.origin);
    try {
      if(navigator.share) await navigator.share({title:"Publication sur SANNESS",url:url.toString()});
      else {await navigator.clipboard.writeText(url.toString());setMessage("Lien public copié.");}
    } catch(error) {
      if(error instanceof Error && error.name==="AbortError")return;
      try {await navigator.clipboard.writeText(url.toString());setMessage("Lien public copié.");}
      catch {setMessage("Partage indisponible sur cet appareil.");}
    }
  }
  return <div className="action-with-message"><button type="button" className="share-action" onClick={share}>↗ <span>Partager</span></button>{message&&<small role="status">{message}</small>}</div>;
}
