import { useState, useMemo } from "react";

function erf(x){const s=x>=0?1:-1;x=Math.abs(x);const a1=0.254829592,a2=-0.284496736,a3=1.421413741,a4=-1.453152027,a5=1.061405429,p=0.3275911;const t=1/(1+p*x);return s*(1-(((((a5*t+a4)*t)+a3)*t+a2)*t+a1)*t*Math.exp(-x*x));}
const nCDF=x=>0.5*(1+erf(x/Math.SQRT2));
const nSF=z=>1-nCDF(z);
function lnSF(x,mu,sg){if(x<=0)return 1;return nSF((Math.log(x)-mu)/sg);}
function pp(v,mn,mx){return((v-mn)/(mx-mn))*100;}
function fmt(p){return p<0.001?(p*100).toFixed(3):p<0.01?(p*100).toFixed(2):(p*100).toFixed(1);}
function incToPos(v,minV,maxV,brk,bp){if(v<=brk)return((v-minV)/(brk-minV))*bp;return bp+((v-brk)/(maxV-brk))*(1-bp);}
function posToInc(p,minV,maxV,brk,bp,sLo,sHi){if(p<=bp){const r=minV+(p/bp)*(brk-minV);return Math.round(r/sLo)*sLo;}return Math.min(Math.round((brk+((p-bp)/(1-bp))*(maxV-brk))/sHi)*sHi,maxV);}

const F_HT_MEAN=164.0, F_HT_SD=6.5;
const F_INC_MU=7.115, F_INC_SD=0.72;

const W_COHORTS=[
  {lo:18,hi:24,w:0.130,mr:0.06,kr:0.10},{lo:25,hi:29,w:0.120,mr:0.33,kr:0.37},
  {lo:30,hi:34,w:0.125,mr:0.59,kr:0.60},{lo:35,hi:39,w:0.125,mr:0.68,kr:0.72},
  {lo:40,hi:44,w:0.125,mr:0.70,kr:0.76},{lo:45,hi:49,w:0.120,mr:0.66,kr:0.78},
  {lo:50,hi:54,w:0.100,mr:0.65,kr:0.80},{lo:55,hi:60,w:0.075,mr:0.66,kr:0.82},
];

function calcWomen({minAge,maxAge,ht,inc,bust,waist,exMar,exKids,exSport,exOb,exEdu,kNoNails,kLowInsta,kNoSolar,kCooks,kReads}){
  let tW=0,wM=0,wK=0;
  for(const c of W_COHORTS){const lo=Math.max(c.lo,minAge),hi=Math.min(c.hi,maxAge);if(lo>hi)continue;const f=(hi-lo+1)/(c.hi-c.lo+1),w=c.w*f;tW+=w;wM+=w*c.mr;wK+=w*c.kr;}
  const mr=tW>0?wM/tW:0.55;
  const kr=tW>0?wK/tW:0.60;
  const pH=nSF((ht-F_HT_MEAN)/F_HT_SD);
  const pI=lnSF(inc,F_INC_MU,F_INC_SD);
  const pB=nSF((bust-90)/9);
  const pW=nCDF((waist-80)/12);
  const pM=exMar?1-mr:1;
  const pK=exKids?1-kr:1;
  const pS=exSport?0.12:1;
  const pO=exOb?0.62:1;
  const pE=exEdu?0.40:1;
  const pNails=kNoNails?0.60:1;
  const pInsta=kLowInsta?0.55:1;
  const pSolar=kNoSolar?0.80:1;
  const pCook=kCooks?0.70:1;
  const pRead=kReads?0.45:1;
  return{pH,pI,pB,pW,pM,pK,pS,pO,pE,pNails,pInsta,pSolar,pCook,pRead,mr,kr,total:pH*pI*pB*pW*pM*pK*pS*pO*pE*pNails*pInsta*pSolar*pCook*pRead};
}

function rate(p){
  if(p>=0.25)return{sc:0,label:"Земна мечта 🌟",sub:"Такива жени се срещат нормално.",color:"#5a9e6f"};
  if(p>=0.12)return{sc:1,label:"Реалист 👍",sub:"Критериите са разумни. Действай.",color:"#7da058"};
  if(p>=0.05)return{sc:2,label:"Малко взискателен 🤔",sub:"Съществуват, но са заети.",color:"#c49a3c"};
  if(p>=0.02)return{sc:3,label:"Взискателен 😬",sub:"Имат опашка. Ти в нея ли си?",color:"#c87a4a"};
  if(p>=0.005)return{sc:4,label:"Мечтател 🌙",sub:"Свали летвата с 10%.",color:"#b5636c"};
  return{sc:5,label:"Барби търсач 👑💔",sub:"Барби не живее в България.",color:"#8a6b8a"};
}

