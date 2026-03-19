import { useState, useMemo } from "react";

function erf(x){const s=x>=0?1:-1;x=Math.abs(x);const a1=0.254829592,a2=-0.284496736,a3=1.421413741,a4=-1.453152027,a5=1.061405429,p=0.3275911;const t=1/(1+p*x);return s*(1-(((((a5*t+a4)*t)+a3)*t+a2)*t+a1)*t*Math.exp(-x*x));}
const nCDF=x=>0.5*(1+erf(x/Math.SQRT2));
const nSF=z=>1-nCDF(z);
function lnSF(x,mu,sg){if(x<=0)return 1;return nSF((Math.log(x)-mu)/sg);}
function pp(v,mn,mx){return((v-mn)/(mx-mn))*100;}
function fmt(p){return p<0.001?(p*100).toFixed(3):p<0.01?(p*100).toFixed(2):(p*100).toFixed(1);}
function incToPos(v,minV,maxV,brk,bp){if(v<=brk)return((v-minV)/(brk-minV))*bp;return bp+((v-brk)/(maxV-brk))*(1-bp);}
function posToInc(p,minV,maxV,brk,bp,sLo,sHi){if(p<=bp){const r=minV+(p/bp)*(brk-minV);return Math.round(r/sLo)*sLo;}return Math.min(Math.round((brk+((p-bp)/(1-bp))*(maxV-brk))/sHi)*sHi,maxV);}

const HT_MEAN=174.2, HT_SD=6.8;
const INC_MU=7.265, INC_SD=0.90;
const OB_BASE=0.20;

const M_COHORTS=[
  {lo:18,hi:24,w:0.135,mr:0.07},{lo:25,hi:29,w:0.115,mr:0.36},
  {lo:30,hi:34,w:0.120,mr:0.62},{lo:35,hi:39,w:0.125,mr:0.70},
  {lo:40,hi:44,w:0.125,mr:0.72},{lo:45,hi:49,w:0.120,mr:0.68},
  {lo:50,hi:54,w:0.100,mr:0.67},{lo:55,hi:60,w:0.085,mr:0.71},
  {lo:61,hi:65,w:0.055,mr:0.70},
];
const POP_SCOPES=[
  {id:"bg",label:"Средно за България",mult:1.00},
  {id:"bubble",label:"В моя балон (IT/голям град)",mult:1.80},
];
const EDUS={
  all:{i:1.00,o:1.00,w:1.00},
  uni:{i:1.52,o:0.74,w:0.35},
};

function calcMen({minAge,maxAge,minHt,minInc,exMar,exOb,scopeId,eduId,mNoCrim,mNoBmw,mNoChain,mNoNeck}){
  let tW=0,wM=0;
  for(const c of M_COHORTS){const lo=Math.max(c.lo,minAge),hi=Math.min(c.hi,maxAge);if(lo>hi)continue;const f=(hi-lo+1)/(c.hi-c.lo+1),w=c.w*f;tW+=w;wM+=w*c.mr;}
  const mr=tW>0?wM/tW:0.55;
  const scope=POP_SCOPES.find(s=>s.id===scopeId)||POP_SCOPES[0];
  const edu=EDUS[eduId];
  const adjMu=INC_MU+Math.log(scope.mult*edu.i);
  const ob=Math.min(OB_BASE*edu.o,0.45);
  const pH=nSF((minHt-HT_MEAN)/HT_SD);
  const pI=lnSF(minInc,adjMu,INC_SD);
  const pO=exOb?1-ob:1;
  const pM=exMar?1-mr:1;
  const pE=edu.w;
  const pCrim=mNoCrim?0.93:1;
  const pBmw=mNoBmw?0.75:1;
  const pChain=mNoChain?0.85:1;
  const pNeck=mNoNeck?0.80:1;
  return{pH,pI,pO,pM,pE,pCrim,pBmw,pChain,pNeck,mr,ob,total:pH*pI*pO*pM*pE*pCrim*pBmw*pChain*pNeck};
}

