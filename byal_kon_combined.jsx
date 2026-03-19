import { useState, useMemo } from "react";

// ═══════════════════════════════════════════
//  SHARED MATH
// ═══════════════════════════════════════════
function erf(x){const s=x>=0?1:-1;x=Math.abs(x);const a1=0.254829592,a2=-0.284496736,a3=1.421413741,a4=-1.453152027,a5=1.061405429,p=0.3275911;const t=1/(1+p*x);return s*(1-(((((a5*t+a4)*t)+a3)*t+a2)*t+a1)*t*Math.exp(-x*x));}
const nCDF=x=>0.5*(1+erf(x/Math.SQRT2));
const nSF=z=>1-nCDF(z);
function lnSF(x,mu,sg){if(x<=0)return 1;return nSF((Math.log(x)-mu)/sg);}
function pp(v,mn,mx){return((v-mn)/(mx-mn))*100;}
function fmt(p){return p<0.001?(p*100).toFixed(3):p<0.01?(p*100).toFixed(2):(p*100).toFixed(1);}

// ═══════════════════════════════════════════
//  SHARED DATA
// ═══════════════════════════════════════════
const M_COHORTS=[
  {lo:18,hi:24,w:0.135,mr:0.07},{lo:25,hi:29,w:0.115,mr:0.36},
  {lo:30,hi:34,w:0.120,mr:0.62},{lo:35,hi:39,w:0.125,mr:0.70},
  {lo:40,hi:44,w:0.125,mr:0.72},{lo:45,hi:49,w:0.120,mr:0.68},
  {lo:50,hi:54,w:0.100,mr:0.67},{lo:55,hi:60,w:0.085,mr:0.71},
  {lo:61,hi:65,w:0.055,mr:0.70},
];
const W_COHORTS=[
  {lo:18,hi:24,w:0.130,mr:0.06,kr:0.10},{lo:25,hi:29,w:0.120,mr:0.33,kr:0.37},
  {lo:30,hi:34,w:0.125,mr:0.59,kr:0.60},{lo:35,hi:39,w:0.125,mr:0.68,kr:0.72},
  {lo:40,hi:44,w:0.125,mr:0.70,kr:0.76},{lo:45,hi:49,w:0.120,mr:0.66,kr:0.78},
  {lo:50,hi:54,w:0.100,mr:0.65,kr:0.80},{lo:55,hi:60,w:0.075,mr:0.66,kr:0.82},
];
const LOCS=[
  {id:"all",label:"🇧🇬 Цяла България",mult:1.00},
  {id:"sofia",label:"🏛️ София",mult:1.36},
  {id:"big",label:"🌆 Пловдив/Варна/Бургас",mult:1.18},
  {id:"small",label:"🌿 Малки градове",mult:0.76},
];

// ═══════════════════════════════════════════
//  CALC FUNCTIONS
// ═══════════════════════════════════════════
function calcMen({minAge,maxAge,minHt,minInc,exMar,exOb,locId,eduId}){
  const EDUS={all:{i:1.00,o:1.00,w:1.00},uni:{i:1.52,o:0.74,w:0.35}};
  let tW=0,wM=0;
  for(const c of M_COHORTS){const lo=Math.max(c.lo,minAge),hi=Math.min(c.hi,maxAge);if(lo>hi)continue;const f=(hi-lo+1)/(c.hi-c.lo+1),w=c.w*f;tW+=w;wM+=w*c.mr;}
  const mr=tW>0?wM/tW:0.55;
  const loc=LOCS.find(l=>l.id===locId);
  const edu=EDUS[eduId];
  const adjMu=7.265+Math.log(loc.mult*edu.i);
  const ob=Math.min(0.20*edu.o,0.45);
  const pH=nSF((minHt-174.2)/6.8);
  const pI=lnSF(minInc,adjMu,0.62);
  const pO=exOb?1-ob:1;
  const pM=exMar?1-mr:1;
  const pE=edu.w;
  return{pH,pI,pO,pM,pE,mr,ob,total:pH*pI*pO*pM*pE};
}
function calcWomen({minAge,maxAge,ht,inc,bust,waist,exMar,exKids,exSport,exOb,exEdu}){
  let tW=0,wM=0,wK=0;
  for(const c of W_COHORTS){const lo=Math.max(c.lo,minAge),hi=Math.min(c.hi,maxAge);if(lo>hi)continue;const f=(hi-lo+1)/(c.hi-c.lo+1),w=c.w*f;tW+=w;wM+=w*c.mr;wK+=w*c.kr;}
  const mr=tW>0?wM/tW:0.55;
  const kr=tW>0?wK/tW:0.60;
  const pH=nSF((ht-164)/6.5);
  const pI=lnSF(inc,7.115,0.60);
  const pB=nSF((bust-90)/9);
  const pW=nCDF((waist-80)/12);
  const pM=exMar?1-mr:1;
  const pK=exKids?1-kr:1;
  const pS=exSport?0.12:1;
  const pO=exOb?0.62:1;
  const pE=exEdu?0.40:1;
  return{pH,pI,pB,pW,pM,pK,pS,pO,pE,mr,kr,total:pH*pI*pB*pW*pM*pK*pS*pO*pE};
}

