import express from "express";
import fs from "node:fs";


const router=express.Router();

const readinessFile=new URL(
  "./data/estamos-aqui-readiness.json",
  import.meta.url
);

const mobileUrl="https://portalqualibra.local/estamos-aqui";

const formUrl="http://portalqualibra.local/estamos-aqui";

const addresses={
  rh:"b.rodrigues@qualibra.com.br",
  manager1:"jleite@qualibra.com.br",
  manager2:"jchagas@qualibra.com.br"
};

const eaSchema = {
  relato: {
    title: "Fazer uma denúncia",
    description: "Relate uma situação que precisa de atenção.",
    prompt: "Descreva o que aconteceu.",
    subjects: [
      "Assédio moral, humilhação ou constrangimento",
      "Assédio sexual",
      "Discriminação ou preconceito",
      "Ameaças, agressões ou violência",
      "Retaliação por relatar uma situação",
      "Fraudes, irregularidades ou desvios de conduta",
      "Riscos à saúde ou à segurança no trabalho",
      "Outro assunto / Prefiro descrever"
    ],
    fields: [
      ["periodo","Data ou período"],
      ["local","Local ou setor"],
      ["frequencia","Frequência",[
        "Uma vez","Mais de uma vez","Não sei informar"
      ]],
      ["continua","Continua acontecendo?",[
        "Sim","Não","Não sei informar"
      ]],
      ["relacao","Qual a sua relação com o fato?",[
        "Aconteceu comigo","Presenciei",
        "Soube por outra pessoa","Outro"
      ]],
      ["testemunhas","Há testemunhas?",[
        "Sim","Não","Não sei informar"
      ]],
      ["pessoas","Envolvidos: somente iniciais, cargo ou setor"]
    ]
  },

  apoio: {
    title: "Pedir apoio",
    description: "Encontre espaço para compartilhar suas dificuldades.",
    prompt: "Explique em que você precisa de apoio.",
    subjects: [
      "Conflitos e relacionamentos no trabalho",
      "Sobrecarga ou dificuldades na rotina de trabalho",
      "Sofrimento emocional",
      "Orientação sobre como agir em uma situação",
      "Direitos, procedimentos ou dúvidas internas",
      "Outro assunto / Prefiro descrever"
    ],
    fields: [
      ["ajuda","Que ajuda ou orientação espera receber?"],
      ["impacto","Como a situação afeta seu trabalho ou bem-estar?"],
      ["tempo","Há quanto tempo acontece?"],
      ["continua","Continua acontecendo?",[
        "Sim","Não","Não sei informar"
      ]],
      ["buscou","Já buscou ajuda na empresa?",[
        "Sim","Não","Prefiro não informar"
      ]]
    ]
  }
};

const riskOptions=[
  "Sim","Não","Não sei avaliar"
];

const conflictOptions={
  rh:"Recursos Humanos",
  gerencia:"Gerência",
  nenhum:"Nenhum desses",
  prefiro:"Prefiro não informar"
};

const sectorNames={
  rh:"Recursos Humanos",
  gerencia:"Gerência",
  "nao-sei":"Recursos Humanos"
};

function readiness(){

  try{

    const config=JSON.parse(
      fs.readFileSync(readinessFile,"utf8")
    );

    return {
      juliane:config.juliane===true,
      mobile:config.mobile===true
    };

  }catch{

    return {
      juliane:false,
      mobile:false
    };
  }
}

function transport(req){

  const host=req.get("host");

  if([
    "localhost:8080",
    "127.0.0.1:8080"
  ].includes(host)){
    return "http://"+host;
  }

  if(
    readiness().mobile &&
    host==="portalqualibra.local" &&
    req.get("x-forwarded-proto")==="https"
  ){
    return "https://portalqualibra.local";
  }

  return null;
}

router.use((req,res,next)=>{

  res.set({
    "Cache-Control":"no-store",
    "Referrer-Policy":"no-referrer",
    "X-Content-Type-Options":"nosniff",
    "X-Robots-Tag":"noindex, nofollow"
  });

  if(!transport(req)){
    return res.status(403).json({
      success:false,
      message:"Canal indisponível neste endereço."
    });
  }

  next();
});

router.get("/config",(req,res)=>{

  res.json({

    enabled:true,

    recipients:[
      {
        id:"rh",
        label:"Recursos Humanos",
        available:true
      },
      {
        id:"gerencia",
        label:"Gerência",
        available:true
      }
    ],

    mobileUrl:readiness().mobile?mobileUrl:null

  });
});

const requests=[];
let inFlight=0;

