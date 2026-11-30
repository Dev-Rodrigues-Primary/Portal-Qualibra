/*
  UI bridge.
  Financial calculations and original handlers remain intact.
*/

const channel = "qualibra-finance-v2";
const root = document.documentElement;
const shell = document.getElementById("shell");
const dialog = document.getElementById("dialog");

const allowed = new Set([
  "overview",
  "ledger",
  "billing",
  "agenda",
  "clients",
  "price",
  "settings"
]);

let connected = false;
let previousPage = null;
let previousState = "";
let queued = false;

const reduced = matchMedia(
  "(prefers-reduced-motion: reduce)"
);

try {
  root.dataset.theme =
    localStorage.getItem("qualibra-portal-finance-theme")
      === "dark" ? "dark" : "light";
} catch {
  root.dataset.theme = "light";
}

function emit(type,details={}) {
  if(window.parent===window) return;

  window.parent.postMessage(
    {channel,type,...details},
    window.location.origin
  );
}

function sync() {
  queued = false;

  const selected = shell.querySelector(
    '.nav [data-act="nav"].selected'
  );

  const page = selected?.dataset.id || "overview";
  const ready = Boolean(selected);
  const theme = root.dataset.theme==="dark" ? "dark" : "light";

  const label = document.getElementById("theme-label");
  const expected = theme==="dark" ? "Tema claro" : "Tema escuro";

  if(label && label.textContent!==expected) {
    label.textContent=expected;
  }

  const meta = document.querySelector(
    'meta[name="theme-color"]'
  );

  if(meta) {
    meta.content=theme==="dark" ? "#0c1525" : "#f3f6fb";
  }

  if(ready && page!==previousPage) {
    const main=shell.querySelector("main");

    if(main && !reduced.matches) {
      main.animate(
        [
          {opacity:.45,transform:"translateY(7px)"},
          {opacity:1,transform:"translateY(0)"}
        ],
        {
          duration:270,
          easing:"cubic-bezier(.16,1,.3,1)"
        }
      );
    }

    if(previousPage!==null) {
      window.scrollTo({top:0,behavior:"instant"});
    }

    previousPage=page;
  }

  const state={
    ready,
    page,
    theme,
    mode:shell.querySelector(".mode")?.textContent || "",
    dialog:dialog.open
  };

  const serialized=JSON.stringify(state);

  if(connected && serialized!==previousState) {
    previousState=serialized;
    emit("state",state);
  }
}

function schedule() {
  if(queued) return;
  queued=true;
  queueMicrotask(sync);
}

new MutationObserver(schedule).observe(shell,{
  childList:true,
  subtree:true
});

new MutationObserver(schedule).observe(dialog,{
  attributes:true,
  attributeFilter:["open"]
});

new MutationObserver(()=>{
  try {
    localStorage.setItem(
      "qualibra-portal-finance-theme",
      root.dataset.theme
    );
  } catch {}

  schedule();
}).observe(root,{
  attributes:true,
  attributeFilter:["data-theme"]
});

window.addEventListener("message",event=>{
  if(
    event.origin!==window.location.origin ||
    event.source!==window.parent ||
    event.data?.channel!==channel
  ) return;

  const {type,value}=event.data;

  if(type==="connect") {
    connected=true;
    previousState="";
    root.dataset.portalEmbedded="true";
    sync();
    return;
  }

  if(!connected) return;

  if(dialog.open) {
    emit("blocked");
    return;
  }

  if(type==="navigate" && allowed.has(value)) {
    shell.querySelector(
      `.nav [data-act="nav"][data-id="${value}"]`
    )?.click();
  }

  if(type==="theme") {
    shell.querySelector(
      '[data-act="theme"]'
    )?.click();
  }

  schedule();
});

document.addEventListener("keydown",event=>{
  if(
    connected &&
    !dialog.open &&
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase()==="k"
  ) {
    event.preventDefault();
    emit("command");
  }
});

