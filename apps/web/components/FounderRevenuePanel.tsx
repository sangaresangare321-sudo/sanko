"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Entry = { id:string; source:string; entry_type:string; amount_xof:number; status:string; description:string|null; created_at:string };
type Payout = { id:string; method:string; amount_xof:number; status:string; requested_at:string };
type Snapshot = { currency:string; available_xof:number; pending_xof:number; total_earned_xof:number; entries:Entry[]; payouts:Payout[] } | null;

const money=(value:number)=>new Intl.NumberFormat("fr-FR",{maximumFractionDigits:0}).format(Number(value||0))+" FCFA";
const payoutStatus:Record<string,string>={requested:"Demandé",approved:"Approuvé",processing:"En traitement",paid:"Payé",rejected:"Refusé",failed:"Échoué",cancelled:"Annulé"};
const entryStatus:Record<string,string>={available:"Disponible",pending:"En attente",failed:"Échoué",reversed:"Annulé"};
const methodName:Record<string,string>={mobile_money:"Mobile Money",bank_transfer:"Virement bancaire"};

export default function FounderRevenuePanel({initialSnapshot}:{initialSnapshot:Snapshot}) {
  const [snapshot,setSnapshot]=useState<Snapshot>(initialSnapshot);
  const [method,setMethod]=useState<"mobile_money"|"bank_transfer">("mobile_money");
  const [amount,setAmount]=useState("");
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");

  const refresh=useCallback(async()=>{
    const {data,error}=await createClient().rpc("founder_wallet_snapshot");
    if(error){setNotice("Impossible de charger le portefeuille : "+error.message);return;}
    setSnapshot((data??null) as Snapshot);
  },[]);
  useEffect(()=>{void refresh();},[refresh]);

  async function requestWithdrawal(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed=Number(amount);
    if(!Number.isSafeInteger(parsed)||parsed<1000||parsed>100000000){setNotice("Le montant doit être compris entre 1 000 et 100 000 000 FCFA.");return;}
    setBusy(true);setNotice("");
    const {data,error}=await createClient().rpc("request_founder_payout",{p_method:method,p_amount_xof:parsed});
    if(error){setNotice("Demande non enregistrée : "+error.message);setBusy(false);return;}
    setNotice("Demande de retrait enregistrée. Aucun transfert d'argent n'a été effectué automatiquement.");
    setAmount("");
    await refresh();
    setBusy(false);
  }

  return <main style={{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:"24px 16px"}}>
    <div style={{maxWidth:980,margin:"0 auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}>
        <div><div style={{color:"#35d994",fontSize:11,fontWeight:900,letterSpacing:2}}>ESPACE FONDATEUR · PRIVÉ</div><h1 style={{fontSize:30,margin:"6px 0"}}>Mes revenus SANKO</h1><p style={{color:"#9baaa1",margin:0}}>Portefeuille et demandes de retrait</p></div>
        <Link href="/admin" style={{color:"#45d99b",fontWeight:700,textDecoration:"none"}}>← Retour au cockpit</Link>
      </div>
      {notice&&<p role="status" style={{padding:12,borderRadius:10,background:"#14271c",color:"#b9f5d2",overflowWrap:"anywhere"}}>{notice}</p>}
      {!snapshot?<section style={cardStyle}><h2>Portefeuille fondateur indisponible</h2><p style={{color:"#b7c5bc",lineHeight:1.6}}>Aucun portefeuille fondateur n'est associé à ton compte administrateur. Aucun retrait ne peut être demandé depuis ce compte pour le moment.</p><button type="button" onClick={()=>void refresh()} style={buttonStyle}>Réessayer</button></section>:<>
        <section style={gridStyle}>
          <article style={balanceStyle}><div style={{color:"#b7c5bc",fontSize:13}}>Solde disponible</div><strong style={{fontSize:32,display:"block",marginTop:8}}>{money(snapshot.available_xof)}</strong></article>
          <article style={cardStyle}><div style={muted}>Revenus en attente</div><strong style={numberStyle}>{money(snapshot.pending_xof)}</strong></article>
          <article style={cardStyle}><div style={muted}>Total des revenus confirmés</div><strong style={numberStyle}>{money(snapshot.total_earned_xof)}</strong></article>
        </section>

        <section style={{...cardStyle,marginTop:14}}>
          <h2 style={{marginTop:0}}>Demander un retrait</h2>
          <p style={{color:"#9baaa1",fontSize:13,lineHeight:1.6}}>Choisis le moyen de retrait et le montant. Minimum : 1 000 FCFA. La demande sera enregistrée pour traitement manuel.</p>
          <form onSubmit={requestWithdrawal} style={{display:"grid",gap:12,maxWidth:480}}>
            <label style={labelStyle}>Moyen de retrait
              <select value={method} onChange={e=>setMethod(e.target.value as "mobile_money"|"bank_transfer")} style={inputStyle}>
                <option value="mobile_money">Mobile Money</option><option value="bank_transfer">Virement bancaire</option>
              </select>
            </label>
            <label style={labelStyle}>Montant (FCFA)
              <input inputMode="numeric" pattern="[0-9]*" value={amount} onChange={e=>setAmount(e.target.value.replace(/[^0-9]/g,""))} placeholder="Ex. 5000" style={inputStyle}/>
            </label>
            <button type="submit" disabled={busy||!amount} style={{...buttonStyle,background:busy?"#26382e":"#1c5b3d"}}>{busy?"Enregistrement…":"Demander le retrait"}</button>
          </form>
          <p style={{fontSize:12,color:"#e7c98a",lineHeight:1.6,marginBottom:0}}>Important : Orange Money et Wave ne sont pas encore connectés. Cette demande ne déclenche aucun paiement et ne demande pas tes coordonnées bancaires ou ton code secret. Le transfert devra être effectué séparément après vérification.</p>
        </section>

        <section style={{...cardStyle,marginTop:14}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}><h2 style={{marginTop:0}}>Demandes de retrait</h2><button type="button" onClick={()=>void refresh()} style={buttonStyle}>Actualiser</button></div>
          {snapshot.payouts.length===0?<p style={muted}>Aucune demande pour le moment.</p>:<div style={{display:"grid",gap:8}}>{snapshot.payouts.map(p=><div key={p.id} style={rowStyle}><div><b>{methodName[p.method]||p.method}</b><div style={muted}>{new Date(p.requested_at).toLocaleString("fr-FR")}</div></div><div style={{textAlign:"right"}}><b>{money(p.amount_xof)}</b><div style={muted}>{payoutStatus[p.status]||p.status}</div></div></div>)}</div>}
        </section>

        <section style={{...cardStyle,marginTop:14}}>
          <h2 style={{marginTop:0}}>Historique des revenus</h2>
          {snapshot.entries.length===0?<p style={muted}>Aucun revenu confirmé enregistré pour le moment.</p>:<div style={{display:"grid",gap:8}}>{snapshot.entries.map(item=><div key={item.id} style={rowStyle}><div><b>{item.description||item.source||"Mouvement"}</b><div style={muted}>{new Date(item.created_at).toLocaleString("fr-FR")} · {entryStatus[item.status]||item.status}</div></div><strong style={{whiteSpace:"nowrap",color:item.entry_type==="debit"?"#ff9b91":"#72e2a9"}}>{item.entry_type==="debit"?"−":"+"}{money(item.amount_xof)}</strong></div>)}</div>}
        </section>
      </>}
    </div>
  </main>;
}

const muted:React.CSSProperties={color:"#9baaa1",fontSize:12};
const gridStyle:React.CSSProperties={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:12,marginTop:22};
const cardStyle:React.CSSProperties={padding:18,border:"1px solid #2c4437",borderRadius:14,background:"#101914"};
const balanceStyle:React.CSSProperties={...cardStyle,background:"#123b29",borderColor:"#276747"};
const numberStyle:React.CSSProperties={display:"block",fontSize:24,marginTop:8};
const buttonStyle:React.CSSProperties={padding:"11px 15px",borderRadius:9,border:"1px solid #385044",color:"#f4f8f5",cursor:"pointer",fontWeight:700};
const labelStyle:React.CSSProperties={display:"grid",gap:6,color:"#cbd8cf",fontSize:13,fontWeight:700};
const inputStyle:React.CSSProperties={width:"100%",padding:12,borderRadius:9,border:"1px solid #385044",background:"#0a120e",color:"#f4f8f5"};
const rowStyle:React.CSSProperties={display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,padding:"12px 0",borderTop:"1px solid #263c32"};
