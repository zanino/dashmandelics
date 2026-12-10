"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import Chrome from "./components/Chrome";
import { Section, Reveal, SplitTitle, Count, Eyebrow, useSectionInView, EASE } from "./components/primitives";
import { Sparkline, RevenueBars, MarginLine, MixDonut, ChannelStack, Waterfall } from "./components/charts";
import { kpis, alerts, mix, guidance, fmt } from "./data";

const Field = dynamic(() => import("./components/Field"), { ssr: false });

/* --------------------------------------------------------------- */
function Hero() {
  return (
    <Section id="abertura" className="hero">
      <div className="wrap" style={{ justifyContent: "flex-end" }}>
        <Eyebrow n="01">Relatório Financeiro Anual · Exercício encerrado em 31.12.2025</Eyebrow>
        <div className="hero-top" style={{ marginTop: 22 }}>
          <SplitTitle
            as="h1"
            className="hero-title"
            lines={["Crescer", <>com <span className="accent">precisão.</span></>]}
          />
          <Reveal delay={0.35} className="hero-lead">
            <p>
              Receita líquida de <strong>R$ 222,2 milhões</strong>, alta de 19,1% no ano, com expansão de margem
              em todas as linhas de diagnóstico genético.
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.5}>
          <div className="hero-stats">
            <div><div className="k mono">Receita líquida</div><div className="v">R$ <Count value={222.2} delay={0.5} /><small>mi</small></div></div>
            <div><div className="k mono">Crescimento</div><div className="v">+<Count value={19.1} delay={0.6} /><small>%</small></div></div>
            <div><div className="k mono">Margem EBITDA</div><div className="v"><Count value={23.3} delay={0.7} /><small>%</small></div></div>
            <div><div className="k mono">Exames realizados</div><div className="v"><Count value={412} decimals={0} delay={0.8} /><small>mil</small></div></div>
          </div>
        </Reveal>
      </div>
      <div className="scroll-hint mono"><span>Role</span><span className="bar" /></div>
    </Section>
  );
}

/* --------------------------------------------------------------- */
function KpiCard({ k, i }: { k: (typeof kpis)[number]; i: number }) {
  const on = useSectionInView();
  return (
    <Reveal delay={0.15 + i * 0.08} className="card kpi" style={{ ["--rule" as string]: on ? 1 : 0 }}>
      <div className="card-title">
        <span>{k.label}</span>
        <span className="mono">2025</span>
      </div>
      <div className="val">
        <small>R$</small>
        <Count value={k.value} delay={0.25 + i * 0.08} />
        <small className="u">{k.unit}</small>
      </div>
      <div className="row">
        <span>{k.note}</span>
        <span className="delta mono">▲ {fmt(k.delta)}%</span>
      </div>
      <div className="spark"><Sparkline data={k.spark} delay={0.35 + i * 0.1} /></div>
      <div className="row mono" style={{ fontSize: 10, color: "var(--ink-3)", marginTop: 8 }}>
        <span>1T24</span><span>4T25</span>
      </div>
    </Reveal>
  );
}