// ═══════════════════════════════════════════
//  RATING FUNCTIONS
// ═══════════════════════════════════════════
function rateF(p){
  if(p>=0.30)return{cats:0,label:"Земна богиня 🌸",sub:"Тези мъже са навсякъде около теб. Буквално.",color:"#26de81"};
  if(p>=0.15)return{cats:1,label:"Реалистка 👍",sub:"Има шанс. Слагаш летвата разумно.",color:"#a3cb38"};
  if(p>=0.07)return{cats:2,label:"Малко взискателна 🤔",sub:"Съществуват такива мъже. Просто не пият в таверната.",color:"#fed330"};
  if(p>=0.03)return{cats:3,label:"Взискателна 😬",sub:"Търсиш принц на бял кон. Конят е намерен, принцът — не.",color:"#fd9644"};
  if(p>=0.01)return{cats:4,label:"Мечтателка 🌙",sub:"Статистиката те моли да преосмислиш живота си.",color:"#fc5c65"};
  return{cats:5,label:"Котешка кралица 👑🐱",sub:"Котките са верни, топли и не гледат мача.",color:"#a55eea"};
}
function rateM(p){
  if(p>=0.25)return{sc:0,label:"Земна мечта 🌟",sub:"Такива жени се срещат нормално. Стани интересен.",color:"#00e676"};
  if(p>=0.12)return{sc:1,label:"Реалист 👍",sub:"Добре. Критериите са разумни. Действай.",color:"#a3cb38"};
  if(p>=0.05)return{sc:2,label:"Малко взискателен 🤔",sub:"Съществуват такива жени. Просто са заети.",color:"#ffd93d"};
  if(p>=0.02)return{sc:3,label:"Взискателен 😬",sub:"Тези жени имат опашка. Ти в нея ли си?",color:"#fd9644"};
  if(p>=0.005)return{sc:4,label:"Мечтател 🌙",sub:"Математиката предлага да свалиш летвата с 10%.",color:"#fc5c65"};
  return{sc:5,label:"Барби търсач 👑💔",sub:"Барби наистина не живее в България. Математически доказано.",color:"#a55eea"};
}

// ═══════════════════════════════════════════
//  SHARED UI COMPONENTS
// ═══════════════════════════════════════════
const mono="'IBM Plex Mono','Courier New',monospace";
const sans="'IBM Plex Sans','Helvetica Neue',sans-serif";

