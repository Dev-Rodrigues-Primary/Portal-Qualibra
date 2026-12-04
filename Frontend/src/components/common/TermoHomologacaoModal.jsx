
import React,{
  useState,useEffect,useRef
} from "react";

import {createPortal} from "react-dom";
import {useLocation} from "react-router-dom";

import {
  ShieldCheck,
  ArrowRight,
  AlertTriangle,
  Lock,
  Cookie
} from "lucide-react";

import {QualibraLogo} from "./QualibraLogo";

import "./termo-homologacao.css";

const STORAGE_KEY=
  "qualibra.termo.homologacao.sessao.v4";

function accepted(){

  try{
    return sessionStorage.getItem(STORAGE_KEY)==="true";
  }catch{
    return false;
  }
}

function HomologacaoDialog({onAccept}){

  const [checked,setChecked]=useState(false);
  const dialog=useRef(null);

  useEffect(()=>{

    const element=dialog.current;

    if(!element)return;

    const previousOverflow=
      document.body.style.overflow;

    if(!element.open){
      element.showModal();
    }

    document.body.style.overflow="hidden";

    return ()=>{

      if(element.open){
        element.close();
      }

      document.body.style.overflow=
        previousOverflow;
    };

  },[]);

  function confirm(){

    if(!checked)return;

    try{

      sessionStorage.setItem(
        STORAGE_KEY,
        "true"
      );

    }catch{}

    onAccept();
  }

  return createPortal(

    <dialog
      ref={dialog}
      className="qh-dialog"
      aria-labelledby="qh-title"
      onCancel={event=>event.preventDefault()}
    >

      <div className="qh-container">

        <header className="qh-header">

          <QualibraLogo
            size="md"
            showText={true}
          />

          <span className="qh-session">

            <Lock size={13}/>

            SESSÃO DE HOMOLOGAÇÃO

          </span>

        </header>

        <div className="qh-body">

          <div className="qh-heading">

            <ShieldCheck size={24}/>

            <h2 id="qh-title">
              Termo de Ciência, Limitação de Finalidade &amp; Privacidade
            </h2>

          </div>

          <p className="qh-introduction">

            Este portal é uma ferramenta interna de apoio operacional
            do <b>Grupo Qualibra Contabilidade</b>, destinada
            à realização de procedimentos auxiliares e simulações
            preliminares. Sua utilização nesta sessão exige
            a concordância com as condições abaixo:

          </p>

          <section className="qh-clause">

            <h3>
              1. Natureza Auxiliar e Caráter Orientativo:
            </h3>

            <p>

              Os cálculos, memórias de apuração, projeções tributárias
              e minutas geradas possuem <b>finalidade estritamente
              orientativa e preliminar.</b> Os resultados não
              substituem a legislação vigente, as fontes oficiais,
              os sistemas governamentais ou a análise técnica
              individual do profissional contábil responsável.

            </p>

          </section>

          <section className="qh-clause">

            <h3>
              2. Dever Obrigatório de Conferência e Validação Profissional:
            </h3>

            <p>

              O analista deverá obrigatoriamente conferir os dados
              informados, as premissas adotadas e os resultados
              apresentados antes de utilizá-los em lançamentos
              contábeis, apurações fiscais, rescisões trabalhistas
              ou recolhimentos. É indispensável a validação nos
              sistemas pertinentes, incluindo Domínio Sistemas,
              PGDAS-D, DCTFWeb, eSocial e FGTS Digital,
              conforme aplicável.

            </p>

          </section>

          <section className="qh-clause">

            <h3>
              3. Limitações Técnicas e Atualizações Normativas:
            </h3>

            <p>

              Embora sejam adotados controles de qualidade,
              as ferramentas encontram-se em fase de homologação
              e <b>podem apresentar erros de cálculo ou divergências
              nos resultados.</b> As simulações dependem da correção
              dos dados inseridos e de interpretações normativas
              que podem divergir de entendimentos fazendários
              específicos. Quaisquer inconsistências identificadas
              deverão ser comunicadas à equipe de desenvolvimento.

            </p>

          </section>

          <section className="qh-clause qh-warning">

            <h3>

              <AlertTriangle size={16}/>

              4. Proibição Expressa de Uso Operacional Direto sem Auditoria:

            </h3>

            <p>

              O usuário <b>não deverá utilizar resultados não validados
              como fundamento exclusivo para operações com efeitos
              fiscais, contábeis, trabalhistas ou financeiros
              definitivos.</b> A conferência técnica dos lançamentos
              e da emissão de guias deverá ser realizada pelo
              profissional habilitado responsável pela respectiva
              escrituração.

            </p>

          </section>

          <section className="qh-clause qh-privacy">

            <h3>

              <Cookie size={16}/>

              5. Transparência de Dados e Armazenamento
              (LGPD - Lei nº 13.709/18):

            </h3>

            <p>

              O Portal utiliza recursos técnicos de
              <b> armazenamento local no navegador
              (LocalStorage / SessionStorage)</b> para fins
              funcionais, como preferências, listas de verificação
              e progresso da apresentação. Determinados módulos
              utilizam armazenamento no servidor e serviços
              externos necessários ao funcionamento de suas
              funcionalidades, conforme as respectivas
              condições de utilização. Os dados devem ser
              tratados de acordo com sua finalidade e com
              as orientações internas de privacidade.

            </p>

          </section>

        </div>

        <footer className="qh-footer">

          <label className="qh-acknowledgement">

            <input
              type="checkbox"
              checked={checked}
              onChange={event=>
                setChecked(event.target.checked)
              }
            />

            <span>

              Declaro ciência de que este ambiente é de
              homologação interna, comprometo-me a auditar
              os cálculos nos sistemas oficiais antes de
              qualquer uso e estou ciente das condições
              de tratamento e armazenamento de dados.

            </span>

          </label>

          <button
            type="button"
            className="qh-confirm"
            disabled={!checked}
            onClick={confirm}
          >

            Confirmar Ciência para Esta Sessão

            <ArrowRight size={18}/>

          </button>

        </footer>

      </div>

    </dialog>,

    document.body
  );
}

export function TermoHomologacaoModal(){

  const location=useLocation();

  const [confirmed,setConfirmed]=useState(accepted);

  const route=location.pathname
    .replace(/\/+$/,"")||"/";

  const freeRoute=
    route==="/"||
    route==="/estamos-aqui"||
    route.startsWith("/estamos-aqui/");

  if(freeRoute||confirmed)return null;

  return (

    <HomologacaoDialog
      onAccept={()=>setConfirmed(true)}
    />

  );
}

export default TermoHomologacaoModal;
