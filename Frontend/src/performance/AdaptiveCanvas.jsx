
import React,{
  forwardRef,useEffect,useRef
} from "react";

import {
  Canvas,
  useFrame,
  useThree
} from "@react-three/fiber";

function QualityController({minimum,maximum,mode}) {

  const gl = useThree(state => state.gl);
  const get = useThree(state => state.get);
  const setDpr = useThree(state => state.setDpr);
  const setFrameloop = useThree(state => state.setFrameloop);

  const sample = useRef({
    frames:0,
    seconds:0,
    slowWindows:0,
    fastWindows:0
  });

  useEffect(() => {

    if (mode !== "always") return;

    let visible = true;

    function synchronize() {

      const active =
        visible &&
        document.visibilityState === "visible";

      const next = active ? "always" : "never";

      if (get().frameloop !== next) {

        sample.current = {
          frames:0,
          seconds:0,
          slowWindows:0,
          fastWindows:0
        };

        setFrameloop(next);
      }
    }

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(entries => {

            visible = entries.some(
              entry => entry.isIntersecting
            );

            synchronize();

          }, {threshold:0})

        : null;

    observer?.observe(gl.domElement);

    document.addEventListener(
      "visibilitychange",
      synchronize
    );

    synchronize();

    return () => {

      observer?.disconnect();

      document.removeEventListener(
        "visibilitychange",
        synchronize
      );
    };

  }, [gl,get,mode,setFrameloop]);

  useFrame((state,delta) => {

    if (mode !== "always") return;
    if (document.hidden) return;

    if (!Number.isFinite(delta) || delta <= 0) {
      return;
    }

    const current = sample.current;

    if (delta > .25) {

      current.frames = 0;
      current.seconds = 0;

      return;
    }

    current.frames++;
    current.seconds += delta;

    if (current.seconds < 2.5) return;

    const averageMs =
      current.seconds/current.frames*1000;

    const ratio = state.viewport.dpr;

    current.frames = 0;
    current.seconds = 0;

    // Reduzir qualidade somente apos lentidao sustentada.

    if (averageMs > 21) {

      current.slowWindows++;
      current.fastWindows = 0;

      if (current.slowWindows >= 2) {

        const next = Math.max(
          minimum,
          Math.round((ratio-.15)*100)/100
        );

        if (next < ratio-.01) {

          setDpr(next);
        }

        current.slowWindows = 0;
      }

      return;
    }

    // Recuperar qualidade lentamente para evitar oscilacoes.

    if (averageMs < 17.8) {

      current.fastWindows++;
      current.slowWindows = 0;

      if (current.fastWindows >= 4) {

        const next = Math.min(
          maximum,
          Math.round((ratio+.10)*100)/100
        );

        if (next > ratio+.01) {

          setDpr(next);
        }

        current.fastWindows = 0;
      }

      return;
    }

    current.fastWindows = 0;
    current.slowWindows = 0;

  }, -100);

  return null;
}

export const AdaptiveCanvas = forwardRef(
  function AdaptiveCanvas({
    children,
    dpr = [1,2],
    frameloop = "always",
    ...props
  }, ref) {

    const ratio = typeof window !== "undefined"
      ? window.devicePixelRatio || 1
      : 1;

    const originalMaximum = Array.isArray(dpr)
      ? Number(dpr[1])
      : Number(dpr);

    const originalMinimum = Array.isArray(dpr)
      ? Number(dpr[0])
      : Math.min(1,originalMaximum);

    const maximum = Math.max(
      .5,
      Math.min(
        Number.isFinite(originalMaximum)
          ? originalMaximum
          : 1.5,
        ratio,
        1.5
      )
    );

    const minimum = Math.min(
      maximum,
      Math.max(
        .5,
        Math.min(
          Number.isFinite(originalMinimum)
            ? originalMinimum
            : 1,
          1
        )
      )
    );

    return (
      <Canvas
        {...props}
        ref={ref}
        dpr={[minimum,maximum]}
        frameloop={frameloop}
      >
        <QualityController
          minimum={minimum}
          maximum={maximum}
          mode={frameloop}
        />

        {children}

      </Canvas>
    );
  }
);

export default AdaptiveCanvas;
