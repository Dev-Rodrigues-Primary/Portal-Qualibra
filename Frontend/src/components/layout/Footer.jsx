import React from "react";
import {useLocation} from "react-router-dom";

import {
  getDepartment
} from "./departmentIdentity";

import "./prism-chrome.css";

export function Footer() {

  const {pathname} = useLocation();
  const area = getDepartment(pathname);

  // A jornada PRISM possui rodape proprio.

  if (!area) return null;

  const finance = area.key === "finance";

  return (
    <footer
      className={
        "qpc-footer no-print " +
        (finance ? "qpc-finance-footer" : "")
      }
      style={{
        "--qpc-color":area.color,
        "--qpc-strong":area.strong
      }}
    >

      <div className="qpc-footer-inner">

        <div className="qpc-footer-brand">

          <img
            src="/logo.png"
            alt=""
          />

          <span>
            Grupo Qualibra Contabilidade
          </span>

          {!finance && (
            <small>
              © {new Date().getFullYear()}
            </small>
          )}

        </div>

        <p className="qpc-footer-description">
          {area.footer}
        </p>

        <div className="qpc-footer-area">
          <span aria-hidden="true"/>
          {area.name}
        </div>

      </div>

    </footer>
  );
}

export default Footer;