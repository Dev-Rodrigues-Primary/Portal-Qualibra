import {
  Calculator,
  HeartHandshake,
  CheckSquare,
  Wallet,
  Globe,
  Server,
  Layers
} from "lucide-react";

const areas = {

  accounting: {
    name: "Contabilidade",
    code: "01",
    subtitle: "Inteligência contábil e tributária",
    color: "#d97706",
    strong: "#92400e",
    route: "/dashboard",
    Icon: Calculator,
    footer: "Ferramentas de apoio à análise profissional.",
    links: []
  },

  support: {
    name: "Estamos Aqui",
    code: "02",
    subtitle: "Escuta, respeito e acolhimento",
    color: "#dc2626",
    strong: "#b91c1c",
    route: "/estamos-aqui",
    Icon: HeartHandshake,
    footer: "Pessoas no centro de tudo.",
    links: []
  },

  processes: {
    name: "Processos",
    code: "03",
    subtitle: "Organização e excelência operacional",
    color: "#9333ea",
    strong: "#7e22ce",
    route: "/checklists",
    Icon: CheckSquare,
    footer: "Conhecimento, qualidade e padronização.",
    links: [
      ["Checklists", "/checklists"],
      ["Documentos", "/documentos"],
      ["Geradores", "/geradores"],
      ["Conhecimento", "/conhecimento"]
    ]
  },

  finance: {
    name: "QualiFynance",
    code: "04",
    subtitle: "Gestão financeira integrada",
    color: "#2563eb",
    strong: "#1d4ed8",
    route: "/qualifynance",
    Icon: Wallet,
    footer: "Controle financeiro e visão estratégica.",
    links: []
  },

  systems: {
    name: "Sistemas",
    code: "05",
    subtitle: "Conectividade e acessos oficiais",
    color: "#0891b2",
    strong: "#0e7490",
    route: "/sistemas",
    Icon: Globe,
    footer: "Conectando pessoas aos recursos digitais.",
    links: []
  },

  technology: {
    name: "Tecnologia da Informação",
    code: "06",
    subtitle: "Infraestrutura, suporte e inovação",
    color: "#059669",
    strong: "#047857",
    route: "/ti",
    Icon: Server,
    footer: "Tecnologia a serviço da continuidade operacional.",
    links: []
  },

  general: {
    name: "Portal Qualibra",
    code: "PQ",
    subtitle: "Ambiente institucional",
    color: "#64748b",
    strong: "#334155",
    route: "/",
    Icon: Layers,
    footer: "Grupo Qualibra Contabilidade.",
    links: []
  }
};

function belongs(path,base) {
  return path === base ||
    path.startsWith(base + "/");
}

export function getDepartment(path) {

  if (path === "/") return null;

  let key = "general";

  if (
    belongs(path,"/dashboard") ||
    belongs(path,"/ferramentas") ||
    belongs(path,"/comparadores") ||
    belongs(path,"/obrigacoes") ||
    belongs(path,"/diagnosticos")
  ) {
    key = "accounting";
  }

  else if (belongs(path,"/estamos-aqui")) {
    key = "support";
  }

  else if (
    [
      "/checklists",
      "/documentos",
      "/geradores",
      "/conhecimento"
    ].some(route=>belongs(path,route))
  ) {
    key = "processes";
  }

  else if (belongs(path,"/qualifynance")) {
    key = "finance";
  }

  else if (belongs(path,"/sistemas")) {
    key = "systems";
  }

  else if (belongs(path,"/ti")) {
    key = "technology";
  }

  return {
    ...areas[key],
    key
  };
}