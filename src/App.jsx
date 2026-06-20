import { useState } from "react";

const C = {
  bg:"#0a0a0a",card:"#111",border:"#2a2a2a",
  text:"#f0f0f0",muted:"#999",faint:"#444",
  green:"#39ff14",blue:"#4d9fff",amber:"#ffb300",red:"#ff3d3d",cyan:"#00e5ff",
};
const eloColor=(s)=>s==="stable"?C.green:s==="progress"?C.blue:C.amber;

const EloBadge=({value,status})=>{
  const col=eloColor(status);
  return(
    <div style={{display:"inline-flex",alignItems:"center",gap:8,background:`${col}18`,border:`1.5px solid ${col}66`,borderRadius:10,padding:"8px 18px",boxShadow:`0 0 16px ${col}33`}}>
      <div style={{width:8,height:8,borderRadius:"50%",background:col,boxShadow:`0 0 8px ${col}`}}/>
      <span style={{fontSize:38,fontWeight:900,color:col,textShadow:`0 0 20px ${col}88`,letterSpacing:-1}}>{value}</span>
    </div>
  );
};

const Noise=()=><div style={{position:"fixed",inset:0,backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E")`,pointerEvents:"none",zIndex:0}}/>;

const Nav=({active,go})=>(
  <nav style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,background:"#0d0d0d",borderTop:`1px solid ${C.border}`,display:"flex",justifyContent:"space-around",padding:"10px 0 18px",zIndex:100}}>
    {[["⚽","Matchs","matches"],["👤","Profil","profil"]].map(([icon,label,key])=>(
      <button key={key} onClick={()=>go(key)} style={{background:"none",border:"none",display:"flex",flexDirection:"column",alignItems:"center",gap:3,cursor:"pointer",padding:"0 50px"}}>
        <span style={{fontSize:24,filter:active===key?`drop-shadow(0 0 8px ${C.green})`:"none"}}>{icon}</span>
        <span style={{fontSize:10,textTransform:"uppercase",letterSpacing:0.5,color:active===key?C.green:C.muted,fontFamily:"inherit"}}>{label}</span>
      </button>
    ))}
  </nav>
);