router.post(
  "/relatos",

  (req,res,next)=>{

    if(req.get("origin")!==transport(req)){
      return res.status(403).json({
        success:false,
        message:"Origem não autorizada."
      });
    }

    if(!req.is("application/json")){
      return res.status(415).json({
        success:false,
        message:"Formato inválido."
      });
    }

    next();
  },

  express.json({
    limit:"48kb",
    strict:true
  }),

  async(req,res)=>{

    const fail=(status,message,extra={})=>
      res.status(status).json({
        success:false,message,...extra
      });

    const body=req.body;

    if(
      !body ||
      typeof body!=="object" ||
      Array.isArray(body)
    ){
      return fail(400,"Mensagem inválida.");
    }

    const fields=[
      "tipo","descricao","destinatario",
      "envolvidos","assuntos","risco","detalhes"
    ];

    if(Object.keys(body).some(key=>!fields.includes(key))){
      return fail(400,"Campos inválidos.");
    }

    const {
      tipo,descricao,destinatario,
      envolvidos,assuntos,risco,detalhes
    }=body;

    if(
      typeof tipo!=="string" ||
      !Object.hasOwn(eaSchema,tipo)
    ){
      return fail(400,"Selecione o tipo de atendimento.");
    }

    const schema=eaSchema[tipo];

    if(
      typeof descricao!=="string" ||
      !descricao.trim() ||
      descricao.length>8000
    ){
      return fail(400,"Confira sua mensagem.");
    }

    if(
      !Array.isArray(assuntos) ||
      !assuntos.length ||
      assuntos.length>schema.subjects.length ||
      new Set(assuntos).size!==assuntos.length ||
      assuntos.some(item=>!schema.subjects.includes(item))
    ){
      return fail(400,"Selecione os assuntos.");
    }

    if(!riskOptions.includes(risco)){
      return fail(400,"Informe se existe risco imediato.");
    }

    if(
      !Array.isArray(envolvidos) ||
      !envolvidos.length ||
      envolvidos.length>2 ||
      new Set(envolvidos).size!==envolvidos.length ||
      envolvidos.some(id=>!Object.hasOwn(conflictOptions,id)) ||
      (
        envolvidos.some(id=>["nenhum","prefiro"].includes(id)) &&
        envolvidos.length!==1
      )
    ){
      return fail(400,"Confira a seleção de envolvidos.");
    }

    if(
      !detalhes ||
      typeof detalhes!=="object" ||
      Array.isArray(detalhes)
    ){
      return fail(400,"Respostas inválidas.");
    }

    const allowedDetails=new Map(
      schema.fields.map(field=>[field[0],field])
    );

    for(const [key,value] of Object.entries(detalhes)){

      const field=allowedDetails.get(key);

      if(
        !field ||
        typeof value!=="string" ||
        value.length>1000 ||
        (value && field[2] && !field[2].includes(value))
      ){
        return fail(400,"Resposta complementar inválida.");
      }
    }

    const sector=destinatario==="nao-sei"
      ?"rh"
      :destinatario;

    if(!["rh","gerencia"].includes(sector)){
      return fail(400,"Selecione um setor.");
    }

    if(envolvidos.includes(sector)){

      return fail(
        409,
        "Escolha um setor que não esteja envolvido."
      );
    }

    const now=Date.now();

    while(requests.length&&requests[0]<now-60000){
      requests.shift();
    }

    if(requests.length>=8||inFlight>=2){
      return fail(
        429,
        "Canal temporariamente ocupado."
      );
    }

    requests.push(now);
    inFlight++;

    

    const targets=sector==="rh"
      ?[addresses.rh]
      :[
        addresses.manager1,
        ...(readiness().juliane?[addresses.manager2]:[])
      ];

    async function deliver(email){

      const response=await fetch(
        "https://formsubmit.co/ajax/"+
        encodeURIComponent(email),
        {
          method:"POST",
          headers:{
            "Content-Type":"application/json",
            "Accept":"application/json",
            "Referer":formUrl
          },
          body:JSON.stringify({

            _subject:
              (risco!=="Não"?"[ATENÇÃO PRIORITÁRIA] ":"")+
              "Estamos Aqui - "+schema.title,

            _captcha:"false",
            _template:"table",
            _url:formUrl,

            Tipo:schema.title,
            Setor:sectorNames[sector],
            "Risco imediato":risco,

            Assuntos:assuntos.join("; "),

            "Setores envolvidos":envolvidos.map(
              id=>conflictOptions[id]
            ).join("; "),

            Relato:descricao.trim(),

            ...Object.fromEntries(
              schema.fields
                .filter(([key])=>detalhes[key]?.trim())
                .map(([key,label])=>[
                  label,detalhes[key].trim()
                ])
            )
          }),

          redirect:"error",
          signal:AbortSignal.timeout(45000)
        }
      );

      const result=await response.json().catch(()=>null);

      return response.ok&&(
        result?.success===true ||
        result?.success==="true"
      );
    }

    try{

      const results=await Promise.allSettled(
        targets.map(deliver)
      );

      const accepted=results.every(result=>
        result.status==="fulfilled" &&
        result.value===true
      );

      if(!accepted){

        return fail(
          502,
          "Não conseguimos confirmar todo o envio. A mensagem pode ter sido recebida.",
          {uncertain:true}
        );
      }

      return res.json({
        success:true,
        accepted:true
      });

    }finally{

      inFlight--;
    }
  }
);

router.use((error,req,res,next)=>{

  res.status(error?.type==="entity.too.large"?413:400)
    .json({
      success:false,
      message:"Não foi possível processar a mensagem."
    });
});

router.use((req,res)=>{

  res.status(404).json({
    success:false,
    message:"Recurso indisponível."
  });
});

export default router;