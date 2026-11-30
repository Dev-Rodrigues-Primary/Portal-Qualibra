import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calculator,
  HeartHandshake,
  CheckSquare,
  Layers,
  Globe,
  Server,
  ArrowUpRight,
  ArrowRight,
  LayoutGrid,
  Users,
  Lightbulb,
  FastForward
} from 'lucide-react';

const environments = [
  {
    id: 'accounting',
    title: 'Contabilidade',
    subtitle: 'Fiscal e tributário',
    route: '/dashboard',
    color: '#d97706',
    Icon: Calculator,
    x: 50,
    y: 9,
    delay: 1.10,
    line: 'M480 190 Q480 100 500 51',
    facet: 'M360 88 L586 232 L586 505 Z'
  },
  {
    id: 'support',
    title: 'Estamos Aqui',
    subtitle: 'Escuta e acolhimento',
    route: '/estamos-aqui',
    color: '#dc2626',
    Icon: HeartHandshake,
    x: 81,
    y: 32,
    delay: 1.48,
    line: 'M610 240 Q680 182 810 182',
    facet: 'M586 232 L838 359 L838 466 L586 592 Z'
  },
  {
    id: 'processes',
    title: 'Processos',
    subtitle: 'POPs e checklists',
    route: '/checklists',
    color: '#9333ea',
    Icon: CheckSquare,
    x: 81,
    y: 72,
    delay: 1.86,
    line: 'M610 335 Q690 410 810 410',
    facet: 'M838 466 L838 735 L744 788 L512 638 Z'
  },
  {
    id: 'management',
    title: 'QualiFynance',
    subtitle: 'Financeiro e cobrancas',
    route: '/qualifynance',
    color: '#2563eb',
    Icon: Layers,
    x: 50,
    y: 91,
    delay: 2.24,
    line: 'M500 414 Q500 455 500 519',
    facet: 'M512 638 L744 788 L511 927 L433 878 L433 591 Z'
  },
  {
    id: 'systems',
    title: 'Sistemas',
    subtitle: 'Acessos governamentais',
    route: '/sistemas',
    color: '#0891b2',
    Icon: Globe,
    x: 19,
    y: 72,
    delay: 2.62,
    line: 'M390 335 Q310 410 190 410',
    facet: 'M184 638 L433 510 L433 878 L184 738 Z'
  },
  {
    id: 'technology',
    title: 'T.I.',
    subtitle: 'Tecnologia e infraestrutura',
    route: '/ti',
    color: '#16a34a',
    Icon: Server,
    x: 19,
    y: 32,
    delay: 3.00,
    line: 'M390 240 Q310 182 190 182',
    facet: 'M184 359 L397 237 L518 462 L184 638 Z'
  }
];

