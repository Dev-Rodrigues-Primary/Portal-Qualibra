import {useEffect} from "react";
import {useNavigate} from "react-router-dom";
import {usePortal} from "../../context/PortalContext";

export function EstamosAquiDrawer() {

  const navigate=useNavigate();

  const {
    isEstamosAquiOpen,
    setIsEstamosAquiOpen
  }=usePortal();

  useEffect(()=>{

    if(!isEstamosAquiOpen) return;

    setIsEstamosAquiOpen(false);

    navigate("/estamos-aqui");

  },[
    isEstamosAquiOpen,
    setIsEstamosAquiOpen,
    navigate
  ]);

  return null;
}

export default EstamosAquiDrawer;