function RangeSlider({lo,hi,setLo,setHi,min,max,fmt:f,accent="#ff6b9d",accent2="#4ecdc4"}){
  const pct=v=>((v-min)/(max-min))*100;
  const loP=pct(lo),hiP=pct(hi);
  return(
    <div style={{marginBottom:"0.5rem"}}>
      <div style={{position:"relative",height:"36px",marginBottom:"4px"}}>
        {[{val:lo,p:loP,col:accent},{val:hi,p:hiP,col:accent2}].map(({val,p,col},i)=>(
          <div key={i} style={{
            position:"absolute",
            left:`clamp(0px, calc(${p}% - 22px), calc(100% - 44px))`,
            top:0,background:col,color:i===0?"#fff":"#000",
            borderRadius:"7px",padding:"2px 9px",
            fontSize:"0.75rem",fontWeight:700,fontFamily:mono,whiteSpace:"nowrap",userSelect:"none",
          }}>
            {f(val)}
            <div style={{position:"absolute",bottom:"-5px",left:"50%",transform:"translateX(-50%)",width:0,height:0,borderLeft:"5px solid transparent",borderRight:"5px solid transparent",borderTop:`5px solid ${col}`}}/>
          </div>
        ))}
      </div>
      <div style={{position:"relative",height:"20px"}}>
        <div style={{position:"absolute",top:"50%",transform:"translateY(-50%)",left:0,right:0,height:"4px",background:"#2e2455",borderRadius:"2px",pointerEvents:"none"}}>
          <div style={{position:"absolute",left:`${loP}%`,width:`${hiP-loP}%`,height:"100%",background:`linear-gradient(90deg,${accent},${accent2})`,borderRadius:"2px"}}/>
        </div>
        <input type="range" min={min} max={max} value={lo} onChange={e=>{const v=+e.target.value;if(v<hi)setLo(v);}} style={{position:"absolute",width:"100%",height:"100%",opacity:0,cursor:"pointer",zIndex:lo>max-3?5:3}}/>
        <input type="range" min={min} max={max} value={hi} onChange={e=>{const v=+e.target.value;if(v>lo)setHi(v);}} style={{position:"absolute",width:"100%",height:"100%",opacity:0,cursor:"pointer",zIndex:4}}/>
        {[{p:loP,col:accent},{p:hiP,col:accent2}].map(({p,col},i)=>(
          <div key={i} style={{position:"absolute",top:"50%",transform:"translate(-50%,-50%)",left:`${p}%`,width:"17px",height:"17px",borderRadius:"50%",background:col,border:"2px solid #0f1923",pointerEvents:"none",zIndex:2,boxShadow:`0 0 8px ${col}88`}}/>
        ))}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:"4px"}}>
        <span style={{color:"#4a6a88",fontSize:"0.63rem"}}>{f(min)}</span>
        <span style={{color:"#4a6a88",fontSize:"0.63rem"}}>{f(max)}</span>
      </div>
    </div>
  );
}

function Slider({value,onChange,min,max,step=1,accent="#ffd93d"}){
  const p=pp(value,min,max);
  return(
    <div style={{position:"relative",height:"20px"}}>
      <div style={{position:"absolute",top:"50%",transform:"translateY(-50%)",left:0,right:0,height:"4px",background:"#2e2455",borderRadius:"2px",pointerEvents:"none"}}>
        <div style={{width:`${p}%`,height:"100%",background:`linear-gradient(90deg,${accent}99,${accent})`,borderRadius:"2px"}}/>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(+e.target.value)} style={{position:"absolute",width:"100%",height:"100%",opacity:0,cursor:"pointer",zIndex:2}}/>
      <div style={{position:"absolute",top:"50%",transform:"translate(-50%,-50%)",left:`${p}%`,width:"17px",height:"17px",borderRadius:"50%",background:accent,border:"2px solid #0f1923",pointerEvents:"none",boxShadow:`0 0 8px ${accent}88`}}/>
    </div>
  );
}

function SliderRow({label,value,display,min,max,step=1,onChange,hint,accent}){
  return(
    <div style={{marginBottom:"1.2rem"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:"6px"}}>
        <span style={{color:"#7a9ab8",fontSize:"0.77rem"}}>{label}</span>
        <span style={{color:"#e8f4ff",fontFamily:mono,fontSize:"0.88rem",fontWeight:600}}>{display}</span>
      </div>
      <Slider value={value} onChange={onChange} min={min} max={max} step={step} accent={accent}/>
      {hint&&<div style={{color:"#4a6a88",fontSize:"0.68rem",marginTop:"5px",lineHeight:1.5}}>{hint}</div>}
    </div>
  );
}