document.addEventListener("pointermove",event=>{
  const hero=event.target.closest?.(".hero");

  if(!hero || reduced.matches) return;

  const rect=hero.getBoundingClientRect();

  hero.style.setProperty(
    "--hero-x",
    ((event.clientX-rect.left)/rect.width*100)+"%"
  );

  hero.style.setProperty(
    "--hero-y",
    ((event.clientY-rect.top)/rect.height*100)+"%"
  );
},{passive:true});

/* Lightweight reactive ambient particles. */

const canvas=document.createElement("canvas");
canvas.id="qfp-ambient-canvas";
canvas.setAttribute("aria-hidden","true");

document.body.prepend(canvas);

const ctx=canvas.getContext("2d");

if(ctx) {
  let width=0;
  let height=0;
  let points=[];
  let animation=null;
  let last=0;

  const mouse={x:-1000,y:-1000};

  function resize() {
    width=window.innerWidth;
    height=window.innerHeight;

    const dpr=Math.min(
      window.devicePixelRatio || 1,
      1.4
    );

    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);

    ctx.setTransform(dpr,0,0,dpr,0,0);

    const count=Math.min(
      42,
      Math.max(15,Math.floor(width*height/27000))
    );

    points=Array.from({length:count},()=>({
      x:Math.random()*width,
      y:Math.random()*height,
      vx:(Math.random()-.5)*.4,
      vy:(Math.random()-.5)*.4,
      r:1+Math.random()*1.5
    }));
  }

  function draw(time) {
    animation=null;

    if(document.hidden || reduced.matches) return;

    const delta=last
      ? Math.min((time-last)/16.67,2)
      : 1;

    last=time;

    ctx.clearRect(0,0,width,height);

    const dark=root.dataset.theme==="dark";

    for(const p of points) {
      const dx=p.x-mouse.x;
      const dy=p.y-mouse.y;
      const distance=Math.hypot(dx,dy);

      if(distance>0 && distance<115) {
        const force=(1-distance/115)*.13;

        p.vx+=dx/distance*force;
        p.vy+=dy/distance*force;
      }

      p.vx*=.992;
      p.vy*=.992;

      p.vx+=(Math.random()-.5)*.018;
      p.vy+=(Math.random()-.5)*.018;

      p.vx=Math.max(-1.25,Math.min(1.25,p.vx));
      p.vy=Math.max(-1.25,Math.min(1.25,p.vy));

      p.x+=p.vx*delta;
      p.y+=p.vy*delta;

      if(p.x<-5) p.x=width+5;
      if(p.x>width+5) p.x=-5;
      if(p.y<-5) p.y=height+5;
      if(p.y>height+5) p.y=-5;

      ctx.globalAlpha=dark ? .23 : .18;
      ctx.fillStyle=dark ? "#8dbdff" : "#2563eb";

      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fill();
    }

    for(let i=0;i<points.length;i++) {
      for(let j=i+1;j<points.length;j++) {
        const a=points[i];
        const b=points[j];

        const distance=Math.hypot(
          a.x-b.x,
          a.y-b.y
        );

        if(distance<90) {
          ctx.globalAlpha=(1-distance/90)*.09;
          ctx.strokeStyle=dark ? "#8dbdff" : "#2563eb";
          ctx.lineWidth=.7;

          ctx.beginPath();
          ctx.moveTo(a.x,a.y);
          ctx.lineTo(b.x,b.y);
          ctx.stroke();
        }
      }
    }

    ctx.globalAlpha=1;
    animation=requestAnimationFrame(draw);
  }

  function synchronize() {
    if(animation!==null) {
      cancelAnimationFrame(animation);
      animation=null;
    }

    last=0;

    if(document.hidden || reduced.matches) {
      ctx.clearRect(0,0,width,height);
      return;
    }

    animation=requestAnimationFrame(draw);
  }

  window.addEventListener("resize",resize);

  window.addEventListener("pointermove",event=>{
    mouse.x=event.clientX;
    mouse.y=event.clientY;
  },{passive:true});

  document.documentElement.addEventListener(
    "pointerleave",()=>{
      mouse.x=-1000;
      mouse.y=-1000;
    }
  );

  document.addEventListener(
    "visibilitychange",
    synchronize
  );

  reduced.addEventListener("change",synchronize);

  resize();
  synchronize();
}

schedule();