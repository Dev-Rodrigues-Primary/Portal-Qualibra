import nodemailer from "nodemailer";
import express from "express";

const router = express.Router();

const subjects = {
  denuncia: [
    "Assédio moral, humilhação ou constrangimento",
    "Assédio sexual",
    "Discriminação ou preconceito",
    "Ameaças, agressões ou violência",
    "Retaliação por relatar uma situação",
    "Fraudes, irregularidades ou desvios de conduta",
    "Riscos à saúde ou à segurança no trabalho",
    "Outro assunto / Prefiro descrever"
  ],
  apoio: [
    "Conflitos e relacionamentos no trabalho",
    "Sobrecarga ou dificuldades na rotina de trabalho",
    "Sofrimento emocional",
    "Orientação sobre como agir em uma situação",
    "Direitos, procedimentos ou dúvidas internas",
    "Outro assunto / Prefiro descrever"
  ]
};

const yesNoUnknown = [
  "Sim",
  "Não",
  "Não sei informar"
];

const fields = {
  denuncia: [
    {
      key:"periodo",
      label:"Data ou período"
    },
    {
      key:"local",
      label:"Local ou setor"
    },
    {
      key:"frequencia",
      label:"Com que frequência aconteceu?",
      options:[
        "Uma vez",
        "Mais de uma vez",
        "Não sei informar"
      ]
    },
    {
      key:"continua",
      label:"Continua acontecendo?",
      options:yesNoUnknown
    },
    {
      key:"relacao",
      label:"Qual sua relação com o fato?",
      options:[
        "Aconteceu comigo",
        "Presenciei",
        "Soube por outra pessoa",
        "Outro"
      ]
    },
    {
      key:"testemunhas",
      label:"Há testemunhas? Não informe nomes.",
      options:yesNoUnknown
    },
    {
      key:"pessoas",
      label:"Envolvidos: somente iniciais, cargo ou setor"
    }
  ],

  apoio: [
    {
      key:"ajuda",
      label:"Que ajuda ou orientação espera receber?"
    },
    {
      key:"impacto",
      label:"Como a situação afeta o trabalho ou o bem-estar?"
    },
    {
      key:"duracao",
      label:"Há quanto tempo acontece?"
    },
    {
      key:"continua",
      label:"Continua acontecendo?",
      options:yesNoUnknown
    },
    {
      key:"buscou",
      label:"Já buscou ajuda na empresa? Não informe nomes.",
      options:[
        "Sim",
        "Não",
        "Prefiro não informar"
      ]
    }
  ]
};

const involvedLabels = {
  rh:"Recursos Humanos",
  donos:"Um dos Donos",
  nenhum:"Nenhum desses",
  prefiro:"Prefiro não informar"
};

const destinationLabels = {
  rh:"Recursos Humanos",
  donos:"Donos",
  incerto:"Não sei para quem enviar — RH"
};

const risks = [
  "Sim",
  "Não",
  "Não sei avaliar"
];

const emailValid = value =>
  /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value || "");

function configuration() {

  let url = "";

  try {
    const parsed = new URL(
      process.env.EA_PUBLIC_URL || ""
    );

    if (
      parsed.protocol === "https:" &&
      parsed.hostname === "portalqualibra.local" &&
      parsed.pathname === "/estamos-aqui" &&
      !parsed.username &&
      !parsed.password &&
      !parsed.search &&
      !parsed.hash
    ) {
      url = parsed.href;
    }
  } catch {}

  const rh = (
    process.env.EA_RH || ""
  ).trim().toLowerCase();

  const owners = [
    process.env.EA_DONO_1 || "",
    process.env.EA_DONO_2 || ""
  ].map(s=>s.trim().toLowerCase());

  const internalEmail = value =>
    /^[^\s@<>]+@qualibra\.com\.br$/i.test(
      value || ""
    );

  const addresses = [rh,...owners];

  const validRecipients =
    addresses.every(internalEmail) &&
    new Set(addresses).size === 3;

  const from = (
    process.env.EA_FROM || ""
  ).trim();

  const host = (
    process.env.EA_SMTP_HOST || ""
  ).trim();

  const smtpReady =
    internalEmail(from) &&
    host === "qualibra-com-br.mail.protection.outlook.com";

  const testMode =
    process.env.EA_DEV_TEST === "true";

  const enabled =
    smtpReady &&
    validRecipients &&
    (
      testMode ||
      (
        process.env.EA_ENABLED === "true" &&
        !!url
      )
    );

  return {
    enabled,
    testMode,
    url,
    from,
    host,

    destinations: {
      rh: internalEmail(rh) ? [rh] : [],
      donos: owners.every(internalEmail)
        ? owners
        : [],
      incerto: internalEmail(rh)
        ? [rh]
        : []
    }
  };
}
router.use((req,res,next)=>{

  res.set({
    "Cache-Control":"no-store, max-age=0",
    "Pragma":"no-cache",
    "Referrer-Policy":"no-referrer",
    "X-Content-Type-Options":"nosniff"
  });

  next();
});