const P={bg:"#f5f3ef",card:"#ffffff",brd:"#e3dfda",mut:"#918b85",lbl:"#6b665f",
  pk:"#5a8a7a",yl:"#b08840",tl:"#88b0a0",wh:"#1c1917",
  mono:"'IBM Plex Mono','Courier New',monospace",sans:"'IBM Plex Sans','Helvetica Neue',sans-serif"};

const thumb={border:"2px solid #fff",boxShadow:"0 1px 4px rgba(0,0,0,0.15)"};

function SecTitle({children}){
  return <div style={{fontSize:"0.6rem",letterSpacing:"0.14em",textTransform:"uppercase",color:P.mut,fontWeight:700,paddingBottom:"8px",borderBottom:`1px solid ${P.brd}`,marginBottom:"14px"}}>{children}</div>;
}
function Sec({children}){return <div style={{marginBottom:"22px"}}>{children}</div>;}

function RangeSlider({lo,hi,setLo,setHi,min,max,fmtFn}){
  const pct=v=>((v-min)/(max-min))*100;
  const loP=pct(lo),hiP=pct(hi);
  return(
    <div style={{marginBottom:"0.5rem"}}>
      <div style={{position:"relative",height:"36px",marginBottom:"4px"}}>
        {[{val:lo,p:loP,col:P.pk},{val:hi,p:hiP,col:P.tl}].map(({val,p,col},i)=>(
          <div key={i} style={{position:"absolute",left:`clamp(0px,calc(${p}% - 22px),calc(100% - 44px))`,top:0,background:col,color:"#fff",borderRadius:"7px",padding:"2px 9px",fontSize:"0.75rem",fontWeight:700,fontFamily:P.mono,whiteSpace:"nowrap",userSelect:"none",boxShadow:"0 1px 4px rgba(0,0,0,0.12)"}}>
            {fmtFn(val)}
            <div style={{position:"absolute",bottom:"-5px",left:"50%",transform:"translateX(-50%)",width:0,height:0,borderLeft:"5px solid transparent",borderRight:"5px solid transparent",borderTop:`5px solid ${col}`}}/>
          </div>
        ))}
      </div>
      <div style={{position:"relative",height:"20px"}}>
        <div style={{position:"absolute",top:"50%",transform:"translateY(-50%)",left:0,right:0,height:"4px",background:P.brd,borderRadius:"2px",pointerEvents:"none"}}>
          <div style={{position:"absolute",left:`${loP}%`,width:`${hiP-loP}%`,height:"100%",background:`linear-gradient(90deg,${P.pk},${P.tl})`,borderRadius:"2px"}}/>
        </div>
        <input type="range" min={min} max={max} value={lo} onChange={e=>{const v=+e.target.value;if(v<hi)setLo(v);}} style={{position:"absolute",width:"100%",height:"100%",opacity:0,cursor:"pointer",zIndex:lo>max-3?5:3}}/>
        <input type="range" min={min} max={max} value={hi} onChange={e=>{const v=+e.target.value;if(v>lo)setHi(v);}} style={{position:"absolute",width:"100%",height:"100%",opacity:0,cursor:"pointer",zIndex:4}}/>
        {[{p:loP,col:P.pk},{p:hiP,col:P.tl}].map(({p,col},i)=>(
          <div key={i} style={{position:"absolute",top:"50%",transform:"translate(-50%,-50%)",left:`${p}%`,width:"17px",height:"17px",borderRadius:"50%",background:col,...thumb,pointerEvents:"none",zIndex:2}}/>
        ))}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:"4px"}}>
        <span style={{color:P.mut,fontSize:"0.63rem"}}>{fmtFn(min)}</span>
        <span style={{color:P.mut,fontSize:"0.63rem"}}>{fmtFn(max)}</span>
      </div>
    </div>
  );
}

