import React from "react";

import { Icon } from "@iconify/react";
import { motion, useReducedMotion } from "motion/react";

import assets from "./prism-illustrations";

const compositions = {
  accounting: {
    main: "abacus",
    left: "ledger",
    right: "magnifying-glass-tilted-left",
    labels: [
      "ANALISE",
      "PRECISAO"
    ]
  },

  support: {
    main: "handshake",
    left: "heart-hands",
    right: "envelope",
    labels: [
      "ESCUTA",
      "CONEXAO"
    ]
  },

  processes: {
    main: "clipboard",
    left: "file-folder",
    right: "gear",
    labels: [
      "QUALIDADE",
      "METODO"
    ]
  },

  finance: {
    main: "chart-increasing",
    left: "coin",
    right: "money-bag",
    labels: [
      "CONTROLE",
      "ESTRATEGIA"
    ]
  },

  systems: {
    main: "globe-with-meridians",
    left: "link",
    right: "key",
    labels: [
      "ACESSO",
      "CONEXAO"
    ]
  },

  technology: {
    main: "laptop",
    left: "shield",
    right: "satellite-antenna",
    labels: [
      "SEGURANCA",
      "INOVACAO"
    ]
  }
};

function Art({name, className}) {
  if (!assets[name]) return null;

  return (
    <Icon
      icon={assets[name]}
      className={className}
      aria-hidden="true"
    />
  );
}

export default function PrismIllustration({
  sector,
  Fallback
}) {
  const item = compositions[sector];
  const reduce = useReducedMotion();

  if (!item) {
    return <Fallback size={92} strokeWidth={1.1}/>;
  }

  const enter = reduce
    ? {}
    : {
        initial: {
          opacity:0,
          scale:0.65,
          y:18
        },
        animate: {
          opacity:1,
          scale:1,
          y:0
        }
      };

  return (
    <div className="qpx-art" aria-hidden="true">

      <div className="qpx-art-light"/>
      <div className="qpx-art-platform"/>

      <div className="qpx-art-ring qpx-art-ring-one"/>
      <div className="qpx-art-ring qpx-art-ring-two"/>

      <motion.div
        className="qpx-art-center"
        {...enter}
        transition={{
          type:"spring",
          stiffness:120,
          damping:18
        }}
      >
        <Art
          name={item.main}
          className="qpx-art-main-svg"
        />
      </motion.div>

      {["left","right"].map((side,i)=>(
        <motion.div
          key={side}
          className={
            "qpx-art-satellite qpx-art-"+side
          }
          {...enter}
          transition={{
            delay:reduce ? 0 : 0.2+i*0.13,
            type:"spring",
            stiffness:145,
            damping:18
          }}
        >
          <div className="qpx-art-satellite-inner">
            <Art
              name={item[side]}
              className="qpx-art-mini-svg"
            />
            <span>{item.labels[i]}</span>
          </div>
        </motion.div>
      ))}

      {[0,1,2,3,4,5].map(i=>(
        <span
          key={i}
          className="qpx-art-spark"
          style={{"--spark":i}}
        />
      ))}

      <div className="qpx-art-reflection"/>

    </div>
  );
}