export function IntroPage() {
  const stageRef = useRef(null);
  const sceneRef = useRef(null);

  const [active, setActive] = useState(null);
  const [skip, setSkip] = useState(false);

  const selected = environments.find(
    item => item.id === active
  );

  const accent = selected?.color || '#a5b4fc';

  const moveScene = (event) => {
    const stage = stageRef.current;
    const scene = sceneRef.current;

    if (!stage || !scene) return;

    if (
      !window.matchMedia('(pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;

    const rect = stage.getBoundingClientRect();

    const x = Math.max(-1, Math.min(
      1,
      (event.clientX - rect.left - rect.width / 2) /
      (rect.width / 2)
    ));

    const y = Math.max(-1, Math.min(
      1,
      (event.clientY - rect.top - rect.height / 2) /
      (rect.height / 2)
    ));

    scene.style.setProperty('--rx', `${-y * 8}deg`);
    scene.style.setProperty('--ry', `${x * 10}deg`);
    scene.style.setProperty('--px', `${x * 9}px`);
    scene.style.setProperty('--py', `${y * 9}px`);
  };

  const resetScene = () => {
    const scene = sceneRef.current;
    if (!scene) return;

    scene.style.setProperty('--rx', '0deg');
    scene.style.setProperty('--ry', '0deg');
    scene.style.setProperty('--px', '0px');
    scene.style.setProperty('--py', '0px');
  };

  return (
    <section
      className="qp-gateway"
      data-skip={skip ? 'true' : 'false'}
      style={{ '--active-color': accent }}
    >
      <div className="qp-ambient-light" aria-hidden="true" />

      <button
        type="button"
        className="qp-skip"
        onClick={() => setSkip(true)}
        hidden={skip}
      >
        <FastForward size={14} />
        Pular animação
      </button>

      <header className="qp-intro-heading">
        <span className="qp-eyebrow">
          GRUPO QUALIBRA
        </span>

        <h1>
          Um portal. <span>Infinitas possibilidades.</span>
        </h1>

        <p>
          Conectando pessoas, conhecimento e tecnologia.
        </p>
      </header>

      <div
        ref={stageRef}
        className="qp-stage"
        onPointerMove={moveScene}
        onPointerLeave={resetScene}
      >
        <div className="qp-scene" ref={sceneRef}>

          <div className="qp-orbit qp-orbit-outer" />
          <div className="qp-orbit qp-orbit-inner" />

          <div className="qp-core">
            <div className="qp-core-entry">
              <div className="qp-core-halo" />

              <div className="qp-spin">
                <svg
                  className="qp-logo"
                  viewBox="0 0 1024 1024"
                  role="img"
                  aria-label="Logo Grupo Qualibra"
                >
                  <defs>
                    <clipPath id="qp-logo-outline">
                      <path d="
                        M360 88
                        L838 359
                        L838 735
                        L511 927
                        L184 738
                        L184 359
                        L397 237
                        L518 462
                        L434 510
                        L434 590
                        L512 638
                        L586 592
                        L586 505 Z
                      " />
                    </clipPath>
                  </defs>

                  <g clipPath="url(#qp-logo-outline)">
                    <image
                      href="/logo.png"
                      width="1024"
                      height="1024"
                    />

                    {environments.map(item => (
                      <path
                        key={item.id}
                        d={item.facet}
                        fill={item.color}
                        className={
                          active === item.id
                            ? 'qp-facet qp-facet-active'
                            : 'qp-facet'
                        }
                      />
                    ))}
                  </g>
                </svg>
              </div>
            </div>
          </div>

          <svg
            className="qp-connections"
            viewBox="0 0 1000 570"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {environments.map(item => (
              <path
                key={item.id}
                d={item.line}
                pathLength="1"
                fill="none"
                stroke={item.color}
                className={
                  active === item.id
                    ? 'qp-connection qp-connection-active'
                    : 'qp-connection'
                }
                style={{ '--delay': `${item.delay}s` }}
              />
            ))}
          </svg>

          <nav
            className="qp-environments"
            aria-label="Ambientes do Portal Qualibra"
          >
            {environments.map(item => {
              const Icon = item.Icon;

              return (
                <Link
                  key={item.id}
                  to={item.route}
                  className="qp-node"
                  style={{
                    '--tone': item.color,
                    '--x': `${item.x}%`,
                    '--y': `${item.y}%`,
                    '--delay': `${item.delay}s`
                  }}
                  onMouseEnter={() => setActive(item.id)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(item.id)}
                  onBlur={() => setActive(null)}
                >
                  <span className="qp-node-inner">
                    <span className="qp-node-icon">
                      <Icon size={20} strokeWidth={1.7} />
                    </span>

                    <span className="qp-node-text">
                      <strong>{item.title}</strong>
                      <small>{item.subtitle}</small>
                    </span>

                    <ArrowUpRight
                      className="qp-node-arrow"
                      size={15}
                    />
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="qp-gateway-footer">
        <div className="qp-quick-links">
          <Link to="/em-construcao?modulo=dp">
            <Users size={15} />
            Departamento Pessoal
          </Link>

          <Link to="/ideias">
            <Lightbulb size={15} />
            Enviar ideias
          </Link>

          <Link
            to="/dashboard"
            className="qp-primary-link"
          >
            <LayoutGrid size={16} />
            Todas as ferramentas
            <ArrowRight size={15} />
          </Link>
        </div>

        <p>
          Portal Qualibra
          <span> / </span>
          Ambiente de trabalho
        </p>
      </div>
    </section>
  );
}

export default IntroPage;