import { TiAccessPage } from "./components/common/ModuleAccessLanding";
import PQTermoHomologacao from "./components/common/TermoHomologacaoModal";
import PQPortalTour from "./components/onboarding/PortalTour";
// PQ_GUIDED_EXPERIENCE_V1

import * as PQPerfReact from "react";

import {
  useLocation as pqPerfLocation
} from "react-router-dom";

// PQ_PERFORMANCE_HUD_V1

const PQPerformanceHUD = PQPerfReact.lazy(
  () => import("./performance/PerformanceHUD")
);

function PQPerformanceGate() {

  const location = pqPerfLocation();

  const local = [
    "localhost",
    "127.0.0.1"
  ].includes(window.location.hostname);

  const enabled =
    local &&
    location.pathname !== "/estamos-aqui" &&
    new URLSearchParams(location.search).get("perf") === "1";

  if (!enabled) return null;

  return (
    <PQPerfReact.Suspense fallback={null}>
      <PQPerformanceHUD/>
    </PQPerfReact.Suspense>
  );
}


import * as PQReact from "react";

// PQ_LAZY_ROUTES_V1

function pqLazyRoute(loader) {

  const Page = PQReact.lazy(loader);

  function RouteComponent(props) {

    return (
      <PQReact.Suspense fallback={
        <div
          role="status"
          aria-live="polite"
          style={{
            minHeight:140,
            display:"grid",
            placeItems:"center",
            color:"#64748b",
            fontSize:13
          }}
        >
          Carregando ambiente...
        </div>
      }>
        <Page {...props}/>
      </PQReact.Suspense>
    );
  }

  return RouteComponent;
}

const QualiFynancePage = pqLazyRoute(() => import("./features/qualifynance/QualiFynancePage").then(module => ({ default: module["QualiFynancePage"] })));
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PortalProvider } from './context/PortalContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { MainLayout } from './components/layout/MainLayout';

// Páginas Principais
const IntroPage = pqLazyRoute(() => import("./features/intro/IntroPage").then(module => ({ default: module["IntroPage"] })));
const DashboardPage = pqLazyRoute(() => import("./features/dashboard/DashboardPage").then(module => ({ default: module["DashboardPage"] })));
const EstamosAquiPage = pqLazyRoute(() => import("./features/estamosAqui/EstamosAquiPage").then(module => ({ default: module["EstamosAquiPage"] })));
const EmConstrucaoPage = pqLazyRoute(() => import("./features/construcao/EmConstrucaoPage").then(module => ({ default: module["EmConstrucaoPage"] })));

// Calculadoras
const SimuladorReformaPage = pqLazyRoute(() => import("./features/reforma/SimuladorReformaPage").then(module => ({ default: module["SimuladorReformaPage"] })));
const SimuladorFatorRPage = pqLazyRoute(() => import("./features/fatorR/SimuladorFatorRPage").then(module => ({ default: module["SimuladorFatorRPage"] })));
const SimuladorSimplesPresumidoPage = pqLazyRoute(() => import("./features/simplesPresumido/SimuladorSimplesPresumidoPage").then(module => ({ default: module["SimuladorSimplesPresumidoPage"] })));
const SimuladorRescisaoPage = pqLazyRoute(() => import("./features/rescisao/SimuladorRescisaoPage").then(module => ({ default: module["SimuladorRescisaoPage"] })));
const SimuladorProlaborePage = pqLazyRoute(() => import("./features/prolabore/SimuladorProlaborePage").then(module => ({ default: module["SimuladorProlaborePage"] })));
const ComparadorCltPjPage = pqLazyRoute(() => import("./features/comparadores/ComparadorCltPjPage").then(module => ({ default: module["ComparadorCltPjPage"] })));

// Obrigações, Checklists e Ferramentas
const CalendarioFiscalPage = pqLazyRoute(() => import("./features/calendario/CalendarioFiscalPage").then(module => ({ default: module["CalendarioFiscalPage"] })));
const ChecklistsPage = pqLazyRoute(() => import("./features/checklists/ChecklistsPage").then(module => ({ default: module["ChecklistsPage"] })));
const DocumentosPage = pqLazyRoute(() => import("./features/documentos/DocumentosPage").then(module => ({ default: module["DocumentosPage"] })));
const GeradoresPage = pqLazyRoute(() => import("./features/geradores/GeradoresPage").then(module => ({ default: module["GeradoresPage"] })));
const DiagnosticosPage = pqLazyRoute(() => import("./features/diagnosticos/DiagnosticosPage").then(module => ({ default: module["DiagnosticosPage"] })));
const SistemasPage = pqLazyRoute(() => import("./features/sistemas/SistemasPage").then(module => ({ default: module["SistemasPage"] })));
const ConhecimentoPage = pqLazyRoute(() => import("./features/conhecimento/ConhecimentoPage").then(module => ({ default: module["ConhecimentoPage"] })));
const TiInfraPage = pqLazyRoute(() => import("./features/ti/TiInfraPage").then(module => ({ default: module["TiInfraPage"] })));
const EnvioIdeiasPage = pqLazyRoute(() => import("./features/ideias/EnvioIdeiasPage").then(module => ({ default: module["EnvioIdeiasPage"] })));

export function App() {
  return (
    <ErrorBoundary>
      <PortalProvider>
        <BrowserRouter>
<PQTermoHomologacao/>

          <PQPortalTour/>

<PQPerformanceGate/>

          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<IntroPage />} />
              <Route path="qualifynance" element={<QualiFynancePage />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="estamos-aqui" element={<EstamosAquiPage />} />
              <Route path="em-construcao" element={<EmConstrucaoPage />} />

              {/* Calculadoras e Comparadores */}
              <Route path="ferramentas/reforma-tributaria" element={<SimuladorReformaPage />} />
              <Route path="ferramentas/fator-r" element={<SimuladorFatorRPage />} />
              <Route path="ferramentas/simples-presumido" element={<SimuladorSimplesPresumidoPage />} />
              <Route path="ferramentas/rescisao" element={<SimuladorRescisaoPage />} />
              <Route path="ferramentas/pro-labore" element={<SimuladorProlaborePage />} />
              <Route path="comparadores/clt-pj" element={<ComparadorCltPjPage />} />

              {/* Rotinas, Documentos e Geradores */}
              <Route path="obrigacoes" element={<CalendarioFiscalPage />} />
              <Route path="checklists" element={<ChecklistsPage />} />
              <Route path="documentos" element={<DocumentosPage />} />
              <Route path="geradores" element={<GeradoresPage />} />
              <Route path="diagnosticos" element={<DiagnosticosPage />} />
              <Route path="sistemas" element={<SistemasPage />} />
              <Route path="conhecimento" element={<ConhecimentoPage />} />
              <Route path="ti" element={<TiAccessPage><TiInfraPage /></TiAccessPage>} />

              {/* Envio de Ideias */}
              <Route path="ideias" element={<EnvioIdeiasPage />} />

              {/* Redirecionamento de segurança */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </PortalProvider>
    </ErrorBoundary>
  );
}

export default App;