function Slider({value,onChange,min,max,step=1,accent}){
  const p=pp(value,min,max);
  return(
    <div style={{position:"relative",height:"20px"}}>
      <div style={{position:"absolute",top:"50%",transform:"translateY(-50%)",left:0,right:0,height:"4px",background:P.brd,borderRadius:"2px",pointerEvents:"none"}}>
        <div style={{width:`${p}%`,height:"100%",background:accent,borderRadius:"2px"}}/>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(+e.target.value)} style={{position:"absolute",width:"100%",height:"100%",opacity:0,cursor:"pointer",zIndex:2}}/>
      <div style={{position:"absolute",top:"50%",transform:"translate(-50%,-50%)",left:`${p}%`,width:"17px",height:"17px",borderRadius:"50%",background:accent,...thumb,pointerEvents:"none"}}/>
    </div>
  );
}

function Checkbox({label,sub,on,set}){
  return(
    <div onClick={()=>set(!on)} style={{display:"flex",alignItems:"flex-start",gap:"10px",padding:"6px 0",cursor:"pointer",userSelect:"none"}}>
      <div style={{width:"18px",height:"18px",borderRadius:"4px",flexShrink:0,marginTop:"1px",border:`2px solid ${on?P.pk:P.brd}`,background:on?P.pk:"transparent",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.15s"}}>
        {on&&<svg width="10" height="8" viewBox="0 0 10 8"><path d="M1 4L3.5 6.5L9 1" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>}
      </div>
      <div>
        <div style={{color:on?P.wh:P.mut,fontSize:"0.83rem",fontWeight:500,lineHeight:1.3}}>{label}</div>
        {sub&&<div style={{color:P.mut,fontSize:"0.7rem",marginTop:"2px"}}>{sub}</div>}
      </div>
    </div>
  );
}

function FactorBar({label,pct:p}){
  return(
    <div style={{marginBottom:"12px"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
        <span style={{color:P.lbl,fontSize:"0.74rem"}}>{label}</span>
        <span style={{color:P.wh,fontFamily:P.mono,fontSize:"0.74rem",fontWeight:600}}>{p<0.1?p.toFixed(2):p.toFixed(1)}%</span>
      </div>
      <div style={{height:"3px",background:P.brd,borderRadius:"2px",overflow:"hidden"}}>
        <div style={{width:`${Math.min(p,100)}%`,height:"100%",background:P.pk,borderRadius:"2px",transition:"width 0.4s"}}/>
      </div>
    </div>
  );
}

function Collapsible({title,open,toggle,children}){
  return(
    <div>
      <div onClick={toggle} style={{cursor:"pointer",userSelect:"none",display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:"0.6rem",letterSpacing:"0.14em",textTransform:"uppercase",color:P.mut,fontWeight:700,paddingBottom:"8px",borderBottom:`1px solid ${P.brd}`,marginBottom:open?"14px":"0"}}>
        <span>{title}</span>
        <span style={{fontSize:"0.65rem",transition:"transform 0.2s",transform:open?"rotate(90deg)":"rotate(0deg)"}}>▶</span>
      </div>
      {open&&<div style={{paddingTop:"4px"}}>{children}</div>}
    </div>
  );
}

export default function App(){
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
  const [kNoNails,setKNoNails]=useState(false);
  const [kLowInsta,setKLowInsta]=useState(false);
  const [kNoSolar,setKNoSolar]=useState(false);
  const [kCooks,setKCooks]=useState(false);
  const [kReads,setKReads]=useState(false);
  const [showKifla,setShowKifla]=useState(false);
  const [showMethod,setShowMethod]=useState(false);

  const R=useMemo(()=>calcWomen({minAge,maxAge,ht,inc,bust,waist,exMar,exKids,exSport,exOb,exEdu,kNoNails,kLowInsta,kNoSolar,kCooks,kReads}),[minAge,maxAge,ht,inc,bust,waist,exMar,exKids,exSport,exOb,exEdu,kNoNails,kLowInsta,kNoSolar,kCooks,kReads]);
  const {pH,pI,pB,pW,pM,pK,pS,pO,pE,pNails,pInsta,pSolar,pCook,pRead,mr,kr,total}=R;
  const incPct=incToPos(inc,700,10000,2000,0.6)*100;
  const r=rate(total);
  const ps=fmt(total);
  const oneIn=total>0.0001?Math.round(1/total).toLocaleString("bg"):null;
  const ratio=(waist/bust).toFixed(2);
  const ratioLabel=ratio<=0.70?"hourglass":ratio<=0.76?"добро съотношение":"широка талия";

  const factors=[
    {l:`Ръст ≥ ${ht} см`,p:pH*100},
    {l:`Доход ≥ ${inc.toLocaleString("bg")} лв.`,p:pI*100},
    {l:`Гърди ≥ ${bust} см`,p:pB*100},
    {l:`Талия ≤ ${waist} см`,p:pW*100},
    ...(exMar?[{l:`Несемейна (${(100-mr*100).toFixed(0)}% свободни)`,p:pM*100}]:[]),
    ...(exKids?[{l:`Без деца (${(100-kr*100).toFixed(0)}%)`,p:pK*100}]:[]),
    ...(exSport?[{l:"Спортува (~12%)",p:12}]:[]),
    ...(exOb?[{l:"ИТМ < 25 (~62%)",p:62}]:[]),
    ...(exEdu?[{l:"Да има виш'у (~40%)",p:40}]:[]),
    ...(kNoNails?[{l:"Без гел нокти (~60%)",p:pNails*100}]:[]),
    ...(kLowInsta?[{l:"< 500 followers (~55%)",p:pInsta*100}]:[]),
    ...(kNoSolar?[{l:"Без солариум (~80%)",p:pSolar*100}]:[]),
    ...(kCooks?[{l:"Готви понякога (~70%)",p:pCook*100}]:[]),
    ...(kReads?[{l:"Чете книги (~45%)",p:pRead*100}]:[]),
  ];

  return(
    <>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;700&display=swap" rel="stylesheet"/>
      <style>{`*{box-sizing:border-box;margin:0;padding:0;}body{background:${P.bg};}input[type=range]{-webkit-appearance:none;appearance:none;background:transparent;}@media(max-width:640px){.grid{grid-template-columns:1fr!important}.sticky{position:static!important}}`}</style>
      <div style={{minHeight:"100vh",background:P.bg,color:P.wh,fontFamily:P.sans,fontSize:"14px"}}>
        <div style={{background:P.card,borderBottom:`1px solid ${P.brd}`,padding:"14px 18px"}}>
          <div style={{maxWidth:"900px",margin:"0 auto",display:"flex",alignItems:"center",gap:"10px",flexWrap:"wrap"}}>
            <span style={{fontSize:"20px"}}>👑</span>
            <div>
              <h1 style={{fontSize:"1rem",fontWeight:800,letterSpacing:"-0.02em",color:P.wh}}>Ще намериш ли своята жена мечта в България?</h1>
              <p style={{color:P.mut,fontSize:"0.68rem",marginTop:"1px"}}>НСИ 2024 · Eurostat 2022 · SIZE ME EU</p>
            </div>
            <span style={{marginLeft:"auto",fontSize:"0.55rem",background:P.pk,color:"#fff",padding:"2px 7px",borderRadius:"4px",fontWeight:700}}>BETA</span>
          </div>
        </div>

        <div className="grid" style={{maxWidth:"900px",margin:"0 auto",padding:"18px",display:"grid",gridTemplateColumns:"1fr 300px",gap:"20px",alignItems:"start"}}>
          <div>
            <Sec>
              <SecTitle>Възраст</SecTitle>
              <RangeSlider lo={minAge} hi={maxAge} setLo={setMinAge} setHi={setMaxAge} min={18} max={60} fmtFn={v=>`${v} г.`}/>
              <div style={{marginTop:"10px"}}>
                <Checkbox label="Несемейна 💍" sub="Неомъжени, разведени, вдовици" on={exMar} set={setExMar}/>
                <Checkbox label="Без деца 🚫👶" sub={`~${(kr*100).toFixed(0)}% имат деца в тази възраст`} on={exKids} set={setExKids}/>
              </div>
            </Sec>

            <Sec>
              <SecTitle>Ръст</SecTitle>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:"6px"}}>
                <span style={{color:P.lbl,fontSize:"0.77rem"}}>Минимален ръст</span>
                <span style={{color:P.wh,fontFamily:P.mono,fontSize:"0.88rem",fontWeight:600}}>{ht} см</span>
              </div>
              <Slider value={ht} onChange={setHt} min={150} max={185} accent={P.pk}/>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:"4px",marginBottom:"6px"}}>
                <span style={{color:P.mut,fontSize:"0.63rem"}}>150</span>
                <span style={{color:P.mut,fontSize:"0.63rem"}}>185</span>
              </div>
              <div style={{color:P.mut,fontSize:"0.68rem",lineHeight:1.5}}>
                Средно 164 см. При {ht} см — {(pH*100).toFixed(0)}% са по-високи.
              </div>
            </Sec>

            <Sec>
              <SecTitle>Доход (нетен, лв.)</SecTitle>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:"6px"}}>
                <span style={{color:P.lbl,fontSize:"0.77rem"}}>Минимален доход</span>
                <span style={{color:P.wh,fontFamily:P.mono,fontSize:"0.88rem",fontWeight:600}}>{inc.toLocaleString("bg")} лв.</span>
              </div>
              <div style={{position:"relative",height:"20px"}}>
                <div style={{position:"absolute",top:"50%",transform:"translateY(-50%)",left:0,right:0,height:"4px",background:P.brd,borderRadius:"2px",pointerEvents:"none"}}>
                  <div style={{width:`${incPct}%`,height:"100%",background:P.pk,borderRadius:"2px"}}/>
                </div>
                <input type="range" min={0} max={1000} value={Math.round(incPct*10)} onChange={e=>setInc(posToInc(+e.target.value/1000,700,10000,2000,0.6,50,100))} style={{position:"absolute",width:"100%",height:"100%",opacity:0,cursor:"pointer",zIndex:2}}/>
                <div style={{position:"absolute",top:"50%",transform:"translate(-50%,-50%)",left:`${incPct}%`,width:"17px",height:"17px",borderRadius:"50%",background:P.pk,...thumb,pointerEvents:"none"}}/>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:"4px",marginBottom:"6px"}}>
                <span style={{color:P.mut,fontSize:"0.63rem"}}>700</span>
                <span style={{color:P.mut,fontSize:"0.63rem"}}>10 000</span>
              </div>
              <div style={{color:P.mut,fontSize:"0.68rem",lineHeight:1.5}}>
                Медиана ~1 230 лв. нето. {(pI*100).toFixed(0)}% печелят толкова+.
              </div>
            </Sec>

            <Sec>
              <SecTitle>Тяло — гърди и талия</SecTitle>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"16px",marginBottom:"8px"}}>
                <div>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}>
                    <span style={{color:P.lbl,fontSize:"0.77rem"}}>Мин. гърди</span>
                    <span style={{color:P.wh,fontFamily:P.mono,fontSize:"0.88rem",fontWeight:600}}>{bust} см</span>
                  </div>
                  <Slider value={bust} onChange={setBust} min={75} max={115} accent={P.pk}/>
                  <div style={{display:"flex",justifyContent:"space-between",marginTop:"4px"}}>
                    <span style={{color:P.mut,fontSize:"0.63rem"}}>75</span>
                    <span style={{color:P.mut,fontSize:"0.63rem"}}>115</span>
                  </div>
                </div>
                <div>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}>
                    <span style={{color:P.lbl,fontSize:"0.77rem"}}>Макс. талия</span>
                    <span style={{color:P.wh,fontFamily:P.mono,fontSize:"0.88rem",fontWeight:600}}>{waist} см</span>
                  </div>
                  <Slider value={waist} onChange={setWaist} min={58} max={100} accent={P.tl}/>
                  <div style={{display:"flex",justifyContent:"space-between",marginTop:"4px"}}>
                    <span style={{color:P.mut,fontSize:"0.63rem"}}>58</span>
                    <span style={{color:P.mut,fontSize:"0.63rem"}}>100</span>
                  </div>
                </div>
              </div>
              <div style={{color:P.mut,fontSize:"0.68rem",lineHeight:1.5}}>
                Гърди ≥ {bust} → {(pB*100).toFixed(0)}%. Талия ≤ {waist} → {(pW*100).toFixed(0)}%.{" "}
                <span style={{color:P.pk}}>Ratio {ratio}</span> — {ratioLabel}
              </div>
            </Sec>

            <Sec>
              <SecTitle>Допълнителни критерии</SecTitle>
              <Checkbox label="Спортува редовно 💪" sub="~12% (Eurostat EHIS 2019)" on={exSport} set={setExSport}/>
              <Checkbox label="ИТМ < 25 🏋️" sub="~62% с нормален ИТМ (Eurostat 2022)" on={exOb} set={setExOb}/>
              <Checkbox label="Да има виш'у 🎓" sub="~40% от жените (НСИ 2021)" on={exEdu} set={setExEdu}/>
            </Sec>

            <Sec>
              <Collapsible title="💅 Кифломер" open={showKifla} toggle={()=>setShowKifla(!showKifla)}>
                <div style={{color:P.mut,fontSize:"0.68rem",marginBottom:"10px",lineHeight:1.5,padding:"6px 10px",background:`${P.brd}55`,borderRadius:"6px"}}>
                  Филтрирай кифлите. Данните са приблизителни.
                </div>
                <Checkbox label="Без гел нокти постоянно 💅" sub="~60% не носят перманентно" on={kNoNails} set={setKNoNails}/>
                <Checkbox label="Под 500 Instagram followers 📱" sub="~55% не са инфлуенсъри" on={kLowInsta} set={setKLowInsta}/>
                <Checkbox label="Без солариум ☀️" sub="~80% не ходят редовно" on={kNoSolar} set={setKNoSolar}/>
                <Checkbox label="Готви понякога 🍳" sub="~70% готвят вкъщи" on={kCooks} set={setKCooks}/>
                <Checkbox label="Чете книги (1/год) 📚" sub="~45% четат поне 1 годишно" on={kReads} set={setKReads}/>
              </Collapsible>
            </Sec>
          </div>

          <div className="sticky" style={{position:"sticky",top:"16px"}}>
            <div style={{background:P.card,border:`1px solid ${P.brd}`,borderRadius:"14px",padding:"22px 18px",marginBottom:"12px",textAlign:"center",boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}}>
              <div style={{color:P.mut,fontSize:"0.6rem",letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:"10px"}}>Шансът за мечтаната жена</div>
              <div style={{fontFamily:P.mono,fontWeight:800,letterSpacing:"-0.04em",lineHeight:1,color:r.color,fontSize:total>=0.1?"3.6rem":"3rem",marginBottom:"4px",transition:"color 0.3s"}}>
                {ps}%
              </div>
              <div style={{color:P.mut,fontSize:"0.73rem",marginBottom:"14px",minHeight:"18px"}}>
                {oneIn?`≈ 1 на ${oneIn} жени`:"практически нула"}
              </div>
              <div style={{display:"flex",justifyContent:"center",gap:"8px",margin:"10px 0",fontSize:"1.6rem"}}>
                {[1,2,3,4,5].map(i=>(
                  <span key={i} style={{opacity:i<=r.sc?1:0.15,transition:"opacity 0.3s"}}>😤</span>
                ))}
              </div>
              <div style={{fontWeight:700,fontSize:"0.88rem",color:r.color}}>{r.label}</div>
              <div style={{fontSize:"0.74rem",marginTop:"5px",lineHeight:1.5,color:P.mut,minHeight:"36px"}}>{r.sub}</div>
            </div>

            <div style={{background:P.card,border:`1px solid ${P.brd}`,borderRadius:"14px",padding:"18px",marginBottom:"12px",boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}}>
              <SecTitle>Разбивка</SecTitle>
              {factors.map(f=><FactorBar key={f.l} label={f.l} pct={f.p}/>)}
              <div style={{display:"flex",justifyContent:"space-between",paddingTop:"12px",borderTop:`1px solid ${P.brd}`}}>
                <span style={{color:P.mut,fontSize:"0.75rem"}}>Общо</span>
                <span style={{fontFamily:P.mono,fontSize:"0.88rem",fontWeight:700,color:r.color}}>{ps}%</span>
              </div>
            </div>

            <Collapsible title="📊 Методология" open={showMethod} toggle={()=>setShowMethod(!showMethod)}>
              <div style={{color:P.lbl,fontSize:"0.66rem",lineHeight:1.75,padding:"4px 0"}}>
                <strong style={{color:P.wh}}>Ръст:</strong> μ=164, σ=6.5 (NCD-RisC).<br/>
                <strong style={{color:P.wh}}>Доход:</strong> логнормален, медиана ~1 230 лв. (НСИ 2024).<br/>
                <strong style={{color:P.wh}}>Гърди/талия:</strong> SIZE ME EU (μ=90/80).<br/>
                <strong style={{color:P.wh}}>Деца:</strong> НСИ fertility 2021.<br/>
                <strong style={{color:P.wh}}>Спорт:</strong> 12%. <strong style={{color:P.wh}}>ИТМ&lt;25:</strong> 62%. <strong style={{color:P.wh}}>Да има виш'у:</strong> 40%.<br/>
                Независимо умножение.
              </div>
            </Collapsible>
          </div>
        </div>
      </div>
    </>
  );
}