function Highlights() {
  return (
    <Section id="destaques">
      <div className="wrap center">
        <div className="section-head">
          <div>
            <Eyebrow n="02">Destaques do exercício</Eyebrow>
            <SplitTitle lines={["Quatro indicadores,", <em key="e">uma trajetória.</em>]} />
          </div>
          <Reveal delay={0.2}><p>Todos os indicadores-chave cresceram acima de dois dígitos, com o EBITDA avançando mais rápido que a receita.</p></Reveal>
        </div>
        <div className="kpi-grid">
          {kpis.map((k, i) => <KpiCard key={k.label} k={k} i={i} />)}
        </div>
        <div className="alerts">
          {alerts.map((a, i) => (
            <Reveal key={a.title} delay={0.55 + i * 0.1} className="card alert">
              <span className={`badge mono ${a.level}`}>
                {a.level === "meta" ? "▲" : a.level === "atencao" ? "!" : "◆"} {a.tag}
              </span>
              <div>
                <h4>{a.title}</h4>
                <p>{a.detail}</p>
              </div>
              {a.level === "atencao" && <span className="pulse" aria-hidden />}
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* --------------------------------------------------------------- */
function Revenue() {
  return (
    <Section id="receita">
      <div className="wrap">
        <div className="section-head">
          <div>
            <Eyebrow n="03">Receita e rentabilidade</Eyebrow>
            <SplitTitle lines={["Todo trimestre acima", <em key="e">do anterior.</em>]} />
          </div>
          <Reveal delay={0.2}><p>Volume de exames +24% e ganho de escala no sequenciamento elevaram a margem EBITDA acima da meta no segundo semestre.</p></Reveal>
        </div>
        <div className="grid-2">
          <Reveal delay={0.1} className="card" style={{ display: "flex", flexDirection: "column" }}>
            <div className="card-title" style={{ marginBottom: 12 }}>
              <span>Receita líquida trimestral · R$ milhões</span>
              <div className="legend">
                <span><i style={{ background: "#2E2C2A" }} />2024</span>
                <span><i style={{ background: "linear-gradient(#FFAE73,#B33C00)" }} />2025</span>
              </div>
            </div>
            <RevenueBars />
          </Reveal>
          <div className="col">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Reveal delay={0.2} className="card big-stat">
                <div className="card-title"><span>Crescimento anual</span></div>
                <div className="n o">+<Count value={19.1} delay={0.3} />%</div>
                <p>R$ 186,5 → 222,2 mi</p>
              </Reveal>
              <Reveal delay={0.28} className="card big-stat">
                <div className="card-title"><span>Margem bruta</span></div>
                <div className="n"><Count value={54.6} delay={0.4} />%</div>
                <p>+1,8 p.p. vs. 2024</p>
              </Reveal>
            </div>
            <Reveal delay={0.36} className="card" style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <div className="card-title" style={{ marginBottom: 8 }}>
                <span>Margem EBITDA trimestral</span>
                <span className="mono">%</span>
              </div>
              <MarginLine />
            </Reveal>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* --------------------------------------------------------------- */
function Composition() {
  const on = useSectionInView();
  const [active, setActive] = useState<number | null>(null);
  const total = mix.reduce((s, m) => s + m.value, 0);
  return (
    <>
      <div className="section-head">
        <div>
          <Eyebrow n="04">Composição da receita</Eyebrow>
          <SplitTitle lines={["Exoma e genoma", <em key="e">lideram o mix.</em>]} />
        </div>
        <Reveal delay={0.2}><p>As linhas de maior complexidade representam 65% da receita e sustentam o ticket médio crescente.</p></Reveal>
      </div>
      <div className="grid-2" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <Reveal delay={0.1} className="card" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 24, alignItems: "center" }}>
          <MixDonut active={active} setActive={setActive} />
          <div className="mix-list">
            <div className="card-title" style={{ marginBottom: 6 }}><span>Por linha de negócio</span><span className="mono">R$ mi</span></div>
            {mix.map((m, i) => (
              <div
                key={m.name}
                className="mix-row"
                style={{ opacity: active === null || active === i ? 1 : 0.4 }}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              >
                <i style={{ background: m.color }} />
                <span>{m.name}</span>
                <span className="v">{fmt(m.value)}</span>
                <span className="p mono">{fmt((m.value / total) * 100, 0)}%</span>
                <span className="bar">
                  <motion.b
                    style={{ background: m.color, width: `${(m.value / mix[0].value) * 100}%` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: on ? 1 : 0 }}
                    transition={{ duration: 1, delay: on ? 0.5 + i * 0.1 : 0, ease: EASE }}
                  />
                </span>
              </div>
            ))}
          </div>
        </Reveal>
        <div className="col">
          <Reveal delay={0.2} className="card">
            <div className="card-title"><span>Receita por canal</span><span className="mono">% do total</span></div>
            <ChannelStack />
          </Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, flex: 1 }}>
            <Reveal delay={0.3} className="card big-stat">
              <div className="card-title"><span>Ticket médio</span></div>
              <div className="n">R$ <Count value={539} decimals={0} delay={0.4} /></div>
              <p>−3,9% com maior peso de painéis</p>
            </Reveal>
            <Reveal delay={0.38} className="card big-stat">
              <div className="card-title"><span>Clientes B2B ativos</span></div>
              <div className="n o"><Count value={1284} decimals={0} delay={0.5} /></div>
              <p>+212 hospitais e laboratórios</p>
            </Reveal>
          </div>
        </div>
      </div>
    </>
  );
}

/* --------------------------------------------------------------- */
function Result() {
  return (
    <Section id="resultado">
      <div className="wrap">
        <div className="section-head">
          <div>
            <Eyebrow n="05">Resultado e perspectivas</Eyebrow>
            <SplitTitle lines={["Da receita ao lucro:", <em key="e">12,8% de margem líquida.</em>]} />
          </div>
          <Reveal delay={0.2}><p>Demonstração do resultado simplificada e guidance aprovado pelo conselho para o exercício de 2026.</p></Reveal>
        </div>
        <div className="grid-2">
          <Reveal delay={0.1} className="card" style={{ display: "flex", flexDirection: "column" }}>
            <div className="card-title" style={{ marginBottom: 8 }}>
              <span>DRE 2025 em cascata · R$ milhões</span>
              <div className="legend">
                <span><i style={{ background: "linear-gradient(#FF7F2E,#B33C00)" }} />Subtotal</span>
                <span><i style={{ background: "#2E2C2A", outline: "1px solid rgba(255,90,0,.55)" }} />Redução</span>
                <span><i style={{ background: "#FFDCC2" }} />Adição</span>
              </div>
            </div>
            <Waterfall />
          </Reveal>
          <Reveal delay={0.25} className="card guide" style={{ display: "flex", flexDirection: "column" }}>
            <div className="card-title" style={{ marginBottom: 4 }}><span>Guidance 2026</span><span className="mono">Aprovado</span></div>
            {guidance.map((g, i) => (
              <Reveal key={g.label} delay={0.45 + i * 0.1} y={12} className="guide-row">
                <span className="l">{g.label}</span>
                <span className="v">{g.value}</span>
                <span className="s">{g.sub}</span>
              </Reveal>
            ))}
            <div style={{ marginTop: "auto", paddingTop: 14, borderTop: "1px solid var(--line)", fontSize: 12, color: "var(--ink-2)", lineHeight: 1.5 }}>
              Dívida líquida / EBITDA de <b style={{ color: "var(--ink)", fontWeight: 500 }}>−0,4x</b>: posição de caixa líquido de R$ 21,7 mi.
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.6} className="foot mono">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Mendelics" />
          <span>Dados ilustrativos · modelo de layout · valores em R$ milhões</span>
        </Reveal>
      </div>
    </Section>
  );
}

export default function Page() {
  return (
    <main>
      <Field />
      <Chrome />
      <Hero />
      <Highlights />
      <Revenue />
      <Section id="composicao"><div className="wrap"><Composition /></div></Section>
      <Result />
    </main>
  );
}
