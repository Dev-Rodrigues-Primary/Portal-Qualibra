import React from "react";

import {
  Link,
  useLocation
} from "react-router-dom";

import {
  motion,
  useReducedMotion
} from "motion/react";

import {
  ArrowLeft,
  ChevronRight,
  LayoutGrid
} from "lucide-react";

import {
  getDepartment
} from "./departmentIdentity";

import "./prism-chrome.css";

export function Navbar() {

  const {pathname} = useLocation();
  const reduce = useReducedMotion();
  const area = getDepartment(pathname);

  // PRISM e QualiFynance possuem cabecalhos
  // proprios. Nao duplicar suas interfaces.

  if (!area || area.key === "finance") {
    return null;
  }

  const Icon = area.Icon;

  const insideAccountingTool =
    area.key === "accounting" &&
    pathname !== "/dashboard";

  return (
    <header
      className="qpc-header no-print"
      data-department={area.key}
      style={{
        "--qpc-color":area.color,
        "--qpc-strong":area.strong
      }}
    >

      <motion.div
        className="qpc-header-line"
        key={area.key}
        initial={reduce ? false : {scaleX:0}}
        animate={{scaleX:1}}
        transition={{
          duration:reduce ? 0 : .65,
          ease:[.22,1,.36,1]
        }}
      />

      <div className="qpc-header-inner">

        <div className="qpc-brand">

          <Link
            to="/"
            className="qpc-logo"
            aria-label="Voltar ao Portal Qualibra"
          >
            <img
              src="/logo.png"
              alt="Grupo Qualibra"
            />
          </Link>

          <span
            className="qpc-brand-divider"
            aria-hidden="true"
          />

          <motion.div
            key={area.key}
            className="qpc-identity"
            initial={
              reduce
                ? false
                : {opacity:0,x:-7}
            }
            animate={{opacity:1,x:0}}
            transition={{duration:.3}}
          >

            <span className="qpc-identity-icon">
              <Icon
                size={21}
                strokeWidth={1.7}
              />
            </span>

            <div>
              <strong>{area.name}</strong>
              <small>{area.subtitle}</small>
            </div>

          </motion.div>

        </div>

        {area.links.length > 0 && (
          <nav
            className="qpc-local-nav"
            aria-label="Navegação de Processos"
          >
            {area.links.map(([label,path])=>(
              <Link
                key={path}
                to={path}
                aria-current={
                  pathname===path
                    ? "page"
                    : undefined
                }
              >
                {label}
              </Link>
            ))}
          </nav>
        )}

        <div className="qpc-actions">

          {insideAccountingTool && (
            <Link
              to="/dashboard"
              className="qpc-tool-return"
            >
              <LayoutGrid size={16}/>
              <span>Ferramentas</span>
            </Link>
          )}

          <Link
            to="/"
            className="qpc-back"
            aria-label="Retornar à página inicial"
          >
            <ArrowLeft size={16}/>
            <span>Voltar ao Portal</span>
          </Link>

        </div>

      </div>
    </header>
  );
}

export default Navbar;