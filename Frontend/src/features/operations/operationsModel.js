import {ROTINAS_OPERACIONAIS} from "../../domain/checklistData";
import {
  LEGACY_DOCUMENTS,
  LEGACY_ARTICLES
} from "./operationsCatalog";

export const KEY="qualibra-operations-studio-v1";
export const OLD_KEY="qualibra_protocolos_pop_v1";

export const STATUS={
  pending:"Pendente",
  done:"Concluído",
  blocked:"Impedido",
  na:"Não aplicável"
};

export const departments=[
  "Contábil","Fiscal","DP / RH","Societário",
  "Comercial","Financeiro","Administrativo",
  "Tecnologia","Outro"
];

export const today=()=>{
  const d=new Date();
  return [
    d.getFullYear(),
    String(d.getMonth()+1).padStart(2,"0"),
    String(d.getDate()).padStart(2,"0")
  ].join("-");
};

export function uid(){

  const array=new Uint8Array(16);
  crypto.getRandomValues(array);

  return Array.from(
    array,
    n=>n.toString(16).padStart(2,"0")
  ).join("");
}

export const normalize=value=>String(value??"")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g,"")
  .toLowerCase()
  .trim();

function routine(id,name,category,steps){

  return {
    id,
    nome:name,
    categoria:category,
    descricao:"Modelo operacional sugerido. Sujeito à aprovação interna.",
    draft:true,
    etapas:steps.map((titulo,i)=>({
      id:id+"-"+(i+1),
      titulo,
      orgao:category,
      baseLegal:"Conferir procedimento interno"
    }))
  };
}

export const routines=[
  ...ROTINAS_OPERACIONAIS.map(r=>({
    ...r,
    draft:true
  })),

  routine(
    "contabil-mensal",
    "Fechamento contábil mensal",
    "Contábil",
    [
      "Receber e conferir documentos da competência",
      "Importar movimentos e identificar pendências",
      "Conciliar bancos, caixa e aplicações",
      "Conciliar fornecedores e clientes",
      "Conferir integração fiscal e trabalhista",
      "Revisar lançamentos de competência e provisões",
      "Conferir balancete e saldos inconsistentes",
      "Submeter demonstrações à revisão responsável",
      "Registrar pendências e encaminhar fechamento"
    ]
  ),

  routine(
    "onboarding-cliente",
    "Integração de novo cliente",
    "Comercial",
    [
      "Confirmar proposta e escopo contratado",
      "Conferir cadastro da empresa",
      "Definir responsáveis internos",
      "Solicitar documentação de transição",
      "Validar autorizações e acessos necessários",
      "Alinhar calendário de entregas",
      "Registrar pendências da implantação",
      "Confirmar início do atendimento"
    ]
  ),

  routine(
    "folha-mensal",
    "Fechamento de folha de pagamento",
    "DP / RH",
    [
      "Conferir dados cadastrais e alterações contratuais",
      "Receber apontamentos de jornada e ocorrências",
      "Validar benefícios, descontos e convenção aplicável",
      "Calcular e revisar a folha",
      "Conferir integração de eventos e encargos",
      "Submeter valores para validação",
      "Disponibilizar demonstrativos e guias",
      "Registrar entrega e pendências"
    ]
  ),

  routine(
    "regularidade",
    "Conferência de regularidade fiscal",
    "Fiscal & Tributário",
    [
      "Identificar empresa e período de análise",
      "Conferir situação fiscal federal",
      "Conferir situação estadual e municipal aplicável",
      "Conferir regularidade trabalhista e FGTS quando pertinente",
      "Identificar débitos, restrições e processos",
      "Validar informações antes da conclusão",
      "Preparar resumo e encaminhar ao responsável"
    ]
  ),

  routine(
    "transferencia",
    "Transferência de responsabilidade e documentos",
    "Administrativo",
    [
      "Confirmar escopo e data de transição",
      "Identificar documentos a entregar",
      "Conferir arquivos e competências",
      "Definir transferência segura de acessos",
      "Registrar itens entregues e pendentes",
      "Obter confirmação de recebimento",
      "Encerrar o procedimento após revisão"
    ]
  )
];

function template(id,nome,categoria,desc,conteudo){

  return {
    id,nome,categoria,desc,conteudo,
    versao:"Modelo operacional sugerido",
    formato:"DOCX"
  };
}