function rate(p){
  if(p>=0.30)return{cats:0,label:"Земна богиня 🌸",sub:"Тези мъже са навсякъде. Буквално.",color:"#5a9e6f"};
  if(p>=0.15)return{cats:1,label:"Реалистка 👍",sub:"Слагаш летвата разумно.",color:"#7da058"};
  if(p>=0.07)return{cats:2,label:"Малко взискателна 🤔",sub:"Съществуват, но не пият в таверната.",color:"#c49a3c"};
  if(p>=0.03)return{cats:3,label:"Взискателна 😬",sub:"Конят е намерен, принцът — не.",color:"#c87a4a"};
  if(p>=0.01)return{cats:4,label:"Мечтателка 🌙",sub:"Статистиката те моли да преосмислиш.",color:"#b5636c"};
  return{cats:5,label:"Котешка кралица 👑🐱",sub:"Котките са верни и не гледат мача.",color:"#8a6b8a"};
}

const P={bg:"#f5f3ef",card:"#ffffff",brd:"#e3dfda",mut:"#918b85",lbl:"#6b665f",
  pk:"#c2727e",yl:"#b08840",tl:"#d49a90",wh:"#1c1917",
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

function SliderRow({label,value,display,min,max,step=1,onChange,hint}){
  const p=pp(value,min,max);
  return(
    <div style={{marginBottom:"1.2rem"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:"6px"}}>
        <span style={{color:P.lbl,fontSize:"0.77rem"}}>{label}</span>
        <span style={{color:P.wh,fontFamily:P.mono,fontSize:"0.88rem",fontWeight:600}}>{display}</span>
      </div>
      <div style={{position:"relative",height:"20px"}}>
        <div style={{position:"absolute",top:"50%",transform:"translateY(-50%)",left:0,right:0,height:"4px",background:P.brd,borderRadius:"2px",pointerEvents:"none"}}>
          <div style={{width:`${p}%`,height:"100%",background:P.pk,borderRadius:"2px"}}/>
        </div>
        <input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(+e.target.value)} style={{position:"absolute",width:"100%",height:"100%",opacity:0,cursor:"pointer",zIndex:2}}/>
        <div style={{position:"absolute",top:"50%",transform:"translate(-50%,-50%)",left:`${p}%`,width:"17px",height:"17px",borderRadius:"50%",background:P.pk,...thumb,pointerEvents:"none"}}/>
      </div>
      {hint&&<div style={{color:P.mut,fontSize:"0.68rem",marginTop:"5px",lineHeight:1.5}}>{hint}</div>}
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

function Chips({opts,val,set,cols=2}){
  return(
    <div style={{display:"grid",gridTemplateColumns:`repeat(${cols},1fr)`,gap:"6px"}}>
      {opts.map(o=>(
        <button key={o.id} onClick={()=>set(o.id)} style={{padding:"7px 10px",borderRadius:"8px",border:`1px solid ${val===o.id?P.pk:P.brd}`,background:val===o.id?`${P.pk}12`:P.card,color:val===o.id?P.pk:P.lbl,cursor:"pointer",fontSize:"0.78rem",fontWeight:600,fontFamily:P.sans,textAlign:"left",transition:"all 0.15s",lineHeight:1.3}}>
          {o.label}
        </button>
      ))}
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
  const [minAge,setMinAge]=useState(25);
  const [maxAge,setMaxAge]=useState(35);
  const [minHt,setMinHt]=useState(178);
  const [minInc,setMinInc]=useState(2000);
  const [exMar,setExMar]=useState(true);
  const [exOb,setExOb]=useState(false);
  const [scopeId,setScopeId]=useState("bg");
  const [eduId,setEduId]=useState("all");
  const [mNoCrim,setMNoCrim]=useState(false);
  const [mNoBmw,setMNoBmw]=useState(false);
  const [mNoChain,setMNoChain]=useState(false);
  const [mNoNeck,setMNoNeck]=useState(false);
  const [showMutro,setShowMutro]=useState(false);
  const [showMethod,setShowMethod]=useState(false);

  const R=useMemo(()=>calcMen({minAge,maxAge,minHt,minInc,exMar,exOb,scopeId,eduId,mNoCrim,mNoBmw,mNoChain,mNoNeck}),[minAge,maxAge,minHt,minInc,exMar,exOb,scopeId,eduId,mNoCrim,mNoBmw,mNoChain,mNoNeck]);
  const {pH,pI,pO,pM,pE,pCrim,pBmw,pChain,pNeck,mr,ob,total}=R;
  const incPct=incToPos(minInc,700,40000,3000,0.6)*100;
  const r=rate(total);
  const ps=fmt(total);
  const oneIn=total>0.0001?Math.round(1/total).toLocaleString("bg"):null;

  const factors=[
    ...(eduId!=="all"?[{l:"Да има виш'у (~35%)",p:pE*100}]:[]),
    {l:`Ръст ≥ ${minHt} см`,p:pH*100},
    {l:`Доход ≥ ${minInc.toLocaleString("bg")} лв.`,p:pI*100},
    ...(exMar?[{l:`Несемеен (${(100-mr*100).toFixed(0)}% свободни)`,p:pM*100}]:[]),
    ...(exOb?[{l:`ИТМ < 30 (${(100-ob*100).toFixed(0)}%)`,p:pO*100}]:[]),
    ...(mNoCrim?[{l:"Няма досие (~93%)",p:pCrim*100}]:[]),
    ...(mNoBmw?[{l:"Без стара немска кола (~75%)",p:pBmw*100}]:[]),
    ...(mNoChain?[{l:"Без златен синджир (~85%)",p:pChain*100}]:[]),
    ...(mNoNeck?[{l:"Врат < 45 см (~80%)",p:pNeck*100}]:[]),
  ];

  return(
    <>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;700&display=swap" rel="stylesheet"/>
      <style>{`*{box-sizing:border-box;margin:0;padding:0;}body{background:${P.bg};}input[type=range]{-webkit-appearance:none;appearance:none;background:transparent;}@media(max-width:640px){.grid{grid-template-columns:1fr!important}.sticky{position:static!important}}`}</style>
      <div style={{minHeight:"100vh",background:P.bg,color:P.wh,fontFamily:P.sans,fontSize:"14px"}}>
        <div style={{background:P.card,borderBottom:`1px solid ${P.brd}`,padding:"14px 18px"}}>
          <div style={{maxWidth:"900px",margin:"0 auto",display:"flex",alignItems:"center",gap:"10px",flexWrap:"wrap"}}>
            <span style={{fontSize:"20px"}}>🐴</span>
            <div>
              <h1 style={{fontSize:"1rem",fontWeight:800,letterSpacing:"-0.02em",color:P.wh}}>Ще намеря ли принца или само белият му кон?</h1>
              <p style={{color:P.mut,fontSize:"0.68rem",marginTop:"1px"}}>НСИ 2024 · NCD-RisC · Eurostat 2022</p>
            </div>
            <span style={{marginLeft:"auto",fontSize:"0.55rem",background:P.pk,color:"#fff",padding:"2px 7px",borderRadius:"4px",fontWeight:700}}>BETA</span>
          </div>
        </div>

        <div className="grid" style={{maxWidth:"900px",margin:"0 auto",padding:"18px",display:"grid",gridTemplateColumns:"1fr 300px",gap:"20px",alignItems:"start"}}>
          <div>
            <Sec>
              <SecTitle>Възраст</SecTitle>
              <RangeSlider lo={minAge} hi={maxAge} setLo={setMinAge} setHi={setMaxAge} min={18} max={65} fmtFn={v=>`${v} г.`}/>
              <div style={{marginTop:"10px"}}>
                <Checkbox label="Изключи женените 💍" sub="Несемейни, разведени, вдовци" on={exMar} set={setExMar}/>
                <Checkbox label="Изключи затлъстелите" sub="~20% от мъжете (Eurostat 2022)" on={exOb} set={setExOb}/>
              </div>
            </Sec>
            <Sec>
              <SecTitle>Ръст</SecTitle>
              <SliderRow label="Минимален ръст" value={minHt} display={`${minHt} см`} min={160} max={205} onChange={setMinHt}
                hint={`Средно 174.2 см. При ${minHt} см — ${(pH*100).toFixed(0)}% са по-високи.`}/>
            </Sec>
            <Sec>
              <SecTitle>Доход (нетен месечен)</SecTitle>
              <div style={{marginBottom:"1.2rem"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:"6px"}}>
                  <span style={{color:P.lbl,fontSize:"0.77rem"}}>Минимален доход</span>
                  <span style={{color:P.wh,fontFamily:P.mono,fontSize:"0.88rem",fontWeight:600}}>{minInc.toLocaleString("bg")} лв.</span>
                </div>
                <div style={{position:"relative",height:"20px"}}>
                  <div style={{position:"absolute",top:"50%",transform:"translateY(-50%)",left:0,right:0,height:"4px",background:P.brd,borderRadius:"2px",pointerEvents:"none"}}>
                    <div style={{width:`${incPct}%`,height:"100%",background:P.pk,borderRadius:"2px"}}/>
                  </div>
                  <input type="range" min={0} max={1000} value={Math.round(incPct*10)} onChange={e=>setMinInc(posToInc(+e.target.value/1000,700,40000,3000,0.6,50,500))} style={{position:"absolute",width:"100%",height:"100%",opacity:0,cursor:"pointer",zIndex:2}}/>
                  <div style={{position:"absolute",top:"50%",transform:"translate(-50%,-50%)",left:`${incPct}%`,width:"17px",height:"17px",borderRadius:"50%",background:P.pk,...thumb,pointerEvents:"none"}}/>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",marginTop:"4px"}}>
                  <span style={{color:P.mut,fontSize:"0.63rem"}}>700</span>
                  <span style={{color:P.mut,fontSize:"0.63rem"}}>40 000</span>
                </div>
                <div style={{color:P.mut,fontSize:"0.68rem",marginTop:"5px",lineHeight:1.5}}>
                  Медиана ~1 430 лв. нето. {(pI*100).toFixed(0)}% печелят толкова+.
                </div>
              </div>
            </Sec>
            <Sec>
              <SecTitle>Популация</SecTitle>
              <Chips opts={POP_SCOPES} val={scopeId} set={setScopeId}/>
            </Sec>
            <Sec>
              <SecTitle>Образование</SecTitle>
              <Chips opts={[{id:"all",label:"Всяко"},{id:"uni",label:"Да има виш'у"}]} val={eduId} set={setEduId}/>
            </Sec>

            <Sec>
              <Collapsible title="🔬 Мутромер" open={showMutro} toggle={()=>setShowMutro(!showMutro)}>
                <div style={{color:P.mut,fontSize:"0.68rem",marginBottom:"10px",lineHeight:1.5,padding:"6px 10px",background:`${P.brd}55`,borderRadius:"6px"}}>
                  Филтрирай батките. Данните са приблизителни.
                </div>
                <Checkbox label="Няма криминално досие 👮" sub="~93% нямат (МВР)" on={mNoCrim} set={setMNoCrim}/>
                <Checkbox label="Без дърто BMW 🚗" sub="~75% не карат BMW/Мерцедес от 2008" on={mNoBmw} set={setMNoBmw}/>
                <Checkbox label="Без златен ланец ⛓️" sub="~85% предпочитат без" on={mNoChain} set={setMNoChain}/>
                <Checkbox label="Врат под 45 см 🐂" sub="~80% нямат врат на батка" on={mNoNeck} set={setMNoNeck}/>
              </Collapsible>
            </Sec>
          </div>

          <div className="sticky" style={{position:"sticky",top:"16px"}}>
            <div style={{background:P.card,border:`1px solid ${P.brd}`,borderRadius:"14px",padding:"22px 18px",marginBottom:"12px",textAlign:"center",boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}}>
              <div style={{color:P.mut,fontSize:"0.6rem",letterSpacing:"0.14em",textTransform:"uppercase",marginBottom:"10px"}}>Шансът за принца</div>
              <div style={{fontFamily:P.mono,fontWeight:800,letterSpacing:"-0.04em",lineHeight:1,color:r.color,fontSize:total>=0.1?"3.6rem":"3rem",marginBottom:"4px",transition:"color 0.3s"}}>
                {ps}%
              </div>
              <div style={{color:P.mut,fontSize:"0.73rem",marginBottom:"14px",minHeight:"18px"}}>
                {oneIn?`≈ 1 на ${oneIn} мъже`:"практически нула"}
              </div>
              <div style={{display:"flex",justifyContent:"center",gap:"8px",margin:"10px 0",fontSize:"1.6rem"}}>
                {[1,2,3,4,5].map(i=>(
                  <span key={i} style={{opacity:i<=r.cats?1:0.15,transition:"opacity 0.3s"}}>🐱</span>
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
                <strong style={{color:P.wh}}>Ръст:</strong> μ=174.2, σ=6.8 (NCD-RisC 2019).<br/>
                <strong style={{color:P.wh}}>Доход:</strong> логнормален, медиана ~1 430 лв. (НСИ Q4 2024).<br/>
                <strong style={{color:P.wh}}>Затлъстяване:</strong> ~20% (Eurostat 2022).<br/>
                <strong style={{color:P.wh}}>Семейно:</strong> НСИ Преброяване 2021.<br/>
                Независимо умножение.
              </div>
            </Collapsible>
          </div>
        </div>
      </div>
    </>
  );
}