router.use(express.json({
  limit:"40kb",
  strict:true
}));

router.get("/config",(req,res)=>{

  const config = configuration();

  const available = Object.fromEntries(
    Object.entries(config.destinations)
      .map(([name,list])=>[
        name,
        config.enabled && list.length>0
      ])
  );

  res.json({
    enabled:config.enabled,
    testMode:config.testMode,
    url:config.url || null,
    available,
    subjects,
    fields,
    risks,
    involvedLabels,
    destinationLabels
  });
});

function validate(body) {

  if (
    !body ||
    typeof body!=="object" ||
    Array.isArray(body)
  ) return null;

  const permitted = [
    "type","risk","involved","destination",
    "subjects","description","fields",
    "requestId"
  ];

  if (
    Object.keys(body).some(
      key=>!permitted.includes(key)
    )
  ) return null;

  if (
    !["denuncia","apoio"].includes(body.type) ||
    !risks.includes(body.risk) ||
    !Object.hasOwn(
      destinationLabels,
      body.destination
    )
  ) return null;

  if (
    typeof body.requestId!=="string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.requestId)
  ) return null;

  if (typeof body.destination !== "string") {
    return null;
  }

  const involved = body.involved;

  if (
    !Array.isArray(involved) ||
    involved.length<1 ||
    involved.length>3 ||
    new Set(involved).size!==involved.length ||
    involved.some(
      item=>!Object.hasOwn(involvedLabels,item)
    )
  ) return null;

  if (
    (
      involved.includes("nenhum") ||
      involved.includes("prefiro")
    ) &&
    involved.length!==1
  ) return null;

  const effective = body.destination==="incerto"
    ? "rh"
    : body.destination;

  if (involved.includes(effective)) {
    return null;
  }

  if (
    !Array.isArray(body.subjects) ||
    new Set(body.subjects).size!==body.subjects.length ||
    body.subjects.some(
      item=>!subjects[body.type].includes(item)
    )
  ) return null;

  if (
    typeof body.description!=="string" ||
    !body.description.trim() ||
    body.description.length>12000
  ) return null;

  const additional = body.fields;

  if (
    !additional ||
    typeof additional!=="object" ||
    Array.isArray(additional)
  ) return null;

  for (const [key,value] of Object.entries(additional)) {

    const definition = fields[body.type]
      .find(item=>item.key===key);

    if (
      !definition ||
      typeof value!=="string" ||
      value.length>2000
    ) return null;

    if (
      definition.options &&
      value &&
      !definition.options.includes(value)
    ) return null;
  }

  return body;
}

function createMessage(report) {

  const lines = [
    "CANAL DE DENÚNCIAS E APOIO QUALIBRA",
    "",
    "Tipo: " + (
      report.type==="denuncia"
        ? "Denúncia"
        : "Pedido de apoio"
    ),
    "Risco imediato: " + report.risk,
    "Destino: " +
      destinationLabels[report.destination],
    "Possíveis envolvidos: " +
      report.involved
        .map(item=>involvedLabels[item])
        .join(", "),
    "",
    "Assuntos:",
    ...(report.subjects.length
      ? report.subjects
      : ["Não informados"]),
    "",
    "RELATO",
    report.description.trim(),
    "",
    "INFORMAÇÕES COMPLEMENTARES"
  ];

  for (const field of fields[report.type]) {

    const value = report.fields[field.key];

    if (value?.trim()) {
      lines.push(
        field.label + ": " + value.trim()
      );
    }
  }

  lines.push(
    "",
    "Relato enviado sem identificação solicitada do autor.",
    "Uso restrito ao responsável autorizado.",
    "Não encaminhar sem observar o procedimento formal.",
    "Nesta etapa não há resposta individual pelo canal."
  );

  return lines.join("\n");
}

// EA_SMTP_TRANSPORT_START

const smtpAttempts = new Map();

