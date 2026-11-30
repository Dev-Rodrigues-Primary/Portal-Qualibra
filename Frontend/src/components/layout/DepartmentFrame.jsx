import React from "react";
import {useLocation} from "react-router-dom";
import {getDepartment} from "./departmentIdentity";

import "./department-system.css";
import "./prism-chrome.css";

export function DepartmentFrame({children}) {

  const {pathname} = useLocation();
  const area = getDepartment(pathname);

  if (!area || area.key === "finance") {
    return children;
  }

  return (
    <section
      className="qde-frame"
      data-area={area.key}
      style={{
        "--qde-accent":area.color,
        "--qde-strong":area.strong
      }}
    >
      <div className="qde-content">
        {children}
      </div>
    </section>
  );
}