export const extraDocuments=[

  template(
    "recibo-novo",
    "Recibo de pagamento",
    "Recibos",
    "Registro de pagamento efetivamente realizado.",
    `RECIBO DE PAGAMENTO

Recebedor: [Nome ou razão social do recebedor]
CPF/CNPJ: [Documento do recebedor]

Pagador: [Nome ou razão social do pagador]
CPF/CNPJ: [Documento do pagador]

Valor recebido: R$ [Valor]
Valor por extenso: [Valor por extenso]

Referente a: [Descrição do pagamento]
Forma de pagamento: [Forma de pagamento]
Data efetiva do pagamento: [Data do pagamento]

A quitação refere-se exclusivamente ao valor e à obrigação identificados neste recibo.

[Cidade], [Data Atual].

___________________________________
Recebedor`
  ),

  template(
    "honorarios-novo",
    "Recibo de honorários profissionais",
    "Recibos",
    "Comprovante de honorários efetivamente recebidos.",
    `RECIBO DE HONORÁRIOS PROFISSIONAIS

Prestador: [Prestador]
CPF/CNPJ: [Documento do prestador]
Cliente: [Cliente]
CPF/CNPJ do cliente: [Documento do cliente]

Serviços: [Descrição dos serviços]
Competência: [Competência]
Valor recebido: R$ [Valor]
Valor por extenso: [Valor por extenso]
Data do recebimento: [Data do pagamento]
Forma de pagamento: [Forma de pagamento]

O presente recibo refere-se ao pagamento acima identificado e não substitui documento fiscal quando exigível.

[Cidade], [Data Atual].

___________________________________
Prestador responsável`
  ),

  template(
    "entrega-nova",
    "Protocolo de entrega de documentos",
    "Protocolos",
    "Formalização dos arquivos e documentos entregues.",
    `PROTOCOLO DE ENTREGA DE DOCUMENTOS

Empresa: [Razão social]
CNPJ: [CNPJ]
Competência: [Competência]

Responsável pela entrega: [Responsável]
Destinatário: [Destinatário]

DOCUMENTOS ENTREGUES
[Relacionar documentos]

PENDÊNCIAS E RESSALVAS
[Observações]

Data da entrega: [Data da entrega]
Meio utilizado: [Canal de entrega]

O recebimento não implica aprovação automática do conteúdo.

___________________________________
Responsável pela entrega

___________________________________
Recebedor`
  ),

  template(
    "solicitacao-documental",
    "Solicitação de documentos pendentes",
    "Comunicações",
    "Solicitação estruturada de informações ao cliente.",
    `SOLICITAÇÃO DE DOCUMENTOS

Cliente: [Cliente]
Departamento: [Departamento]
Competência: [Competência]

Para continuidade dos trabalhos, solicitamos o envio dos seguintes documentos:

[Lista de documentos]

Prazo interno solicitado: [Prazo]
Canal autorizado para envio: [Canal]
Responsável pelo atendimento: [Responsável]

Observações:
[Observações]

Qualibra Contabilidade`
  ),

  template(
    "registro-ocorrencia",
    "Registro de ocorrência operacional",
    "Controles internos",
    "Documentação de falhas e providências técnicas.",
    `REGISTRO DE OCORRÊNCIA OPERACIONAL

Departamento: [Departamento]
Data: [Data Atual]
Processo afetado: [Processo]
Responsável: [Responsável]

DESCRIÇÃO OBJETIVA
[Descrição]

IMPACTO IDENTIFICADO
[Impacto]

PROVIDÊNCIAS ADOTADAS
[Providências]

PENDÊNCIAS
[Pendências]

Prazo para revisão: [Prazo]
Responsável pela revisão: [Revisor]`
  ),

  template(
    "ata-interna",
    "Registro de reunião e decisões",
    "Controles internos",
    "Ata de trabalho com encaminhamentos.",
    `REGISTRO DE REUNIÃO

Data: [Data Atual]
Assunto: [Assunto]
Participantes: [Participantes]

PONTOS DISCUTIDOS
[Pauta]

DECISÕES
[Decisões]

AÇÕES E RESPONSÁVEIS
[Plano de ação]

PRAZOS
[Prazos]

Próxima revisão: [Data da revisão]`
  ),

  template(
    "conferencia-fechamento",
    "Registro de revisão de fechamento",
    "Controles internos",
    "Registro de conferência e ressalvas.",
    `REGISTRO DE REVISÃO DE FECHAMENTO

Empresa: [Razão social]
Competência: [Competência]
Departamento: [Departamento]

Responsável pela execução: [Analista]
Responsável pela revisão: [Revisor]

ITENS CONFERIDOS
[Itens]

DIVERGÊNCIAS E RESSALVAS
[Ressalvas]

PROVIDÊNCIAS
[Providências]

Resultado da revisão: [Resultado]
Data: [Data Atual]

___________________________________
Responsável pela revisão`
  )
];