async function deliver(
  config,
  report,
  recipient,
  index,
  text
) {

  const now = Date.now();

  for (const [id,item] of smtpAttempts) {
    if (now-item.time > 600000) {
      smtpAttempts.delete(id);
    }
  }

  const attemptKey = [
    report.requestId,
    report.destination,
    index,
    recipient
  ].join(":");

  // Evita reenvio durante a mesma tentativa.
  // Nao armazena o relato no banco.

  if (smtpAttempts.has(attemptKey)) {
    return smtpAttempts.get(attemptKey).result;
  }

  const result = (async()=>{

    const transport = nodemailer.createTransport({
      host:config.host,
      port:25,
      secure:false,
      requireTLS:true,
      connectionTimeout:12000,
      greetingTimeout:12000,
      socketTimeout:30000,

      tls:{
        minVersion:"TLSv1.2",
        rejectUnauthorized:true
      },

      logger:false,
      debug:false,
      disableFileAccess:true,
      disableUrlAccess:true
    });

    try {

      const urgent = report.risk !== "Não";

      const info = await transport.sendMail({

        from:{
          name:"Estamos Aqui | Qualibra",
          address:config.from
        },

        to:recipient,

        subject:config.testMode
          ? "Estamos Aqui | Teste tecnico"
          : urgent
            ? "Estamos Aqui | Prioridade de analise"
            : "Estamos Aqui | Novo relato",

        text:config.testMode
          ? [
              "TESTE TECNICO DO PORTAL QUALIBRA.",
              "",
              "Esta mensagem foi gerada no ambiente",
              "de desenvolvimento do Estamos Aqui.",
              "",
              "Nao representa denuncia ou pedido de apoio.",
              "Nenhum relato real foi transmitido."
            ].join("\n")
          : text,

        envelope:{
          from:config.from,
          to:[recipient]
        }
      });

      const accepted = (info.accepted || [])
        .map(value=>String(value).toLowerCase());

      const rejected = info.rejected || [];

      return (
        accepted.includes(recipient.toLowerCase()) &&
        rejected.length === 0 &&
        /^250\b/.test(String(info.response || ""))
      );

    } catch(error) {

      // Nao registrar relato, email, IP do autor
      // ou a resposta SMTP completa.

      const code = String(error.code || "");

      const safeCode =
        /^[A-Z0-9_-]{1,32}$/.test(code)
          ? code
          : "SMTP_ERROR";

      console.warn(
        "[Estamos Aqui] Falha SMTP:",
        safeCode,
        Number(error.responseCode || 0)
      );

      return false;

    } finally {

      transport.close();
    }

  })();

  smtpAttempts.set(attemptKey,{
    time:now,
    result
  });

  return result;
}

// EA_SMTP_TRANSPORT_END
// Global, in-memory abuse protection.
// No individual IP address is stored.

let activeRequests = 0;
let attempts = [];

router.post("/submit",async(req,res)=>{

  const config = configuration();

  if (!config.enabled) {

    return res.status(503).json({
      code:"unavailable"
    });
  }

  const allowedOrigins = config.testMode
    ? [
        "http://localhost:8080",
        "http://127.0.0.1:8080"
      ]
    : [new URL(config.url).origin];

  if (
    !allowedOrigins.includes(req.get("origin")) ||
    !req.is("application/json")
  ) {
    return res.status(403).json({
      code:"invalid-origin"
    });
  }
const report = validate(req.body);

  if (!report) {

    return res.status(400).json({
      code:"invalid-report"
    });
  }

  const recipients =
    config.destinations[report.destination];

  if (!recipients?.length) {

    return res.status(409).json({
      code:"destination-unavailable"
    });
  }

  attempts = attempts.filter(
    timestamp=>Date.now()-timestamp<60000
  );

  if (
    attempts.length>=8 ||
    activeRequests>=3
  ) {

    return res.status(429).json({
      code:"busy"
    });
  }

  attempts.push(Date.now());
  activeRequests++;

  try {

    const text = createMessage(report);

    const outcomes = await Promise.allSettled(
      recipients.map((recipient,index)=>
        deliver(
          config,
          report,
          recipient,
          index,
          text
        )
      )
    );

    const delivered = outcomes.every(
      item=>
        item.status==="fulfilled" &&
        item.value===true
    );

    if (!delivered) {

      return res.status(502).json({
        code:"unconfirmed"
      });
    }

    return res.json({
      delivered:true
    });

  } catch {

    return res.status(502).json({
      code:"unconfirmed"
    });

  } finally {

    activeRequests--;
  }
});

// Never echo malformed payloads or stack traces.

router.use((error,req,res,next)=>{

  if (res.headersSent) {
    return next(error);
  }

  res.status(400).json({
    code:"invalid-report"
  });
});

export default router;