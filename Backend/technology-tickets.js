import express from "express";
import fs from "node:fs/promises";
import {
  randomBytes,
  createHash,
  timingSafeEqual
} from "node:crypto";

const file=new URL(
  "./data/technology-tickets.json",
  import.meta.url
);

const temporary=new URL(
  "./data/technology-tickets.tmp",
  import.meta.url
);

const statuses=[
  "Aberto",
  "Em atendimento",
  "Aguardando retorno",
  "Resolvido",
  "Encerrado"
];

const priorities=[
  "Baixa","Normal","Alta","Crítica"
];

const categories=[
  "Computador e equipamentos",
  "Rede e internet",
  "Sistemas contábeis",
  "E-mail e Microsoft 365",
  "Impressoras",
  "Acessos e permissões",
  "Portal Qualibra",
  "Outro"
];

const departments=[
  "Contábil","Fiscal","Departamento Pessoal",
  "RH","Comercial","Financeiro",
  "Administrativo","Gerência","Outro"
];

const impacts=[
  "Consigo continuar trabalhando",
  "Parte do trabalho está comprometida",
  "Não consigo continuar trabalhando"
];

const digest=value=>createHash("sha256")
  .update(value)
  .digest("hex");

const now=()=>new Date().toISOString();

let queue=Promise.resolve();

function serialize(action){

  const result=queue.then(action);

  queue=result.catch(()=>{});

  return result;
}

async function read(){

  try{

    const data=JSON.parse(
      await fs.readFile(file,"utf8")
    );

    if(!Array.isArray(data)){
      throw new Error("Invalid ticket store");
    }

    return data;

  }catch(error){

    if(error.code==="ENOENT")return [];

    throw error;
  }
}

async function save(tickets){

  try{

    await fs.writeFile(
      temporary,
      JSON.stringify(tickets),
      {encoding:"utf8",mode:0o600}
    );

    await fs.rename(temporary,file);

  }catch(error){

    await fs.unlink(temporary).catch(()=>{});
    throw error;
  }
}

function safeTicket(ticket){

  const {secretHash,...result}=ticket;

  return result;
}

function summary(ticket){

  return {
    id:ticket.id,
    subject:ticket.subject,
    name:ticket.name,
    department:ticket.department,
    category:ticket.category,
    impact:ticket.impact,
    status:ticket.status,
    priority:ticket.priority,
    createdAt:ticket.createdAt,
    updatedAt:ticket.updatedAt
  };
}

function field(value,max,min=1){

  if(typeof value!=="string")return null;

  const result=value.trim();

  return result.length>=min&&
    result.length<=max
      ?result:null;
}

function respond(res,status,message){

  return res.status(status).json({
    success:false,message
  });
}

function handler(action){

  return (req,res,next)=>{
    Promise.resolve(action(req,res)).catch(next);
  };
}

function limiter(max,windowMs){

  const hits=[];

  return (req,res,next)=>{

    const time=Date.now();

    while(hits.length&&hits[0]<time-windowMs){
      hits.shift();
    }

    if(hits.length>=max){
      return respond(
        res,429,
        "Muitas solicitações. Tente novamente em instantes."
      );
    }

    hits.push(time);
    next();
  };
}