function Checkbox({label,sub,on,set,accent="#ff6b9d"}){
  return(
    <div onClick={()=>set(!on)} style={{display:"flex",alignItems:"flex-start",gap:"10px",padding:"6px 0",cursor:"pointer",userSelect:"none"}}>
      <div style={{width:"18px",height:"18px",borderRadius:"4px",flexShrink:0,marginTop:"1px",border:`2px solid ${on?accent:"#1e3044"}`,background:on?accent:"transparent",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.15s",boxShadow:on?`0 0 8px ${accent}66`:"none"}}>
        {on&&<svg width="10" height="8" viewBox="0 0 10 8"><path d="M1 4L3.5 6.5L9 1" stroke={accent==="#ffd93d"?"#000":"#fff"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>}
      </div>
      <div>
        <div style={{color:on?"#e8f4ff":"#4a6a88",fontSize:"0.83rem",fontWeight:500,lineHeight:1.3}}>{label}</div>
        {sub&&<div style={{color:"#3a5a78",fontSize:"0.7rem",marginTop:"2px"}}>{sub}</div>}
      </div>
    </div>
  );
}

function Chips({opts,val,set}){
  return(
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px"}}>
      {opts.map(o=>(
        <button key={o.id} onClick={()=>set(o.id)} style={{padding:"7px 10px",borderRadius:"8px",border:`1px solid ${val===o.id?"#ff6b9d":"#1e3044"}`,background:val===o.id?"rgba(255,107,157,0.08)":"#162030",color:val===o.id?"#ff6b9d":"#4a6a88",cursor:"pointer",fontSize:"0.78rem",fontWeight:600,fontFamily:sans,textAlign:"left",transition:"all 0.15s",lineHeight:1.3}}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function SecTitle({children}){
  return <div style={{fontSize:"0.6rem",letterSpacing:"0.14em",textTransform:"uppercase",color:"#4a6a88",fontWeight:700,paddingBottom:"8px",borderBottom:"1px solid #1e3044",marginBottom:"14px"}}>{children}</div>;
}
function Sec({children}){return <div style={{marginBottom:"22px"}}>{children}</div>;}

function ResultCard({pct:ps,oneIn,rating,scoreKey,emojis}){
  const sc=rating[scoreKey];
  return(
    <div style={{background:"#162030",border:"1px solid #1e3044",borderRadius:"14px",padding:"22px 18px",marginBottom:"12px",textAlign:"center"}}>
      <div style={{color:"#4a6a88",fontSize:"0.6rem",letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:"10px"}}>Вероятност за съвпадение</div>
      <div style={{fontFamily:mono,fontWeight:800,letterSpacing:"-0.04em",lineHeight:1,marginBottom:"4px",color:rating.color,fontSize:parseFloat(ps)>=10?"3.6rem":"3rem",textShadow:`0 0 20px ${rating.color}55`,transition:"color 0.3s"}}>
        {ps}%
      </div>
      <div style={{color:"#4a6a88",fontSize:"0.73rem",marginBottom:"14px",minHeight:"18px"}}>
        {oneIn?`≈ 1 на всяка ${oneIn}`:"практически нула 🫠"}
      </div>
      <div style={{display:"flex",justifyContent:"center",gap:"8px",margin:"10px 0",fontSize:"1.6rem"}}>
        {emojis.map((e,i)=>(
          <span key={i} style={{filter:i<sc?"none":"grayscale(1) opacity(0.2)",transform:i<sc?"scale(1.1)":"scale(0.88)",transition:"all 0.3s"}}>{e}</span>
        ))}
      </div>
      <div style={{fontWeight:800,fontSize:"0.92rem",marginTop:"6px",color:rating.color,textShadow:`0 0 12px ${rating.color}55`}}>{rating.label}</div>
      <div style={{fontSize:"0.74rem",marginTop:"5px",lineHeight:1.5,color:"#4a6a88",minHeight:"36px"}}>{rating.sub}</div>
    </div>
  );
}

function BreakdownCard({factors,pct:ps,ratingColor}){
  return(
    <div style={{background:"#162030",border:"1px solid #1e3044",borderRadius:"14px",padding:"18px",marginBottom:"12px"}}>
      <SecTitle>Разбивка по критерии</SecTitle>
      {factors.map(f=>(
        <div key={f.l} style={{marginBottom:"12px"}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
            <span style={{color:"#7a9ab8",fontSize:"0.74rem"}}>{f.l}</span>
            <span style={{color:"#e8f4ff",fontFamily:mono,fontSize:"0.74rem",fontWeight:600}}>{f.p<0.1?f.p.toFixed(2):f.p.toFixed(1)}%</span>
          </div>
          <div style={{height:"3px",background:"#1e3044",borderRadius:"2px",overflow:"hidden"}}>
            <div style={{width:`${Math.min(f.p,100)}%`,height:"100%",background:"linear-gradient(90deg,#ff6b9d,#4ecdc4)",borderRadius:"2px",transition:"width 0.4s"}}/>
          </div>
        </div>
      ))}
      <div style={{display:"flex",justifyContent:"space-between",paddingTop:"12px",borderTop:"1px solid #1e3044"}}>
        <span style={{color:"#4a6a88",fontSize:"0.75rem"}}>Общо</span>
        <span style={{fontFamily:mono,fontSize:"0.88rem",fontWeight:700,color:ratingColor}}>{ps}%</span>
      </div>
    </div>
  );
}

function MethCard({children}){
  return(
    <div style={{background:"#090f18",border:"1px solid #111e2c",borderRadius:"12px",padding:"14px"}}>
      <div style={{color:"#2a4a6a",fontSize:"0.58rem",letterSpacing:"0.1em",textTransform:"uppercase",fontWeight:700,marginBottom:"8px"}}>📊 Методология</div>
      <div style={{color:"#1e3a55",fontSize:"0.66rem",lineHeight:1.75}}>{children}</div>
    </div>
  );
}

// ═══════════════════════════════════════════
//  FEMALE CALC (Бял кон)
// ═══════════════════════════════════════════
function FemaleCalc(){
  const [minAge,setMinAge]=useState(25);
  const [maxAge,setMaxAge]=useState(35);
  const [minHt,setMinHt]=useState(178);
  const [minInc,setMinInc]=useState(2000);
  const [exMar,setExMar]=useState(true);
  const [exOb,setExOb]=useState(false);
  const [locId,setLocId]=useState("all");
  const [eduId,setEduId]=useState("all");

  const R=useMemo(()=>calcMen({minAge,maxAge,minHt,minInc,exMar,exOb,locId,eduId}),[minAge,maxAge,minHt,minInc,exMar,exOb,locId,eduId]);
  const {pH,pI,pO,pM,pE,mr,ob,total}=R;
  const r=rateF(total);
  const ps=fmt(total);
  const oneIn=total>0.0001?Math.round(1/total).toLocaleString("bg"):null;
  const factors=[
    ...(eduId!=="all"?[{l:"Висше (~35% от мъжете)",p:pE*100}]:[]),
    {l:`Ръст ≥ ${minHt} см`,p:pH*100},
    {l:`Доход ≥ ${minInc.toLocaleString("bg")} лв.`,p:pI*100},
    ...(exMar?[{l:`Несемеен (${(100-mr*100).toFixed(0)}% са свободни)`,p:pM*100}]:[]),
    ...(exOb?[{l:`ИТМ < 30 (${(100-ob*100).toFixed(0)}% не са обезни)`,p:pO*100}]:[]),
  ];

  const col="#ff6b9d";
  return(
    <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:"20px",alignItems:"start"}}>
      <div>
        <Sec>
          <SecTitle>🎂 Възраст на мъжа</SecTitle>
          <RangeSlider lo={minAge} hi={maxAge} setLo={setMinAge} setHi={setMaxAge} min={18} max={65} fmt={v=>`${v} г.`} accent={col} accent2="#4ecdc4"/>
          <div style={{marginTop:"10px",display:"flex",flexDirection:"column"}}>
            <Checkbox label="Изключи женените 💍" sub="Само несемейни, разведени и вдовци" on={exMar} set={setExMar} accent={col}/>
            <Checkbox label="Изключи с ИТМ ≥ 30 🍩" sub="~20% от мъжете в България са обезни (Eurostat 2022)" on={exOb} set={setExOb} accent={col}/>
          </div>
        </Sec>
        <Sec>
          <SecTitle>📏 Ръст на мъжа</SecTitle>
          <SliderRow label="Минимален ръст" value={minHt} display={`${minHt} см`} min={160} max={205} onChange={setMinHt} accent="#ffd93d"
            hint={`Средният мъж е 174.2 см. При ${minHt} см — само ${(pH*100).toFixed(0)}% са по-високи.${minHt>=183?" Да, разбираме. Ама...":""}`}/>
        </Sec>
        <Sec>
          <SecTitle>💸 Доход (нетен месечен, лв.)</SecTitle>
          <SliderRow label="Минимален доход" value={minInc} display={`${minInc.toLocaleString("bg")} лв.`} min={700} max={8000} step={100} onChange={setMinInc} accent="#ffd93d"
            hint={`Медианата е ~1 350 лв. нето. Само ~${(pI*100).toFixed(0)}% печелят толкова или повече.${minInc>=4000?" 💀 Сериозно?":""}`}/>
        </Sec>
        <Sec>
          <SecTitle>📍 Местоположение</SecTitle>
          <Chips opts={LOCS} val={locId} set={setLocId}/>
        </Sec>
        <Sec>
          <SecTitle>🎓 Образование</SecTitle>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px"}}>
            {[{id:"all",label:"Всяко"},{id:"uni",label:"Висше"}].map(o=>(
              <button key={o.id} onClick={()=>setEduId(o.id)} style={{padding:"7px 10px",borderRadius:"8px",border:`1px solid ${eduId===o.id?col:"#1e3044"}`,background:eduId===o.id?`${col}18`:"#162030",color:eduId===o.id?col:"#4a6a88",cursor:"pointer",fontSize:"0.78rem",fontWeight:600,fontFamily:sans,transition:"all 0.15s"}}>
                {o.label}
              </button>
            ))}
          </div>
        </Sec>
      </div>
      <div style={{position:"sticky",top:"16px"}}>
        <ResultCard pct={ps} oneIn={oneIn&&`${oneIn} мъже`} rating={r} scoreKey="cats" emojis={["🐱","🐱","🐱","🐱","🐱"]}/>
        <BreakdownCard factors={factors} pct={ps} ratingColor={r.color}/>
        <MethCard>
          <strong style={{color:"#2a5070"}}>Ръст:</strong> нормално μ=174.2 см (NCD-RisC 2019, Milhaud 2024).<br/>
          <strong style={{color:"#2a5070"}}>Доход:</strong> логнормален, медиана ~1 430 лв. нето (НСИ Q3/Q4 2024) (НСИ 2024).<br/>
          <strong style={{color:"#2a5070"}}>Затлъстяване:</strong> ~20% (Eurostat EU-SILC 2022).<br/>
          <strong style={{color:"#2a5070"}}>Семейно положение:</strong> НСИ Преброяване 2021.
        </MethCard>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
//  MALE CALC (Барби)
// ═══════════════════════════════════════════
function MaleCalc(){
  const [minAge,setMinAge]=useState(23);
  const [maxAge,setMaxAge]=useState(32);
  const [ht,setHt]=useState(163);
  const [inc,setInc]=useState(1200);
  const [bust,setBust]=useState(90);
  const [waist,setWaist]=useState(72);
  const [exMar,setExMar]=useState(true);
  const [exKids,setExKids]=useState(false);
  const [exSport,setExSport]=useState(false);
  const [exOb,setExOb]=useState(false);
  const [exEdu,setExEdu]=useState(false);

  const R=useMemo(()=>calcWomen({minAge,maxAge,ht,inc,bust,waist,exMar,exKids,exSport,exOb,exEdu}),[minAge,maxAge,ht,inc,bust,waist,exMar,exKids,exSport,exOb,exEdu]);
  const {pH,pI,pB,pW,pM,pK,pS,pO,pE,mr,kr,total}=R;
  const r=rateM(total);
  const ps=fmt(total);
  const oneIn=total>0.0001?Math.round(1/total).toLocaleString("bg"):null;
  const ratio=(waist/bust).toFixed(2);
  const ratioLabel=ratio<=0.70?"🔥 hourglass":ratio<=0.76?"добро съотношение":"широка талия";
  const factors=[
    {l:`Ръст ≥ ${ht} см`,p:pH*100},
    {l:`Доход ≥ ${inc.toLocaleString("bg")} лв.`,p:pI*100},
    {l:`Гърди ≥ ${bust} см`,p:pB*100},
    {l:`Талия ≤ ${waist} см`,p:pW*100},
    ...(exMar?[{l:`Несемейна (${(100-mr*100).toFixed(0)}% свободни)`,p:pM*100}]:[]),
    ...(exKids?[{l:`Без деца (${(100-kr*100).toFixed(0)}% в тази възраст)`,p:pK*100}]:[]),
    ...(exSport?[{l:"Спортува редовно (~12%)",p:12}]:[]),
    ...(exOb?[{l:"ИТМ < 25 (~62%)",p:62}]:[]),
    ...(exEdu?[{l:"Висше (~40%)",p:40}]:[]),
  ];

  const col="#00c8ff";
  return(
    <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:"20px",alignItems:"start"}}>
      <div>
        <Sec>
          <SecTitle>🎂 Възраст на жената</SecTitle>
          <RangeSlider lo={minAge} hi={maxAge} setLo={setMinAge} setHi={setMaxAge} min={18} max={60} fmt={v=>`${v} г.`} accent={col} accent2="#7fff6e"/>
          <div style={{marginTop:"10px",display:"flex",flexDirection:"column"}}>
            <Checkbox label="Несемейна 💍" sub="Само неомъжени, разведени, вдовици" on={exMar} set={setExMar} accent={col}/>
            <Checkbox label="Без деца 🚫👶" sub={`~${(kr*100).toFixed(0)}% от жените в тази възраст имат деца (НСИ 2021)`} on={exKids} set={setExKids} accent={col}/>
          </div>
        </Sec>
        <Sec>
          <SecTitle>📏 Ръст (не е джудже)</SecTitle>
          <SliderRow label="Минимален ръст" value={ht} display={`${ht} см`} min={150} max={185} onChange={setHt} accent="#ffd93d"
            hint={`Средната жена е ~164 см. При ${ht} см — само ${(pH*100).toFixed(0)}% са по-високи.${ht>=172?" Да, разбираме. Ама...":""}`}/>
        </Sec>
        <Sec>
          <SecTitle>💸 Финансова независимост (нетен, лв.)</SecTitle>
          <SliderRow label="Минимален доход" value={inc} display={`${inc.toLocaleString("bg")} лв.`} min={700} max={6000} step={100} onChange={setInc} accent="#ffd93d"
            hint={`Медианата за жените ~1 120 лв. нето. Само ~${(pI*100).toFixed(0)}% печелят толкова или повече.${inc>=3000?" 💀 Сериозно?":""}`}/>
        </Sec>
        <Sec>
          <SecTitle>📐 Тяло — гърди и талия</SecTitle>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"16px",marginBottom:"8px"}}>
            <div>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}>
                <span style={{color:"#7a9ab8",fontSize:"0.77rem"}}>Мин. гърди</span>
                <span style={{color:"#e8f4ff",fontFamily:mono,fontSize:"0.88rem",fontWeight:600}}>{bust} см</span>
              </div>
              <Slider value={bust} onChange={setBust} min={75} max={115} accent={col}/>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:"4px"}}>
                <span style={{color:"#4a6a88",fontSize:"0.63rem"}}>75</span>
                <span style={{color:"#4a6a88",fontSize:"0.63rem"}}>115</span>
              </div>
            </div>
            <div>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}>
                <span style={{color:"#7a9ab8",fontSize:"0.77rem"}}>Макс. талия</span>
                <span style={{color:"#e8f4ff",fontFamily:mono,fontSize:"0.88rem",fontWeight:600}}>{waist} см</span>
              </div>
              <Slider value={waist} onChange={setWaist} min={58} max={100} accent="#7fff6e"/>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:"4px"}}>
                <span style={{color:"#4a6a88",fontSize:"0.63rem"}}>58</span>
                <span style={{color:"#4a6a88",fontSize:"0.63rem"}}>100</span>
              </div>
            </div>
          </div>
          <div style={{color:"#4a6a88",fontSize:"0.68rem",lineHeight:1.5}}>
            Гърди ≥ {bust} см → {(pB*100).toFixed(0)}% от жените. Талия ≤ {waist} см → {(pW*100).toFixed(0)}% от жените.{" "}
            <span style={{color:col}}>Ratio {ratio}</span> — {ratioLabel}
          </div>
        </Sec>
        <Sec>
          <SecTitle>✅ Допълнителни критерии</SecTitle>
          <Checkbox label="Спортува редовно 💪" sub="~12% от жените · Eurostat EHIS 2019 (най-нисък в ЕС)" on={exSport} set={setExSport} accent={col}/>
          <Checkbox label="Тонусирана (ИТМ < 25) 🏋️" sub="~62% от жените са с нормален ИТМ под 25 (Eurostat 2022)" on={exOb} set={setExOb} accent={col}/>
          <Checkbox label="Висше образование 🎓" sub="~40% от жените — по-висок дял от мъжете (НСИ 2021)" on={exEdu} set={setExEdu} accent={col}/>
        </Sec>
      </div>
      <div style={{position:"sticky",top:"16px"}}>
        <ResultCard pct={ps} oneIn={oneIn&&`${oneIn} жени`} rating={r} scoreKey="sc" emojis={["😤","😤","😤","😤","😤"]}/>
        <BreakdownCard factors={factors} pct={ps} ratingColor={r.color}/>
        <MethCard>
          <strong style={{color:"#2a5070"}}>Ръст:</strong> нормално μ=164 см, σ=6.5 см (NCD-RisC).<br/>
          <strong style={{color:"#2a5070"}}>Доход:</strong> логнормален, медиана ~1 230 лв. нето (2024).<br/>
          <strong style={{color:"#2a5070"}}>Гърди/талия:</strong> SIZE ME EU survey (μ=90/80 см).<br/>
          <strong style={{color:"#2a5070"}}>Без деца:</strong> кохортни данни НСИ fertility 2021.
        </MethCard>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
//  MAIN APP WITH TABS
// ═══════════════════════════════════════════
export default function App(){
  const [tab,setTab]=useState("female");
  return(
    <>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;700&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        body{background:#0f1923;}
        input[type=range]{-webkit-appearance:none;appearance:none;background:transparent;}
        @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        @media(max-width:640px){.maingrid{grid-template-columns:1fr!important}.sticky{position:static!important}}
      `}</style>
      <div style={{minHeight:"100vh",background:"#0f1923",color:"#e8f4ff",fontFamily:sans,fontSize:"14px"}}>
        {/* HEADER */}
        <div style={{background:"linear-gradient(180deg,#0a1520,#0f1923)",borderBottom:"1px solid #1e3044",padding:"14px 18px"}}>
          <div style={{maxWidth:"900px",margin:"0 auto"}}>
            <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"14px",flexWrap:"wrap"}}>
              <span style={{fontSize:"22px",animation:"bob 3s ease-in-out infinite"}}>
                {tab==="female"?"🐴":"👑"}
              </span>
              <div>
                <h1 style={{
                  fontSize:"1.05rem",fontWeight:800,letterSpacing:"-0.02em",
                  background:tab==="female"?"linear-gradient(90deg,#ff6b9d,#ffd93d)":"linear-gradient(90deg,#00c8ff,#7fff6e)",
                  WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",
                }}>
                  {tab==="female"?"Бял кон не се намира™":"Барби не живее в България™"}
                </h1>
                <p style={{color:"#4a6a88",fontSize:"0.7rem",marginTop:"2px"}}>
                  {tab==="female"
                    ?"Научно изчисли шанса да намериш принца · НСИ 2024 · Eurostat 2022"
                    :"Изчисли шанса да намериш мечтаната жена · НСИ 2021/2023 · Eurostat 2022"}
                </p>
              </div>
              <span style={{marginLeft:"auto",fontSize:"0.6rem",background:tab==="female"?"#ff6b9d":"#00c8ff",color:tab==="female"?"#fff":"#000",padding:"2px 7px",borderRadius:"4px",fontWeight:800}}>BETA</span>
            </div>
            {/* TAB SWITCHER */}
            <div style={{display:"flex",gap:"8px"}}>
              {[
                {id:"female",emoji:"🐴",label:"Калкулатор за жени",sub:"Търсиш мъж"},
                {id:"male",  emoji:"👑",label:"Калкулатор за мъже",sub:"Търсиш жена"},
              ].map(t=>(
                <button key={t.id} onClick={()=>setTab(t.id)} style={{
                  flex:1,padding:"10px 14px",borderRadius:"10px",cursor:"pointer",
                  border:`1px solid ${tab===t.id?(t.id==="female"?"#ff6b9d":"#00c8ff"):"#1e3044"}`,
                  background:tab===t.id?(t.id==="female"?"rgba(255,107,157,0.1)":"rgba(0,200,255,0.08)"):"#162030",
                  textAlign:"left",transition:"all 0.2s",fontFamily:sans,
                }}>
                  <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
                    <span style={{fontSize:"18px"}}>{t.emoji}</span>
                    <div>
                      <div style={{color:tab===t.id?(t.id==="female"?"#ff6b9d":"#00c8ff"):"#7a9ab8",fontWeight:700,fontSize:"0.82rem"}}>{t.label}</div>
                      <div style={{color:"#3a5a78",fontSize:"0.68rem"}}>{t.sub}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
        {/* CONTENT */}
        <div className="maingrid" style={{maxWidth:"900px",margin:"0 auto",padding:"18px"}}>
          {tab==="female"?<FemaleCalc/>:<MaleCalc/>}
        </div>
      </div>
    </>
  );
}