// ─── DISPO GRID avec glissement ──────────────────────────────────────────────
function DispoGrid({slots,setSlots}){
  const [dragging,setDragging]=useState(false);
  const [dragVal,setDragVal]=useState(true);

  const applyCell=(d,h)=>{
    setSlots(s=>({...s,[`${d}-${h}`]:dragVal}));
  };

  const startDrag=(d,h)=>{
    const k=`${d}-${h}`;
    const nv=!slots[k];
    setDragVal(nv);
    setDragging(true);
    setSlots(s=>({...s,[k]:nv}));
  };

  const enterCell=(d,h)=>{
    if(dragging) applyCell(d,h);
  };

  const stopDrag=()=>setDragging(false);

  const handleTouchMove=(e)=>{
    if(!dragging)return;
    const t=e.touches[0];
    const el=document.elementFromPoint(t.clientX,t.clientY);
    if(el&&el.dataset.cd!==undefined&&el.dataset.ch!==undefined){
      setSlots(s=>({...s,[`${el.dataset.cd}-${el.dataset.ch}`]:dragVal}));
    }
  };

  const activeCount=Object.values(slots).filter(Boolean).length;

  const applyPreset=(preset)=>{
    const n={};
    if(preset==="soirs"){
      // Mon-Fri (0-4) from 18h to 22h
      [0,1,2,3,4].forEach(d=>["18h","19h","20h","21h","22h"].forEach(h=>{n[`${d}-${h}`]=true;}));
    } else if(preset==="weekend"){
      // Sat-Sun (5-6) all hours
      [5,6].forEach(d=>HOURS_FULL.forEach(h=>{n[`${d}-${h}`]=true;}));
    }
    setSlots(prev=>({...prev,...n}));
  };

  return(
    <div
      onMouseUp={stopDrag} onMouseLeave={stopDrag}
      onTouchEnd={stopDrag} onTouchMove={handleTouchMove}
      style={{userSelect:"none",touchAction:"none"}}
    >
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
        <div style={{fontSize:9,color:"#777",textTransform:"uppercase",letterSpacing:1.5}}>Glisse pour sélectionner</div>
        {activeCount>0&&<div style={{fontSize:10,color:C.green,fontWeight:700}}>{activeCount} sélectionnés</div>}
      </div>
      <div style={{display:"flex",gap:6,marginBottom:12,flexWrap:"wrap"}}>
        <button onClick={()=>applyPreset("soirs")} style={{fontSize:10,fontWeight:700,padding:"4px 10px",borderRadius:20,border:`1px solid ${C.border}`,background:"transparent",color:C.muted,cursor:"pointer",fontFamily:"inherit"}}>🌙 Soirs semaine</button>
        <button onClick={()=>applyPreset("weekend")} style={{fontSize:10,fontWeight:700,padding:"4px 10px",borderRadius:20,border:`1px solid ${C.border}`,background:"transparent",color:C.muted,cursor:"pointer",fontFamily:"inherit"}}>🏖️ Week-end</button>
        {activeCount>0&&<button onClick={()=>setSlots({})} style={{fontSize:10,fontWeight:700,padding:"4px 10px",borderRadius:20,border:`1px solid ${C.red}33`,background:"transparent",color:C.red,cursor:"pointer",fontFamily:"inherit",marginLeft:"auto"}}>✕ Tout effacer</button>}
      </div>
      <div style={{overflowX:"auto",scrollbarWidth:"none"}}>
        <div style={{minWidth:300}}>
          <div style={{display:"grid",gridTemplateColumns:"28px repeat(7,1fr)",gap:3,marginBottom:4}}>
            <div/>
            {["L","M","M","J","V","S","D"].map((d,i)=>(
              <div key={i} style={{fontSize:10,fontWeight:700,color:C.muted,textAlign:"center",textTransform:"uppercase"}}>{d}</div>
            ))}
          </div>
          {HOURS_FULL.map(h=>(
            <div key={h} style={{display:"grid",gridTemplateColumns:"28px repeat(7,1fr)",gap:3,marginBottom:3}}>
              <div style={{fontSize:8,color:C.muted,display:"flex",alignItems:"center",justifyContent:"flex-end",paddingRight:4}}>{h}</div>
              {[0,1,2,3,4,5,6].map(di=>{
                const on=slots[`${di}-${h}`];
                return(
                  <div
                    key={di}
                    data-cd={di} data-ch={h}
                    onMouseDown={()=>startDrag(di,h)}
                    onMouseEnter={()=>enterCell(di,h)}
                    onTouchStart={(e)=>{e.preventDefault();startDrag(di,h);}}
                    style={{
                      height:26,borderRadius:4,cursor:"pointer",
                      border:`1px solid ${on?C.green+"55":C.border}`,
                      background:on?`${C.green}22`:"#0d0d0d",
                      boxShadow:on?`0 0 4px ${C.green}33`:"none",
                      transition:"background 0.1s, border-color 0.1s",
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const MY_ELO=1342;

const FCARDS=[
  {id:1,lieu:"Five Arena Paris 11e",dist:"1.2 km",date:"Sam 14 Juin",heure:"18h00",countdown:"Dans 2h30",eloMoy:1342,eloStatus:"stable",accA:2,accB:3,matchsJoues:47,
   joueursA:["Shadow_K","RocketFoot",null,null,null],
   joueursB:["JuanFC","DribblePro","Hawk99",null,null],
   chat:[{p:"Shadow_K",m:"Tout le monde est chaud ?",t:"15:42"},{p:"JuanFC",m:"On est là, on attend les 2 derniers",t:"15:45"},{p:"RocketFoot",m:"Je serai là à 17h45",t:"15:48"}]},
  {id:2,lieu:"UrbanSoccer Vincennes",dist:"3.8 km",date:"Dim 15 Juin",heure:"19h30",countdown:"Demain",eloMoy:1195,eloStatus:"progress",accA:4,accB:1,matchsJoues:23,
   joueursA:["Flash_11","Toni7","Neymar2","CoolBreeze",null],
   joueursB:["TackleKing",null,null,null,null],
   chat:[{p:"Flash_11",m:"Il manque encore des joueurs côté B",t:"10:12"}]},
  {id:3,lieu:"Soccer Park Montreuil",dist:"5.1 km",date:"Lun 16 Juin",heure:"20h00",countdown:"Dans 2 jours",eloMoy:940,eloStatus:"unstable",accA:1,accB:2,matchsJoues:8,
   joueursA:["Blitz_77",null,null,null,null],
   joueursB:["IronWall","Cobra_FC",null,null,null],
   chat:[]},
  {id:4,lieu:"Five Nation Bagnolet",dist:"6.3 km",date:"Mar 17 Juin",heure:"18h30",countdown:"Dans 3 jours",eloMoy:1260,eloStatus:"progress",accA:3,accB:3,matchsJoues:31,
   joueursA:["Hawk99","DribblePro","Phantom9",null,null],
   joueursB:["LeBoss","Toni7","SpeedDemon",null,null],
   chat:[{p:"Hawk99",m:"On se retrouve à l'entrée ?",t:"09:00"},{p:"LeBoss",m:"OK pour moi",t:"09:05"}]},
];

const HISTORY=[
  {id:1,delta:+18,result:"V",score:"4-2",terrain:"Five Arena Paris 11e",date:"04 Juin",details:{capitaine:"Shadow_K",equipeA:["Shadow_K","RocketFoot","Toni7","LeBoss","Vous"],equipeB:["JuanFC","DribblePro","Hawk99","TikiTaka","Cobra_FC"],buteursA:["Shadow_K x2","RocketFoot","Toni7"],buteursB:["JuanFC","Hawk99"],elo:{base:+14,notes:+2}}},
  {id:2,delta:-12,result:"D",score:"1-3",terrain:"Soccer Park Montreuil",date:"01 Juin",details:{capitaine:"Vous",equipeA:["Flash_11","Vous","Neymar2","CoolBreeze","Toni7"],equipeB:["TackleKing","SpeedDemon","Phantom9","FreeKick","IronWall"],buteursA:["Flash_11"],buteursB:["TackleKing","SpeedDemon","IronWall"],elo:{base:-10,notes:-2}}},
  {id:3,delta:+9,result:"V",score:"3-1",terrain:"UrbanSoccer Vincennes",date:"28 Mai",details:{capitaine:"RocketFoot",equipeA:["Shadow_K","RocketFoot","Vous","LeBoss","Toni7"],equipeB:["JuanFC","DribblePro","Cobra_FC","TikiTaka","Blitz_77"],buteursA:["Shadow_K","Vous","LeBoss"],buteursB:["DribblePro"],elo:{base:+7,notes:+2}}},
  {id:4,delta:+2,result:"N",score:"2-2",terrain:"Five Arena Paris 11e",date:"24 Mai",details:{capitaine:"Flash_11",equipeA:["Flash_11","Vous","Neymar2","CoolBreeze","Shadow_K"],equipeB:["TackleKing","SpeedDemon","Phantom9","FreeKick","RocketFoot"],buteursA:["Flash_11","Vous"],buteursB:["TackleKing","Phantom9"],elo:{base:0,notes:+2}}},
  {id:5,delta:-8,result:"D",score:"0-2",terrain:"Five Nation Bagnolet",date:"20 Mai",details:{capitaine:"Toni7",equipeA:["Vous","Toni7","LeBoss","CoolBreeze","Neymar2"],equipeB:["JuanFC","Hawk99","Cobra_FC","TikiTaka","IronWall"],buteursA:[],buteursB:["JuanFC","Hawk99"],elo:{base:-8,notes:0}}},
];

const PERIODS=["Matin","Après-midi","Soir"];
const DAYS_S=["L","M","M","J","V","S","D"];
const HOURS_FULL=Array.from({length:16},(_,i)=>`${i+8}h`);

const EXTRA_POOL=["GoalMachine","Striker_FR","ClutchKing","FastBreak","WallBreaker","SkillShot","NightHawk","ProTouch","RedCard9","BlueWave"];
const fillTeam=(team,seed)=>team.map((p,i)=>p||EXTRA_POOL[(seed+i)%EXTRA_POOL.length]);

function MatchesPage(){
  const [phase,setPhase]=useState("search");
  const [dispos,setDispos]=useState({});
  const [ville,setVille]=useState("Paris");
  const [rayon,setRayon]=useState(15);
  const [cardIdx,setCardIdx]=useState(0);
  const [anim,setAnim]=useState(null);
  const [accepted,setAccepted]=useState([]);
  const [showSquad,setShowSquad]=useState(false);
  const [cancelConfirm,setCancelConfirm]=useState(false);
  const [simulated,setSimulated]=useState(false);

  const toggleDispo=(d,h)=>setDispos(s=>({...s,[`${d}-${h}`]:!s[`${d}-${h}`]}));
  const activeDispos=Object.values(dispos).filter(Boolean).length;
  const currentCard=FCARDS[cardIdx];

  const swipe=(dir)=>{
    setAnim(dir);
    setTimeout(()=>{
      if(dir==="right"){
        setAccepted([FCARDS[cardIdx]]);
        setAnim(null);
        setPhase("done");
      } else {
        const next=cardIdx+1;
        setCardIdx(next);
        setAnim(null);
        if(next>=FCARDS.length)setPhase("done");
      }
    },320);
  };

  if(phase==="search")return(
    <div style={{padding:"16px 16px 100px",position:"relative",zIndex:1}}>
      <div style={{marginBottom:20}}>
        <div style={{fontSize:22,fontWeight:900,color:C.text,textTransform:"uppercase",letterSpacing:1}}>Five<span style={{color:C.green}}>Link</span></div>
        <div style={{fontSize:12,color:C.muted,marginTop:2}}>Trouve ton prochain match</div>
      </div>

      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px",marginBottom:14}}>
        <div style={{fontSize:11,fontWeight:800,color:C.text,textTransform:"uppercase",letterSpacing:1.5,marginBottom:12}}>Disponibilités</div>
        <DispoGrid slots={dispos} setSlots={setDispos}/>
      </div>

      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px",marginBottom:20}}>
        <div style={{fontSize:11,fontWeight:800,color:C.text,textTransform:"uppercase",letterSpacing:1.5,marginBottom:12}}>Localisation</div>
        <button style={{width:"100%",padding:"10px 14px",borderRadius:8,border:`1px solid ${C.green}44`,background:`${C.green}0d`,color:C.green,fontSize:12,fontWeight:800,cursor:"pointer",fontFamily:"inherit",marginBottom:10,textAlign:"left"}}>
          📍 Utiliser ma position actuelle
        </button>
        <div style={{fontSize:9,color:C.faint,textAlign:"center",marginBottom:10}}>— ou —</div>
        <input value={ville} onChange={e=>setVille(e.target.value)} placeholder="Saisir une ville…"
          style={{width:"100%",background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 14px",color:C.text,fontSize:13,fontFamily:"inherit",outline:"none",boxSizing:"border-box",marginBottom:12}}/>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
          <span style={{fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:1}}>Rayon</span>
          <span style={{fontSize:12,fontWeight:800,color:C.green}}>{rayon} km</span>
        </div>
        <input type="range" min={1} max={50} value={rayon} onChange={e=>setRayon(+e.target.value)} style={{width:"100%",accentColor:C.green,cursor:"pointer"}}/>
      </div>

      <button onClick={()=>{setCardIdx(0);setAccepted([]);setPhase("cards");}}
        style={{width:"100%",padding:15,borderRadius:10,border:"none",background:`linear-gradient(135deg,${C.green},${C.green}99)`,color:"#0a0a0a",fontSize:15,fontWeight:900,textTransform:"uppercase",letterSpacing:2,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 4px 24px ${C.green}44`}}>
        Voir les matchs →
      </button>
    </div>
  );

  if(phase==="cards")return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"16px 16px 100px",position:"relative",zIndex:1,minHeight:"100vh"}}>
      <div style={{width:"100%",display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <button onClick={()=>setPhase("search")} style={{background:"transparent",border:"none",color:C.muted,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>← Modifier</button>
        <div style={{display:"flex",gap:5}}>
          {FCARDS.map((_,i)=><div key={i} style={{width:i===cardIdx?20:8,height:8,borderRadius:4,background:i<cardIdx?C.green:i===cardIdx?C.green:C.faint,transition:"all 0.3s"}}/>)}
        </div>
        <div style={{fontSize:12,color:C.muted}}>{Math.min(cardIdx+1,FCARDS.length)}/{FCARDS.length}</div>
      </div>

      <div style={{display:"flex",justifyContent:"space-between",width:"100%",marginBottom:10}}>
        <span style={{fontSize:11,color:C.red+"aa"}}>← Refuser</span>
        <span style={{fontSize:11,color:C.green+"aa"}}>Accepter →</span>
      </div>

      <div style={{position:"relative",width:"100%",maxWidth:360,height:460,marginBottom:28}}>
        {cardIdx+1<FCARDS.length&&(
          <div style={{position:"absolute",inset:0,top:12,background:C.card,borderRadius:20,border:`1px solid ${C.border}`,transform:"scale(0.94)",opacity:0.45}}/>
        )}
        {currentCard&&(
          <div style={{
            position:"absolute",inset:0,
            background:C.card,borderRadius:20,
            border:`1.5px solid ${anim==="right"?C.green:anim==="left"?C.red:C.border}`,
            boxShadow:anim==="right"?`0 0 40px ${C.green}55`:anim==="left"?`0 0 40px ${C.red}55`:`0 8px 40px #000a`,
            transform:anim==="left"?"translateX(-140%) rotate(-18deg)":anim==="right"?"translateX(140%) rotate(18deg)":"translateX(0) rotate(0)",
            transition:anim?"transform 0.32s ease":"transform 0.1s ease",
            padding:"24px 20px",display:"flex",flexDirection:"column",gap:18,
          }}>
            <div>
              <div style={{fontSize:21,fontWeight:900,color:C.text,marginBottom:8}}>{currentCard.lieu}</div>
              <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
                {[`📍 ${currentCard.dist}`,`📅 ${currentCard.date}`,`🕐 ${currentCard.heure}`,`⏱️ 1h`,`⚽ ${currentCard.matchsJoues} matchs`].map(chip=>(
                  <span key={chip} style={{fontSize:11,color:C.muted,background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:6,padding:"3px 8px"}}>{chip}</span>
                ))}
              </div>
            </div>

            <div>
              <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:7}}>ELO moyen du match</div>
              <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
                <EloBadge value={currentCard.eloMoy} status={currentCard.eloStatus}/>
                <div style={{display:"flex",flexDirection:"column",gap:3}}>
                  <div style={{fontSize:9,color:C.muted}}>Ton ELO : <span style={{color:C.green,fontWeight:700}}>{MY_ELO}</span></div>
                  {(()=>{
                    const diff=currentCard.eloMoy-MY_ELO;
                    const abs=Math.abs(diff);
                    const col=abs<=100?C.green:abs<=200?C.amber:C.red;
                    const label=abs<=100?"✓ Compatible":abs<=200?"⚠ Écart modéré":"✕ Niveau éloigné";
                    return <div style={{fontSize:10,fontWeight:700,color:col,background:col+"15",border:`1px solid ${col}33`,borderRadius:20,padding:"2px 8px"}}>{label} ({diff>0?"+":""}{diff})</div>;
                  })()}
                </div>
              </div>
            </div>

            <div style={{background:"#0d0d0d",borderRadius:12,padding:"14px 16px",flex:1}}>
              <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:12,textAlign:"center"}}>Joueurs ayant accepté</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:10}}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
                  <div style={{fontSize:9,color:C.muted,marginBottom:8}}>ÉQUIPE A</div>
                  <div style={{display:"flex",gap:4,marginBottom:6,justifyContent:"center",flexWrap:"wrap",maxWidth:120}}>
                    {Array.from({length:5},(_,i)=>(
                      <div key={i} style={{width:24,height:24,borderRadius:"50%",background:i<currentCard.accA?`${C.green}25`:"#1a1a1a",border:`1.5px solid ${i<currentCard.accA?C.green+"66":C.border}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        {i<currentCard.accA&&<div style={{width:8,height:8,borderRadius:"50%",background:C.green,boxShadow:`0 0 6px ${C.green}`}}/>}
                      </div>
                    ))}
                  </div>
                  <div style={{fontSize:10,color:C.green,fontWeight:700}}>{currentCard.accA} / 5</div>
                </div>
                <div style={{width:1,background:C.border}}/>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
                  <div style={{fontSize:9,color:C.muted,marginBottom:8}}>ÉQUIPE B</div>
                  <div style={{display:"flex",gap:4,marginBottom:6,justifyContent:"center",flexWrap:"wrap",maxWidth:120}}>
                    {Array.from({length:5},(_,i)=>(
                      <div key={i} style={{width:24,height:24,borderRadius:"50%",background:i<currentCard.accB?`${C.blue}25`:"#1a1a1a",border:`1.5px solid ${i<currentCard.accB?C.blue+"66":C.border}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        {i<currentCard.accB&&<div style={{width:8,height:8,borderRadius:"50%",background:C.blue,boxShadow:`0 0 6px ${C.blue}`}}/>}
                      </div>
                    ))}
                  </div>
                  <div style={{fontSize:10,color:C.blue,fontWeight:700}}>{currentCard.accB} / 5</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={{display:"flex",gap:24}}>
        <button onClick={()=>swipe("left")} disabled={!!anim} style={{width:66,height:66,borderRadius:"50%",background:`${C.red}15`,border:`2px solid ${C.red}55`,color:C.red,fontSize:26,cursor:"pointer",boxShadow:`0 0 20px ${C.red}22`,transition:"all 0.2s",fontFamily:"inherit"}}>✕</button>
        <button onClick={()=>swipe("right")} disabled={!!anim} style={{width:66,height:66,borderRadius:"50%",background:`${C.green}15`,border:`2px solid ${C.green}55`,color:C.green,fontSize:26,cursor:"pointer",boxShadow:`0 0 20px ${C.green}22`,transition:"all 0.2s",fontFamily:"inherit"}}>✓</button>
      </div>
    </div>
  );

  return(
    <div style={{padding:"16px 16px 100px",position:"relative",zIndex:1}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div>
          <div style={{fontSize:18,fontWeight:900,color:C.text,textTransform:"uppercase"}}>Matchs acceptés</div>
          <div style={{fontSize:11,color:C.muted}}>{accepted.length} match{accepted.length>1?"s":""} · {FCARDS.length-accepted.length} refusé{FCARDS.length-accepted.length>1?"s":""}</div>
        </div>
        <button onClick={()=>{setSimulated(false);setPhase("search");}} style={{background:`${C.green}15`,border:`1px solid ${C.green}44`,borderRadius:20,color:C.green,fontSize:11,fontWeight:700,padding:"6px 14px",cursor:"pointer",fontFamily:"inherit"}}>+ Chercher</button>
      </div>

      {accepted.length===0&&(
        <div style={{textAlign:"center",padding:"60px 0",color:C.muted,fontSize:13}}>
          Aucun match accepté.
          <br/>
          <button onClick={()=>{setSimulated(false);setPhase("search");}} style={{marginTop:16,background:"transparent",border:`1px solid ${C.border}`,borderRadius:20,color:C.muted,fontSize:12,padding:"8px 20px",cursor:"pointer",fontFamily:"inherit"}}>Relancer une recherche</button>
        </div>
      )}

      {accepted.map(orig=>{
        const m=simulated?{...orig,accA:5,accB:5,joueursA:fillTeam(orig.joueursA,0),joueursB:fillTeam(orig.joueursB,5)}:orig;
        const col=eloColor(m.eloStatus);
        const total=m.accA+m.accB;
        const complet=total>=10;
        const identitesVisibles=m.accA>=5&&m.accB>=5;
        return(
          <div key={m.id} style={{background:C.card,border:`1px solid ${complet?C.green+"66":C.green+"33"}`,borderRadius:14,overflow:"hidden",marginBottom:12,boxShadow:`0 0 24px ${C.green}12`}}>
            <div style={{padding:"14px 14px 0"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                <div>
                  <div style={{fontSize:14,fontWeight:800,color:C.text,marginBottom:3}}>📍 {m.lieu}</div>
                  <div style={{fontSize:11,color:C.muted}}>📅 {m.date} · {m.heure} · 1h · {m.dist}</div>
                </div>
                <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
                  <div style={{display:"inline-flex",alignItems:"center",gap:4,background:`${col}18`,border:`1px solid ${col}44`,borderRadius:8,padding:"3px 9px"}}>
                    <div style={{width:5,height:5,borderRadius:"50%",background:col,boxShadow:`0 0 5px ${col}`}}/>
                    <span style={{fontSize:12,fontWeight:900,color:col}}>{m.eloMoy}</span>
                  </div>
                  <span style={{fontSize:10,color:C.amber,fontWeight:700}}>🕐 {m.countdown}</span>
                </div>
              </div>

              {/* Progress */}
              <div style={{marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                  <span style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:1}}>Joueurs</span>
                  <span style={{fontSize:10,fontWeight:800,color:complet?C.green:C.text}}>{complet?"🔒 Match complet":`${total} / 10`}</span>
                </div>
                <div style={{background:"#1a1a1a",borderRadius:4,height:5,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${(total/10)*100}%`,background:complet?C.green:`linear-gradient(90deg,${C.green},${C.blue})`,borderRadius:4,boxShadow:complet?`0 0 8px ${C.green}66`:"none",transition:"width 0.5s"}}/>
                </div>
                {!simulated&&(
                  <button onClick={()=>setSimulated(true)} style={{marginTop:8,width:"100%",padding:"7px",borderRadius:7,border:`1px dashed ${C.cyan}44`,background:`${C.cyan}0a`,color:C.cyan,fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
                    🎬 Simuler match complet (démo)
                  </button>
                )}
              </div>

              {/* Teams */}
              <div style={{background:"#0d0d0d",borderRadius:10,padding:"12px",marginBottom:12}}>
                {!identitesVisibles&&(
                  <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10,padding:"6px 10px",background:`${C.amber}10`,border:`1px solid ${C.amber}22`,borderRadius:8}}>
                    <span style={{fontSize:12}}>🔒</span>
                    <span style={{fontSize:10,color:C.amber}}>Identités révélées à 5/5 dans chaque équipe</span>
                  </div>
                )}
                <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:8}}>
                  <div>
                    <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Équipe A</div>
                    {m.joueursA.map((p,i)=>(
                      <div key={i} style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                        <div style={{
                          width:6,height:6,borderRadius:"50%",
                          background:p?C.green:"#2a2a2a",
                          boxShadow:p?`0 0 6px ${C.green}`:"none",
                          animation:p?"pulse-green 2s infinite":"none",
                        }}/>
                        {identitesVisibles
                          ? <span style={{fontSize:11,color:p?C.text:C.faint,fontStyle:p?"normal":"italic"}}>{p||"En attente…"}</span>
                          : <span style={{fontSize:11,color:p?C.muted:C.faint,fontStyle:"italic"}}>{p?"Joueur confirmé":"En attente…"}</span>
                        }
                      </div>
                    ))}
                  </div>
                  <div style={{width:1,background:C.border}}/>
                  <div>
                    <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Équipe B</div>
                    {m.joueursB.map((p,i)=>(
                      <div key={i} style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                        <div style={{
                          width:6,height:6,borderRadius:"50%",
                          background:p?C.blue:"#2a2a2a",
                          boxShadow:p?`0 0 6px ${C.blue}`:"none",
                        }}/>
                        {identitesVisibles
                          ? <span style={{fontSize:11,color:p?C.text:C.faint,fontStyle:p?"normal":"italic"}}>{p||"En attente…"}</span>
                          : <span style={{fontSize:11,color:p?C.muted:C.faint,fontStyle:"italic"}}>{p?"Joueur confirmé":"En attente…"}</span>
                        }
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Chat */}
            <div style={{borderTop:`1px solid ${C.border}`}}>
              <div style={{padding:"8px 14px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <span style={{fontSize:10,fontWeight:700,color:C.muted,textTransform:"uppercase",letterSpacing:1}}>💬 Chat pré-match</span>
                {m.chat.length>0&&<span style={{fontSize:9,color:C.green,background:`${C.green}18`,border:`1px solid ${C.green}33`,borderRadius:20,padding:"1px 7px"}}>{m.chat.length} msg</span>}
              </div>
              {m.chat.length>0&&(
                <div style={{padding:"0 14px 8px",display:"flex",flexDirection:"column",gap:5,maxHeight:80,overflowY:"auto"}}>
                  {m.chat.map((c,i)=>(
                    <div key={i}><span style={{fontSize:9,color:C.green,fontWeight:700}}>{c.p} </span><span style={{fontSize:9,color:C.faint}}>{c.t} · </span><span style={{fontSize:11,color:C.text}}>{c.m}</span></div>
                  ))}
                </div>
              )}
              <div style={{padding:"8px 12px 12px",display:"flex",gap:8}}>
                <div style={{flex:1,background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:20,padding:"8px 14px",fontSize:12,color:C.faint}}>Écrire un message…</div>
                <button style={{width:36,height:36,borderRadius:"50%",background:C.green,border:"none",cursor:"pointer",fontSize:14,flexShrink:0}}>↑</button>
              </div>
            </div>

            {/* Squad */}
            {!showSquad?(
              <div style={{borderTop:`1px solid ${C.border}`,padding:"10px 14px"}}>
                <button onClick={()=>setShowSquad(true)} style={{width:"100%",padding:"8px",borderRadius:8,border:`1px solid ${C.border}`,background:"transparent",color:C.muted,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>👥 Jouer avec des amis ?</button>
              </div>
            ):(
              <div style={{borderTop:`1px solid ${C.border}`,padding:"12px 14px"}}>
                <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:8}}>Ton équipe · 3 amis + 2 auto</div>
                <div style={{display:"flex",gap:6,alignItems:"center"}}>
                  <div style={{width:32,height:32,borderRadius:"50%",background:`${C.green}22`,border:`1.5px solid ${C.green}55`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900,color:C.green}}>Toi</div>
                  {[1,2,3].map(i=><div key={i} style={{width:32,height:32,borderRadius:"50%",background:"#1a1a1a",border:`1.5px dashed ${C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,color:C.faint}}>+</div>)}
                  {[1,2].map(i=><div key={i} style={{width:32,height:32,borderRadius:"50%",background:`${C.amber}12`,border:`1.5px dashed ${C.amber}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,color:C.amber,textAlign:"center",lineHeight:1.2}}>Auto</div>)}
                </div>
              </div>
            )}

            {/* Cancel */}
            <div style={{borderTop:`1px solid ${C.border}`,padding:"10px 14px"}}>
              {!cancelConfirm?(
                <button onClick={()=>setCancelConfirm(true)} style={{width:"100%",padding:"8px",borderRadius:8,border:`1px solid ${C.red}33`,background:"transparent",color:C.red,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit",opacity:0.7}}>
                  Annuler ma participation
                </button>
              ):(
                <div style={{background:`${C.red}0d`,border:`1px solid ${C.red}33`,borderRadius:8,padding:"10px 12px"}}>
                  <div style={{fontSize:11,color:C.text,marginBottom:4,fontWeight:700}}>Confirmer l'annulation ?</div>
                  <div style={{fontSize:10,color:C.muted,marginBottom:10}}>⚠ Pénalité fiabilité : <span style={{color:C.red,fontWeight:700}}>-8 ELO</span> appliquée automatiquement</div>
                  <div style={{display:"flex",gap:8}}>
                    <button onClick={()=>setCancelConfirm(false)} style={{flex:1,padding:"8px",borderRadius:8,border:`1px solid ${C.border}`,background:"transparent",color:C.muted,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Garder</button>
                    <button onClick={()=>{setAccepted([]);setCancelConfirm(false);setSimulated(false);setPhase("search");}} style={{flex:1,padding:"8px",borderRadius:8,border:"none",background:`${C.red}22`,color:C.red,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Annuler quand même</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ProfilPage(){
  const [tab,setTab]=useState("stats");
  const [expanded,setExpanded]=useState(new Set());
  const [slots,setSlots]=useState({});

  const toggleExp=(id)=>setExpanded(prev=>{const n=new Set(prev);n.has(id)?n.delete(id):n.add(id);return n;});
  const toggleSlot=(d,h)=>setSlots(s=>({...s,[`${d}-${h}`]:!s[`${d}-${h}`]}));
  const activeSlots=Object.values(slots).filter(Boolean).length;
  const arrow=(d)=>d>0?"↑":d<0?"↓":"→";
  const arrowCol=(d)=>d>0?C.green:d<0?C.red:C.blue;
  const resCol=(r)=>r==="V"?C.green:r==="D"?C.red:C.blue;

  return(
    <div style={{position:"relative",zIndex:1,paddingBottom:90}}>
      <div style={{background:"linear-gradient(180deg,#0f1a0f 0%,#0a0a0a 100%)",padding:"20px 16px 20px",textAlign:"center",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:0,left:"50%",transform:"translateX(-50%)",width:260,height:260,background:`radial-gradient(circle,${C.green}12 0%,transparent 70%)`,pointerEvents:"none"}}/>
        <div style={{width:72,height:72,borderRadius:"50%",background:`linear-gradient(135deg,${C.green},${C.blue})`,padding:2.5,margin:"0 auto 12px",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:`0 0 28px ${C.green}44`}}>
          <div style={{width:"100%",height:"100%",borderRadius:"50%",background:"#111",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:900,color:C.green}}>AX</div>
        </div>
        <div style={{fontSize:20,fontWeight:900,color:C.text,textTransform:"uppercase",letterSpacing:1,marginBottom:3}}>Axel_Fortuné</div>
        <div style={{fontSize:11,color:C.muted,marginBottom:14}}>📍 Paris, France</div>
        <div style={{marginBottom:14}}>
          <div style={{fontSize:9,color:"#777",textTransform:"uppercase",letterSpacing:1.5,marginBottom:8}}>Score ELO</div>
          <EloBadge value={1342} status="stable"/>
        </div>
        <div style={{background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 14px",display:"inline-block",minWidth:240}}>
          <div style={{fontSize:9,color:"#777",textTransform:"uppercase",letterSpacing:1.5,marginBottom:8}}>5 derniers matchs</div>
          {HISTORY.map(h=>(
            <div key={h.id} style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
              <span style={{fontSize:14,fontWeight:900,color:arrowCol(h.delta),width:16}}>{arrow(h.delta)}</span>
              <span style={{fontSize:11,fontWeight:800,color:arrowCol(h.delta),width:34}}>{h.delta>0?`+${h.delta}`:h.delta}</span>
              <span style={{fontSize:10,color:"#aaa",flex:1,textAlign:"left"}}>{h.terrain.split(" ").slice(0,3).join(" ")}</span>
              <span style={{fontSize:9,color:"#666"}}>{h.date}</span>
            </div>
          ))}
        </div>
        <div style={{display:"flex",justifyContent:"center",gap:20,marginTop:14}}>
          {[["#14","Classement"],["38","Matchs"]].map(([v,l])=>(
            <div key={l} style={{textAlign:"center"}}>
              <div style={{fontSize:18,fontWeight:900,color:C.text}}>{v}</div>
              <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:0.5}}>{l}</div>
            </div>
          ))}
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:0.5,marginBottom:4}}>Win rate</div>
            <div style={{display:"flex",borderRadius:4,overflow:"hidden",width:80,height:14}}>
              <div style={{width:"63%",background:C.green,boxShadow:`0 0 6px ${C.green}66`}}/>
              <div style={{width:"5%",background:C.blue}}/>
              <div style={{width:"32%",background:C.red+"88"}}/>
            </div>
            <div style={{fontSize:9,color:C.green,fontWeight:700,marginTop:2}}>63%</div>
          </div>
          <div style={{textAlign:"center"}}>
            {(()=>{
              const delta=HISTORY.reduce((a,h)=>a+h.delta,0);
              const trend=delta>15?"↑":delta<-15?"↓":"→";
              const tCol=delta>15?C.green:delta<-15?C.red:C.blue;
              return <>
                <div style={{fontSize:18,fontWeight:900,color:tCol}}>{trend}</div>
                <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:0.5}}>Saison</div>
                <div style={{fontSize:9,color:tCol,fontWeight:700}}>{delta>0?"+":""}{delta} ELO</div>
              </>;
            })()}
          </div>
        </div>
      </div>

      <div style={{display:"flex",margin:"12px 16px",background:"#111",border:`1px solid ${C.border}`,borderRadius:10,padding:3}}>
        {[["stats","Stats"],["dispos","Dispos"],["chat","Public"],["mp","Messages"]].map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} style={{flex:1,padding:"8px 0",borderRadius:8,border:"none",background:tab===k?"#1e1e1e":"transparent",color:tab===k?C.green:C.muted,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5,cursor:"pointer",fontFamily:"inherit",transition:"all 0.2s"}}>{l}</button>
        ))}
      </div>

      <div style={{padding:"0 16px"}}>

        {tab==="stats"&&(
          <>
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:14,marginBottom:12}}>
              <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:12}}>Badges</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
                {[{icon:"⚡",label:"Rapide",color:C.blue,on:true},{icon:"🎯",label:"Passe précise",color:C.green,on:true},{icon:"🤝",label:"Fair-play",color:C.green,on:true},{icon:"⏱️",label:"Ponctuel",color:C.blue,on:true},{icon:"🛡️",label:"Défenseur",color:C.amber,on:false},{icon:"🔥",label:"Finisseur",color:C.red,on:false}].map((b,i)=>(
                  <div key={i} style={{borderRadius:10,border:`1px solid ${b.on?b.color+"44":C.border}`,padding:"10px 6px",textAlign:"center",opacity:b.on?1:0.3,background:b.on?b.color+"0d":"#0d0d0d"}}>
                    <div style={{fontSize:22,marginBottom:4,filter:b.on?`drop-shadow(0 0 6px ${b.color})`:"none"}}>{b.icon}</div>
                    <div style={{fontSize:9,fontWeight:700,textTransform:"uppercase",color:b.on?b.color:"#333",lineHeight:1.3}}>{b.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:14,marginBottom:12}}>
              <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:12}}>Historique des matchs</div>
              {HISTORY.map((h,i)=>{
                const isExp=expanded.has(h.id);
                return(
                  <div key={h.id}>
                    <div onClick={()=>toggleExp(h.id)} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",cursor:"pointer"}}>
                      <div style={{width:38,textAlign:"center",fontSize:10,fontWeight:800,padding:"3px 0",borderRadius:6,background:resCol(h.result)+"22",color:resCol(h.result),border:`1px solid ${resCol(h.result)}44`}}>
                        {h.result==="V"?"WIN":h.result==="D"?"LOSS":"NUL"}
                      </div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:12,fontWeight:700,color:C.text,marginBottom:1}}>{h.terrain}</div>
                        <div style={{fontSize:10,color:C.muted}}>{h.date}</div>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:14,fontWeight:900,color:C.text}}>{h.score}</div>
                        <div style={{fontSize:11,fontWeight:700,color:arrowCol(h.delta)}}>{h.delta>0?`+${h.delta}`:h.delta}</div>
                      </div>
                      <span style={{fontSize:11,color:C.faint,marginLeft:4}}>{isExp?"▲":"▼"}</span>
                    </div>
                    {isExp&&(
                      <div style={{background:"#0d0d0d",borderRadius:10,padding:"12px",marginBottom:8}}>
                        <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:8,marginBottom:12}}>
                          <div>
                            <div style={{fontSize:8,color:C.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Équipe A</div>
                            {h.details.equipeA.map((p,j)=><div key={j} style={{fontSize:11,color:p==="Vous"?C.green:C.text,fontWeight:p==="Vous"?800:400,marginBottom:2}}>{p==="Vous"?"→ Vous":p}</div>)}
                          </div>
                          <div style={{width:1,background:C.border}}/>
                          <div>
                            <div style={{fontSize:8,color:C.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Équipe B</div>
                            {h.details.equipeB.map((p,j)=><div key={j} style={{fontSize:11,color:C.text,marginBottom:2}}>{p}</div>)}
                          </div>
                        </div>
                        <div style={{borderTop:`1px solid ${C.border}`,paddingTop:10,marginBottom:10}}>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                            <div style={{fontSize:8,color:C.muted,textTransform:"uppercase",letterSpacing:1}}>Capitaine</div>
                            <div style={{display:"flex",alignItems:"center",gap:5,background:`${C.amber}15`,border:`1px solid ${C.amber}33`,borderRadius:20,padding:"2px 10px"}}>
                              <span style={{fontSize:10}}>⚑</span>
                              <span style={{fontSize:11,fontWeight:700,color:C.amber}}>{h.details.capitaine}</span>
                            </div>
                          </div>
                        </div>
                        <div style={{borderTop:`1px solid ${C.border}`,paddingTop:10,marginBottom:10}}>
                          <div style={{fontSize:8,color:C.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Buteurs</div>
                          <div style={{display:"flex",gap:16}}>
                            <div style={{flex:1}}>{h.details.buteursA.length>0?h.details.buteursA.map((b,j)=><div key={j} style={{fontSize:11,color:C.text,marginBottom:2}}>⚽ {b}</div>):<div style={{fontSize:10,color:C.faint}}>Aucun but</div>}</div>
                            <div style={{flex:1}}>{h.details.buteursB.length>0?h.details.buteursB.map((b,j)=><div key={j} style={{fontSize:11,color:C.text,marginBottom:2}}>⚽ {b}</div>):<div style={{fontSize:10,color:C.faint}}>Aucun but</div>}</div>
                          </div>
                        </div>
                        <div style={{borderTop:`1px solid ${C.border}`,paddingTop:10}}>
                          <div style={{fontSize:8,color:C.muted,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Détail ELO</div>
                          {[["Résultat du match",h.details.elo.base],["Notes joueurs",h.details.elo.notes]].map(([lbl,val])=>(
                            <div key={lbl} style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                              <span style={{fontSize:10,color:"#888"}}>{lbl}</span>
                              <span style={{fontSize:11,fontWeight:700,color:val>0?C.green:val<0?C.red:C.muted}}>{val>0?`+${val}`:val===0?"—":val}</span>
                            </div>
                          ))}
                          <div style={{display:"flex",justifyContent:"space-between",borderTop:`1px solid ${C.border}`,paddingTop:6,marginTop:4}}>
                            <span style={{fontSize:10,fontWeight:700,color:C.text}}>Total</span>
                            <span style={{fontSize:13,fontWeight:900,color:arrowCol(h.delta)}}>{h.delta>0?`+${h.delta}`:h.delta}</span>
                          </div>
                        </div>
                      </div>
                    )}
                    {i<HISTORY.length-1&&<div style={{height:1,background:C.border}}/>}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab==="dispos"&&(
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:14,marginBottom:12}}>
            <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:1.5,marginBottom:12}}>Disponibilités</div>
            <DispoGrid slots={slots} setSlots={setSlots}/>
            <button style={{width:"100%",marginTop:14,padding:12,borderRadius:8,border:"none",background:activeSlots>0?`linear-gradient(135deg,${C.green},${C.green}99)`:C.faint,color:activeSlots>0?"#0a0a0a":C.muted,fontSize:13,fontWeight:900,textTransform:"uppercase",letterSpacing:1.5,cursor:activeSlots>0?"pointer":"default",fontFamily:"inherit"}}>
              Enregistrer
            </button>
          </div>
        )}

        {tab==="chat"&&(
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden"}}>
            <div style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`}}>
              <div style={{fontSize:11,color:C.muted}}>🌍 Chat public · Paris</div>
            </div>
            <div style={{padding:12,display:"flex",flexDirection:"column",gap:10,minHeight:200}}>
              {[{p:"Shadow_K",m:"Quelqu'un dispo samedi soir ?",t:"14:32"},{p:"RocketFoot",m:"Moi ! Five Paris 11e ?",t:"14:35"},{p:"Toni7",m:"Je suis partant aussi",t:"14:41"},{p:"JuanFC",m:"On a besoin de 2 de plus",t:"14:45"}].map((m,i)=>(
                <div key={i}>
                  <div style={{fontSize:10,color:C.green,fontWeight:700,marginBottom:2}}>{m.p} <span style={{color:C.faint,fontWeight:400}}>{m.t}</span></div>
                  <div style={{fontSize:12,color:C.text}}>{m.m}</div>
                </div>
              ))}
            </div>
            <div style={{padding:"10px 12px",borderTop:`1px solid ${C.border}`,display:"flex",gap:8}}>
              <div style={{flex:1,background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:20,padding:"8px 14px",fontSize:12,color:C.muted}}>Message…</div>
              <button style={{width:36,height:36,borderRadius:"50%",background:C.green,border:"none",cursor:"pointer",fontSize:14}}>↑</button>
            </div>
          </div>
        )}

        {tab==="mp"&&(
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden"}}>
            <div style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`}}>
              <div style={{fontSize:11,color:C.muted}}>💬 Shadow_K</div>
            </div>
            <div style={{padding:12,display:"flex",flexDirection:"column",gap:10,minHeight:200}}>
              {[{p:"Shadow_K",m:"Yo t'es dispo vendredi ?",t:"12:10",mine:false},{p:"Vous",m:"Ouais 19h ça me va",t:"12:15",mine:true},{p:"Shadow_K",m:"Top je valide le terrain",t:"12:18",mine:false}].map((m,i)=>(
                <div key={i} style={{display:"flex",justifyContent:m.mine?"flex-end":"flex-start"}}>
                  <div style={{maxWidth:"72%",background:m.mine?`${C.green}22`:"#0d0d0d",border:`1px solid ${m.mine?C.green+"44":C.border}`,borderRadius:10,padding:"8px 12px"}}>
                    {!m.mine&&<div style={{fontSize:9,color:C.green,fontWeight:700,marginBottom:3}}>{m.p}</div>}
                    <div style={{fontSize:12,color:C.text}}>{m.m}</div>
                    <div style={{fontSize:9,color:C.faint,textAlign:"right",marginTop:3}}>{m.t}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{padding:"10px 12px",borderTop:`1px solid ${C.border}`,display:"flex",gap:8}}>
              <div style={{flex:1,background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:20,padding:"8px 14px",fontSize:12,color:C.muted}}>Message…</div>
              <button style={{width:36,height:36,borderRadius:"50%",background:C.green,border:"none",cursor:"pointer",fontSize:14}}>↑</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function HomePage({onStart}){
  return(
    <div style={{minHeight:"100vh",position:"relative",display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",padding:"40px 28px",overflow:"hidden"}}>
      {/* Glow background */}
      <div style={{position:"absolute",top:"15%",left:"50%",transform:"translateX(-50%)",width:340,height:340,background:`radial-gradient(circle,${C.green}22 0%,transparent 70%)`,pointerEvents:"none"}}/>
      <div style={{position:"absolute",bottom:"10%",right:"10%",width:200,height:200,background:`radial-gradient(circle,${C.blue}18 0%,transparent 70%)`,pointerEvents:"none"}}/>

      {/* Logo */}
      <div style={{position:"relative",zIndex:1,textAlign:"center",marginBottom:8}}>
        <div style={{fontSize:48,fontWeight:900,color:C.text,textTransform:"uppercase",letterSpacing:1,lineHeight:1,textShadow:`0 0 40px ${C.green}33`}}>
          Five<span style={{color:C.green,textShadow:`0 0 30px ${C.green}aa`}}>Link</span>
        </div>
      </div>

      {/* Tagline */}
      <div style={{position:"relative",zIndex:1,textAlign:"center",marginBottom:36}}>
        <div style={{fontSize:16,color:"#ccc",fontWeight:600,letterSpacing:0.3}}>Trouve ton match.</div>
        <div style={{fontSize:16,color:"#ccc",fontWeight:600,letterSpacing:0.3}}>Joue. Progresse.</div>
      </div>

      {/* Floating phone mockup */}
      <div style={{position:"relative",zIndex:1,marginBottom:40,width:180,height:300,borderRadius:24,background:"#0e0e0e",border:`1px solid ${C.border}`,boxShadow:`0 20px 60px #000a, 0 0 40px ${C.green}1a`,overflow:"hidden",padding:14,display:"flex",flexDirection:"column",gap:10}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{fontSize:9,fontWeight:900,color:"#fff"}}>Five<span style={{color:C.green}}>Link</span></div>
          <div style={{width:16,height:16,borderRadius:"50%",background:`linear-gradient(135deg,${C.green},${C.blue})`}}/>
        </div>
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,padding:8}}>
          <div style={{fontSize:7,color:"#999",marginBottom:5}}>📍 Five Arena Paris 11e</div>
          <div style={{display:"inline-flex",alignItems:"center",gap:4,background:`${C.green}18`,border:`1px solid ${C.green}55`,borderRadius:6,padding:"2px 6px"}}>
            <div style={{width:4,height:4,borderRadius:"50%",background:C.green}}/>
            <span style={{fontSize:10,fontWeight:900,color:C.green}}>1342</span>
          </div>
        </div>
        <div style={{display:"flex",gap:4}}>
          <div style={{flex:1,height:36,borderRadius:6,background:`${C.green}12`,border:`1px solid ${C.green}33`}}/>
          <div style={{flex:1,height:36,borderRadius:6,background:`${C.blue}12`,border:`1px solid ${C.blue}33`}}/>
        </div>
        <div style={{flex:1,background:C.card,border:`1px solid ${C.border}`,borderRadius:8,padding:8,display:"flex",flexDirection:"column",gap:5}}>
          {[1,2,3].map(i=>(
            <div key={i} style={{height:6,borderRadius:3,background:"#222",width:`${90-i*12}%`}}/>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button onClick={onStart} style={{position:"relative",zIndex:1,width:"100%",maxWidth:280,padding:16,borderRadius:12,border:"none",background:`linear-gradient(135deg,${C.green},${C.green}99)`,color:"#0a0a0a",fontSize:15,fontWeight:900,textTransform:"uppercase",letterSpacing:2,cursor:"pointer",fontFamily:"inherit",boxShadow:`0 8px 32px ${C.green}44`}}>
        Commencer →
      </button>
    </div>
  );
}

export default function FiveLinkVitrine(){
  const [page,setPage]=useState("home");
  return(
    <div style={{background:C.bg,minHeight:"100vh",maxWidth:430,margin:"0 auto",fontFamily:"'Barlow Condensed','Arial Narrow',sans-serif",color:C.text,overflowX:"hidden",position:"relative"}}>
      <Noise/>
      {page==="home"&&<HomePage onStart={()=>setPage("matches")}/>}
      {page==="matches"&&<MatchesPage/>}
      {page==="profil"&&<ProfilPage/>}
      {page!=="home"&&<Nav active={page} go={setPage}/>}
    </div>
  );
}
