import React, { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";

const vertex = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = `
precision mediump float;

varying vec2 vUv;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec3 uTone;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  vec2 p = uv - 0.5;

  p.x *= uResolution.x / max(uResolution.y, 1.0);

  vec2 mouse = uMouse - 0.5;
  mouse.x *= uResolution.x / max(uResolution.y, 1.0);

  float t = uTime * 0.15;

  float wave =
    sin(p.x * 4.2 + t + sin(p.y * 3.0 - t)) * 0.09;

  float ribbon = exp(
    -abs(p.y + wave + 0.13) * 12.0
  );

  float ribbon2 = exp(
    -abs(
      p.y - sin(p.x * 3.0 - t) * 0.12 - 0.18
    ) * 15.0
  );

  float glow = exp(
    -length(p - mouse * 0.65) * 3.4
  );

  float center = exp(-length(p) * 3.2);

  vec2 grid = uv * vec2(
    uResolution.x / 28.0,
    uResolution.y / 28.0
  );

  float dots =
    1.0 - smoothstep(
      0.025,
      0.11,
      length(fract(grid) - 0.5)
    );

  float grain = hash(gl_FragCoord.xy);

  vec3 base = vec3(0.975,0.983,0.997);

  vec3 color = mix(
    base,
    uTone,
    ribbon * 0.055 +
    ribbon2 * 0.045 +
    glow * 0.075 +
    center * 0.025
  );

  color -= dots * 0.035;
  color += (grain - 0.5) * 0.012;

  gl_FragColor = vec4(color,1.0);
}
`;

function toRGB(hex) {
  const value = parseInt(
    hex.replace("#",""),
    16
  );

  return [
    ((value >> 16) & 255) / 255,
    ((value >> 8) & 255) / 255,
    (value & 255) / 255
  ];
}

export default function PrismAtmosphere({tone}) {
  const host = useRef(null);
  const target = useRef(toRGB(tone));

  useEffect(() => {
    target.current = toRGB(tone);
  },[tone]);

  useEffect(() => {
    const el = host.current;

    const reduced = matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (!el || reduced.matches) return;

    let renderer;
    let gl;
    let geometry;
    let program;
    let frame = null;
    let observer;
    let lost = false;

    const pointer = [0.5,0.5];
    const smooth = [0.5,0.5];
    const color = [...target.current];

    function move(e) {
      pointer[0] = e.clientX / window.innerWidth;
      pointer[1] = 1 - e.clientY / window.innerHeight;
    }

    function resize() {
      if (!renderer) return;

      renderer.setSize(
        Math.max(el.clientWidth,1),
        Math.max(el.clientHeight,1)
      );

      program.uniforms.uResolution.value = [
        gl.drawingBufferWidth,
        gl.drawingBufferHeight
      ];
    }

    function stop() {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    }

    function draw(time) {
      frame = null;

      if (
        document.hidden ||
        reduced.matches ||
        lost
      ) return;

      for (let i=0;i<2;i++) {
        smooth[i] += (pointer[i]-smooth[i]) * 0.045;
      }

      for (let i=0;i<3;i++) {
        color[i] += (
          target.current[i]-color[i]
        ) * 0.045;
      }

      program.uniforms.uTime.value = time * 0.001;
      program.uniforms.uMouse.value = smooth;
      program.uniforms.uTone.value = color;

      renderer.render({scene:mesh});

      frame = requestAnimationFrame(draw);
    }

    function synchronize() {
      stop();

      if (
        !document.hidden &&
        !reduced.matches &&
        !lost
      ) {
        frame = requestAnimationFrame(draw);
      }

      if (gl) {
        gl.canvas.style.opacity =
          reduced.matches ? "0" : "1";
      }
    }

    function contextLost(event) {
      event.preventDefault();
      lost = true;
      stop();
      if (gl) gl.canvas.style.opacity = "0";
    }

    let mesh;

    try {
      renderer = new Renderer({
        dpr:Math.min(window.devicePixelRatio || 1,1.25),
        alpha:false,
        antialias:false,
        depth:false
      });

      gl = renderer.gl;

      el.appendChild(gl.canvas);

      geometry = new Triangle(gl);

      program = new Program(gl,{
        vertex,
        fragment,
        uniforms:{
          uTime:{value:0},
          uResolution:{value:[1,1]},
          uMouse:{value:smooth},
          uTone:{value:color}
        },
        depthTest:false,
        depthWrite:false
      });

      mesh = new Mesh(gl,{
        geometry,
        program
      });

      resize();

      observer = new ResizeObserver(resize);
      observer.observe(el);

      window.addEventListener("pointermove",move,{
        passive:true
      });

      document.addEventListener(
        "visibilitychange",
        synchronize
      );

      reduced.addEventListener(
        "change",
        synchronize
      );

      gl.canvas.addEventListener(
        "webglcontextlost",
        contextLost
      );

      synchronize();

    } catch(error) {
      console.warn(
        "[Prism] WebGL unavailable. CSS fallback enabled."
      );

      if (gl?.canvas) {
        gl.canvas.style.opacity = "0";
      }
    }

    return () => {
      stop();
      observer?.disconnect();

      window.removeEventListener("pointermove",move);

      document.removeEventListener(
        "visibilitychange",
        synchronize
      );

      reduced.removeEventListener(
        "change",
        synchronize
      );

      if (gl?.canvas) {
        gl.canvas.removeEventListener(
          "webglcontextlost",
          contextLost
        );
      }

      try {
        geometry?.remove();
        program?.remove();
      } catch {}

      gl?.canvas?.remove();
    };
  },[]);

  return (
    <div
      ref={host}
      className="qpx-atmosphere"
      aria-hidden="true"
    />
  );
}