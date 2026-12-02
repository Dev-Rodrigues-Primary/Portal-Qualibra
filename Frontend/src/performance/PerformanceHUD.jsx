
import React,{useEffect,useState,useRef} from "react";

export default function PerformanceHUD() {

  const [running,setRunning] = useState(true);
  const [closed,setClosed] = useState(false);
  const [session,setSession] = useState(0);

  const [metrics,setMetrics] = useState({
    fps:null,
    average:null,
    p95:null,
    longTasks:0,
    elapsed:0
  });

  useEffect(() => {

    if (!running || closed) return;

    let frame = 0;
    let previous = 0;
    let started = 0;
    let lastUpdate = 0;
    let durations = [];
    let longTasks = 0;

    let observer;

    try {

      if (
        PerformanceObserver.supportedEntryTypes
          ?.includes("longtask")
      ) {

        observer = new PerformanceObserver(list => {
          if (!document.hidden) {
            longTasks += list.getEntries().length;
          }
        });

        observer.observe({
          entryTypes:["longtask"]
        });
      }

    } catch {}

    function tick(now) {

      if (document.hidden) {

        previous = 0;
        frame = requestAnimationFrame(tick);

        return;
      }

      if (!started) {

        started = now;
        lastUpdate = now;
      }

      if (previous) {

        const duration = now-previous;

        if (duration > 0) {

          durations.push(duration);

          if (durations.length > 10000) {
            durations.shift();
          }
        }
      }

      previous = now;

      const elapsed = now-started;

      if (now-lastUpdate >= 1000 || elapsed >= 15000) {

        lastUpdate = now;

        const values = [...durations]
          .sort((a,b) => a-b);

        const average = values.length

          ? values.reduce((a,b)=>a+b,0)/values.length

          : 0;

        const p95 = values.length
          ? values[
              Math.min(
                values.length-1,
                Math.ceil(values.length*.95)-1
              )
            ]
          : 0;

        setMetrics({

          fps:average
            ? Math.round(1000/average*10)/10
            : null,

          average:average
            ? Math.round(average*10)/10
            : null,

          p95:p95
            ? Math.round(p95*10)/10
            : null,

          longTasks,
          elapsed:Math.min(15,Math.floor(elapsed/1000))
        });
      }

      if (elapsed >= 15000) {

        observer?.disconnect();
        setRunning(false);

        return;
      }

      frame = requestAnimationFrame(tick);
    }

    // Uma medicao interrompida por troca de aba
    // deve ser reiniciada.

    function visibility() {

      if (document.hidden) {

        cancelAnimationFrame(frame);
        observer?.disconnect();

        setRunning(false);
      }
    }

    document.addEventListener(
      "visibilitychange",
      visibility
    );

    frame = requestAnimationFrame(tick);

    return () => {

      cancelAnimationFrame(frame);
      observer?.disconnect();

      document.removeEventListener(
        "visibilitychange",
        visibility
      );
    };

  },[running,session,closed]);

  if (closed) return null;

  const fmt = value => value ?? "--";

  return (
    <aside
      aria-label="Diagnostico de desempenho"
      className="no-print"
      style={{
        position:"fixed",
        right:16,
        bottom:16,
        zIndex:9999,
        width:245,
        maxWidth:"calc(100vw - 32px)",
        padding:15,
        borderRadius:14,
        border:"1px solid #dbe5e0",
        background:"#ffffff",
        color:"#20382c",
        boxShadow:"0 8px 32px #00000018",
        font:"12px/1.6 Consolas,monospace"
      }}
    >

      <div style={{
        display:"flex",
        justifyContent:"space-between",
        alignItems:"center",
        marginBottom:10
      }}>
        <strong>QUALIBRA / PERF</strong>

        <button
          aria-label="Fechar monitor"
          onClick={()=>setClosed(true)}
        >
          X
        </button>
      </div>

      <div style={{
        fontSize:32,
        fontWeight:750,
        color:"#087c57"
      }}>
        {fmt(metrics.fps)} FPS
      </div>

      <div>Frame medio: {fmt(metrics.average)} ms</div>
      <div>Frame P95: {fmt(metrics.p95)} ms</div>

      <div>
        Tarefas longas: {metrics.longTasks}
        {typeof PerformanceObserver === "undefined" ||
         !PerformanceObserver.supportedEntryTypes?.includes("longtask")
          ? " (sem suporte)"
          : ""}
      </div>

      <div style={{marginTop:8}}>
        {running
          ? "Medindo: "+metrics.elapsed+"/15 s"
          : "Medicao encerrada ou interrompida"}
      </div>

      <button
        onClick={()=>{

          setMetrics({
            fps:null,
            average:null,
            p95:null,
            longTasks:0,
            elapsed:0
          });

          setSession(value=>value+1);
          setRunning(true);
        }}
        style={{
          border:"1px solid #dbe5e0",
          borderRadius:7,
          padding:"6px 10px",
          marginTop:10
        }}
      >
        Reiniciar teste
      </button>

      <div style={{
        fontSize:10,
        color:"#64748b",
        marginTop:8
      }}>
        FPS observados pelo navegador.
        Nao representa medicao direta da GPU.
      </div>

    </aside>
  );
}