export function createTicketRouter(requireAdmin){

  const router=express.Router();

  router.use((req,res,next)=>{

    res.set({
      "Cache-Control":"no-store",
      "Referrer-Policy":"no-referrer",
      "X-Content-Type-Options":"nosniff"
    });

    const host=req.get("host");

    if(![
      "localhost:8080",
      "127.0.0.1:8080"
    ].includes(host)){
      return respond(
        res,403,
        "Ambiente não autorizado."
      );
    }

    if(!["GET","HEAD"].includes(req.method)){

      if(req.get("origin")!=="http://"+host){
        return respond(res,403,"Origem não autorizada.");
      }

      if(!req.is("application/json")){
        return respond(res,415,"Formato inválido.");
      }
    }

    next();
  });

  router.use(express.json({
    limit:"24kb",
    strict:true
  }));

  router.get("/config",(req,res)=>{

    res.json({
      departments,categories,impacts,
      statuses,priorities
    });
  });

  // Abertura de chamado.

  router.post(
    "/",
    limiter(12,60000),
    handler(async(req,res)=>{

      const body=req.body||{};

      const name=field(body.name,120);
      const subject=field(body.subject,160,5);
      const description=field(body.description,5000,10);
      const equipment=field(body.equipment??"",160,0);

      if(
        !name||!subject||!description||
        equipment===null||
        !departments.includes(body.department)||
        !categories.includes(body.category)||
        !impacts.includes(body.impact)
      ){
        return respond(
          res,400,
          "Confira os campos do chamado."
        );
      }

      const result=await serialize(async()=>{

        const tickets=await read();

        if(tickets.length>=2000){
          return null;
        }

        let id;

        do{

          id="TI-"+randomBytes(6)
            .toString("hex")
            .toUpperCase();

        }while(tickets.some(t=>t.id===id));

        const secret=randomBytes(24)
          .toString("hex");

        const date=now();

        const ticket={
          id,
          secretHash:digest(secret),
          name,
          subject,
          description,
          equipment,
          department:body.department,
          category:body.category,
          impact:body.impact,
          status:"Aberto",

          // Prioridade inicial sugerida pelo impacto.
          priority:body.impact===impacts[2]
            ?"Alta":"Normal",

          version:1,
          createdAt:date,
          updatedAt:date,

          history:[{
            date,
            status:"Aberto",
            message:"Solicitação registrada.",
            author:"Sistema"
          }]
        };

        tickets.push(ticket);

        await save(tickets);

        return {
          id,
          code:id+"."+secret
        };
      });

      if(!result){

        return respond(
          res,503,
          "Capacidade do canal atingida. Procure o suporte."
        );
      }

      res.status(201).json({
        success:true,
        ...result
      });
    })
  );

  // Consulta individual sem login.
  // O código privado nunca é usado na URL.

  router.post(
    "/lookup",
    limiter(50,60000),
    handler(async(req,res)=>{

      const code=field(req.body?.code,100);

      const match=code?.match(
        /^(TI-[A-F0-9]{12})\.([a-f0-9]{48})$/
      );

      if(!match){

        return respond(
          res,404,
          "Chamado não localizado. Confira o código."
        );
      }

      const tickets=await read();

      const ticket=tickets.find(
        item=>item.id===match[1]
      );

      if(
        !ticket||
        !/^[a-f0-9]{64}$/.test(ticket.secretHash)||
        !timingSafeEqual(
          Buffer.from(ticket.secretHash,"hex"),
          Buffer.from(digest(match[2]),"hex")
        )
      ){

        return respond(
          res,404,
          "Chamado não localizado. Confira o código."
        );
      }

      res.json(safeTicket(ticket));
    })
  );

  // Toda a área de gerenciamento reutiliza
  // a autenticação existente da central técnica.

  router.use("/admin",requireAdmin);

  router.get(
    "/admin/list",
    handler(async(req,res)=>{

      const tickets=await read();

      res.json({
        items:tickets.map(summary)
      });
    })
  );

  router.get(
    "/admin/:id",
    handler(async(req,res)=>{

      const tickets=await read();

      const ticket=tickets.find(
        item=>item.id===req.params.id
      );

      if(!ticket){
        return respond(res,404,"Chamado não localizado.");
      }

      res.json(safeTicket(ticket));
    })
  );

  router.patch(
    "/admin/:id",
    handler(async(req,res)=>{

      const body=req.body||{};

      if(
        !statuses.includes(body.status)||
        !priorities.includes(body.priority)||
        !Number.isInteger(body.version)||
        typeof body.reply!=="string"||
        body.reply.length>3000
      ){

        return respond(
          res,400,
          "Atualização inválida."
        );
      }

      const result=await serialize(async()=>{

        const tickets=await read();

        const ticket=tickets.find(
          item=>item.id===req.params.id
        );

        if(!ticket)return {status:404};

        if(ticket.version!==body.version){
          return {status:409};
        }

        const reply=body.reply.trim();

        const statusChanged=
          ticket.status!==body.status;

        const priorityChanged=
          ticket.priority!==body.priority;

        if(!statusChanged&&!priorityChanged&&!reply){
          return {
            status:200,
            ticket:safeTicket(ticket)
          };
        }

        if(ticket.history.length>=300){
          return {status:422};
        }

        const date=now();

        ticket.status=body.status;
        ticket.priority=body.priority;
        ticket.updatedAt=date;
        ticket.version++;

        ticket.history.push({
          date,
          status:body.status,
          message:reply||(
            statusChanged
              ?"Situação atualizada."
              :"Prioridade atualizada."
          ),
          author:"Suporte TI"
        });

        await save(tickets);

        return {
          status:200,
          ticket:safeTicket(ticket)
        };
      });

      if(result.status!==200){

        return respond(
          res,
          result.status,
          result.status===409
            ?"O chamado foi atualizado. Abra-o novamente."
            :result.status===422
              ?"Limite de atualizações atingido."
              :"Chamado não localizado."
        );
      }

      res.json(result.ticket);
    })
  );

  router.use((error,req,res,next)=>{

    if(res.headersSent)return next(error);

    if(error.type==="entity.too.large"){
      return respond(res,413,"Mensagem muito extensa.");
    }

    if(error.type==="entity.parse.failed"){
      return respond(res,400,"Mensagem inválida.");
    }

    // Não registrar descrição, credenciais ou código privado.

    res.status(500).json({
      success:false,
      message:"Não foi possível processar a solicitação."
    });
  });

  return router;
}