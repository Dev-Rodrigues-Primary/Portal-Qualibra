import { UnifiedDepartmentFrame } from "./UnifiedDepartmentFrame";
import { TechnologyFrame } from "../common/ModuleAccessLanding";

import PQPortalBackdrop from "../atmosphere/PortalBackdrop";

// PQ_ATMOSPHERE_V1

import { DepartmentFrame } from './DepartmentFrame';
import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

import { TermoHomologacaoModal } from '../common/TermoHomologacaoModal';
import '../../portal-premium.css';

export function MainLayout() {
  const location = useLocation();
  const home = location.pathname === '/';

  /* PQ_UNIFIED_LAYOUT_V1 */

  const technology =
    location.pathname === "/ti" ||
    location.pathname === "/ideias";

  const special =
    home
      ? "prism"
      : location.pathname === "/qualifynance"
        ? "finance"
        : location.pathname === "/estamos-aqui"
          ? "confidential"
          : undefined;

  if (!special && !technology) {

    return (

      <UnifiedDepartmentFrame>

        <DepartmentFrame>
          <Outlet />
        </DepartmentFrame>

      </UnifiedDepartmentFrame>

    );
  }

  /* PQ_TECH_SHELL_V4 */
  if (
    location.pathname === "/ti" ||
    location.pathname === "/ideias"
  ) {
    return (
      <TechnologyFrame>
        <Outlet />
      </TechnologyFrame>
    );
  }

  return (
    <div
      className={
        `qp-shell relative min-h-screen flex flex-col antialiased ${
          home ? 'qp-home' : 'qp-workspace'
        }`
      }
     data-pq-shell="" data-pq-special={special}>
<PQPortalBackdrop/>

      {null}
      <></>
      {null}

      <div
        className="qp-shell-background"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        {!home && <Navbar />}

        <main
          className={
            home
              ? 'flex-grow w-full'
              : 'qp-page flex-grow max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 lg:py-8'
          }
        >
          <DepartmentFrame><Outlet /></DepartmentFrame>
        </main>

        {!home && <Footer />}
      </div>
    </div>
  );
}

export default MainLayout;