export const documents=[
  ...LEGACY_DOCUMENTS.map(doc=>({
    ...doc,
    legacy:true
  })),
  ...extraDocuments
];

export const articles=LEGACY_ARTICLES;

export function loadStore(){

  try{

    const data=JSON.parse(
      localStorage.getItem(KEY)||"{}"
    );

    return {
      runs:Array.isArray(data.runs)?data.runs:[],
      custom:Array.isArray(data.custom)?data.custom:[],
      models:Array.isArray(data.models)?data.models:[]
    };

  }catch{

    throw new Error(
      "Não foi possível ler os registros locais. Nenhum dado será sobrescrito."
    );
  }
}

export function loadLegacy(){

  try{

    const list=JSON.parse(
      localStorage.getItem(OLD_KEY)||"[]"
    );

    return Array.isArray(list)?list:[];

  }catch{
    return [];
  }
}

export function newRun(routine){

  return {
    id:uid(),
    reference:"",
    routineId:routine.id,
    routineName:routine.nome,
    category:routine.categoria,

    steps:routine.etapas.map(step=>({...step})),

    client:"",
    document:"",
    owner:"",
    competency:"",
    due:"",
    notes:"",

    checks:{},
    phase:"draft",

    createdAt:new Date().toISOString(),
    updatedAt:null,
    finishedAt:null
  };
}

export function progress(run){

  const steps=run.steps||[];

  const resolved=steps.filter(step=>{

    const check=run.checks?.[step.id];

    return check?.status==="done" ||
      (
        check?.status==="na" &&
        Boolean(check.note?.trim())
      );
  }).length;

  return {
    resolved,
    total:steps.length,
    percent:steps.length
      ? Math.round(resolved/steps.length*100)
      : 0
  };
}

export function validateRun(run,finish=false){

  if(!run.client?.trim()||!run.owner?.trim()){
    return "Informe cliente e responsável.";
  }

  if(!run.steps?.length){
    return "O procedimento não possui etapas.";
  }

  if(finish){

    const p=progress(run);

    if(p.resolved!==p.total){
      return "Resolva todas as etapas antes de concluir.";
    }

    if(!run.competency?.trim()){
      return "Informe a competência ou referência.";
    }
  }

  return "";
}

export function runText(run){

  const p=progress(run);

  return [
    "REGISTRO DE EXECUÇÃO OPERACIONAL",
    "",
    "Identificador: "+run.id,
    "Procedimento: "+run.routineName,
    "Departamento: "+run.category,
    "Cliente: "+run.client,
    "CPF/CNPJ: "+(run.document||"Não informado"),
    "Responsável informado: "+run.owner,
    "Competência/referência: "+(run.competency||"Não informada"),
    "Prazo interno: "+(run.due||"Não definido"),
    "Situação: "+(
      run.phase==="completed"
        ?"Execução concluída"
        :"Execução em andamento"
    ),
    "Progresso: "+p.resolved+"/"+p.total,
    "",
    ...run.steps.flatMap((step,index)=>{

      const check=run.checks?.[step.id]||{};

      return [
        String(index+1).padStart(2,"0")+". "+step.titulo,
        "Situação: "+(STATUS[check.status]||STATUS.pending),
        "Observação: "+(check.note||"—"),
        ""
      ];
    }),
    "OBSERVAÇÕES GERAIS",
    run.notes||"—",
    "",
    "Registro interno informado pelo operador.",
    "Não constitui assinatura digital ou certificação de conformidade.",
    "",
    "___________________________________",
    "Responsável pela execução",
    "",
    "___________________________________",
    "Responsável pela revisão"
  ].join("\n");
}