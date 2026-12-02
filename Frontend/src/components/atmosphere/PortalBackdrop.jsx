
import React,{memo} from "react";
import {useLocation} from "react-router-dom";
import "./atmosphere.css";

export function getAtmosphere(pathname,search=""){

  const route=pathname.toLowerCase()
    .replace(/\/+$/,"") || "/";

  const params=new URLSearchParams(search);

  if(route==="/") return "prism";

  const section=route.split("/")[1];

  if(
    ["qualifynance","qualifinance","financeiro","finance"].includes(section)
  ){
    return "finance";
  }

  if(
    ["estamos-aqui","acolhimento","ouvidoria"].includes(section)
  ){
    return "human";
  }

  if(
    ["ti","ideias","tecnologia","development"].includes(section)
  ){
    return "technology";
  }

  if(
    ["sistemas","access","workspace"].includes(section)
  ){
    return "systems";
  }

  if(
    [
      "processos",
      "checklists",
      "documentos",
      "geradores",
      "conhecimento",
      "obrigacoes"
    ].includes(section)
  ){
    return "operations";
  }

  if(
    ["contabil","contabilidade","controladoria","gestao"].includes(section)
  ){
    return "accounting";
  }

  if(section==="em-construcao"){

    const module=(
      params.get("modulo") || ""
    ).toLowerCase();

    if(/contab|controladoria|gestao/.test(module)){
      return "accounting";
    }

    if(/dp|rh|tecnologia|infraestrutura/.test(module)){
      return "technology";
    }

    return "neutral";
  }

  if(
    [
      "dashboard",
      "ferramentas",
      "comparadores",
      "simuladores",
      "diagnosticos",
      "fiscal",
      "tributario"
    ].includes(section)
  ){
    return "fiscal";
  }

  return "neutral";
}

export const PortalBackdrop=memo(
  function PortalBackdrop(){

    const {pathname,search}=useLocation();

    return (
      <div
        className="pq-atmosphere"
        data-pq-theme={getAtmosphere(pathname,search)}
        aria-hidden="true"
      />
    );
  }
);

export default PortalBackdrop;
