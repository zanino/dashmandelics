"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";
import { EASE, useSectionInView } from "./primitives";
import { fmt, quarters, revenue, ebitdaMargin, mix, waterfall, channels } from "../data";

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/** Barra com topo arredondado (4px) e base reta no eixo. */
function barPath(x: number, y: number, w: number, h: number, r = 4) {
  if (h <= 0) return "";
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`;
}

type Tip = { x: number; y: number; title: string; rows: [string, string][] } | null;

function Tooltip({ tip }: { tip: Tip }) {
  if (!tip) return null;
  return (
    <div className="tip" style={{ left: tip.x, top: tip.y }}>
      <div className="t mono">{tip.title}</div>
      {tip.rows.map(([k, v]) => (
        <div className="r" key={k}>
          <span>{k}</span>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sparkline                                                           */
/* ------------------------------------------------------------------ */
export function Sparkline({ data, delay = 0 }: { data: number[]; delay?: number }) {
  const on = useSectionInView();
  const id = useId().replace(/:/g, "");
  const W = 200, H = 56;
  const min = Math.min(...data) * 0.92, max = Math.max(...data) * 1.02;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - ((v - min) / (max - min)) * H] as const);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="spark" style={{ width: "100%", display: "block" }}>
      <defs>
        <linearGradient id={`sa${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF5A00" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FF5A00" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`sl${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5E2200" />
          <stop offset="50%" stopColor="#B33C00" />
          <stop offset="100%" stopColor="#FFAE73" />
        </linearGradient>
      </defs>
      <line x1={W / 2} x2={W / 2} y1={0} y2={H} stroke="rgba(255,255,255,0.08)" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
      <motion.path
        d={area}
        fill={`url(#sa${id})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: on ? 1 : 0 }}
        transition={{ duration: 1, delay: on ? delay + 0.6 : 0 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke={`url(#sl${id})`}
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: on ? 1 : 0 }}
        transition={{ duration: 1.4, delay: on ? delay : 0, ease: EASE }}
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Receita trimestral — barras agrupadas                               */
/* ------------------------------------------------------------------ */
export function RevenueBars() {
  const on = useSectionInView();
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  const [tip, setTip] = useState<Tip>(null);
  const [hover, setHover] = useState<number | null>(null);
  const pad = { t: 24, r: 0, b: 28, l: 36 };
  const iw = Math.max(0, w - pad.l - pad.r), ih = Math.max(0, h - pad.t - pad.b);
  const max = 70;
  const ticks = [0, 20, 40, 60];
  const group = iw / quarters.length;
  const bw = Math.min(44, group * 0.26);
  const y = (v: number) => pad.t + ih - (v / max) * ih;

  return (
    <div className="chart" ref={ref} style={{ flex: 1, minHeight: 200 }} onMouseLeave={() => { setTip(null); setHover(null); }}>
      {w > 0 && (
        <svg width={w} height={h}>
          <defs>
            <linearGradient id="barO" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFAE73" />
              <stop offset="45%" stopColor="#FF5A00" />
              <stop offset="100%" stopColor="#B33C00" />
            </linearGradient>
          </defs>
          <g className="axis">
            {ticks.map((t) => (
              <g key={t}>
                <line className="gridline" x1={pad.l} x2={w} y1={y(t)} y2={y(t)} />
                <text x={0} y={y(t) + 4}>{t}</text>
              </g>
            ))}
          </g>
          {quarters.map((q, i) => {
            const cx = pad.l + group * i + group / 2;
            const a = revenue.prev[i], b = revenue.curr[i];
            const dim = hover !== null && hover !== i ? 0.35 : 1;
            return (
              <g key={q} style={{ opacity: dim, transition: "opacity .3s" }}>
                <motion.path
                  d={barPath(cx - bw - 1, y(a), bw, pad.t + ih - y(a))}
                  fill="#2E2C2A"
                  style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: on ? 1 : 0 }}
                  transition={{ duration: 1, delay: on ? 0.2 + i * 0.1 : 0, ease: EASE }}
                />
                <motion.path
                  d={barPath(cx + 1, y(b), bw, pad.t + ih - y(b))}
                  fill="url(#barO)"
                  style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: on ? 1 : 0 }}
                  transition={{ duration: 1.1, delay: on ? 0.3 + i * 0.1 : 0, ease: EASE }}
                />
                <motion.text
                  x={cx + 1 + bw / 2}
                  y={y(b) - 8}
                  textAnchor="middle"
                  fill="#F4F2EF"
                  fontSize={12}
                  fontWeight={500}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: on ? 1 : 0 }}
                  transition={{ delay: on ? 0.9 + i * 0.1 : 0 }}
                >
                  {fmt(b)}
                </motion.text>
                <text className="axis" x={cx} y={h - 6} textAnchor="middle" fill="#6b6864" fontSize={11} fontFamily="var(--font-mono)">
                  {q}
                </text>
                <rect
                  x={cx - group / 2}
                  y={pad.t}
                  width={group}
                  height={ih}
                  fill="transparent"
                  onMouseEnter={() => {
                    setHover(i);
                    setTip({
                      x: cx, y: y(Math.max(a, b)) - 8, title: `${q} · 2025 vs 2024`,
                      rows: [["2025", `R$ ${fmt(b)} mi`], ["2024", `R$ ${fmt(a)} mi`], ["Var.", `+${fmt((b / a - 1) * 100)}%`]],
                    });
                  }}
                />
              </g>
            );
          })}
        </svg>
      )}
      <Tooltip tip={tip} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Margem EBITDA — linha com meta                                      */
/* ------------------------------------------------------------------ */
export function MarginLine() {
  const on = useSectionInView();
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  const [hi, setHi] = useState<number | null>(null);
  const { values, labels, target } = ebitdaMargin;
  const pad = { t: 16, r: 8, b: 22, l: 30 };
  const iw = Math.max(0, w - pad.l - pad.r), ih = Math.max(0, h - pad.t - pad.b);
  const lo = 20, top = 26;
  const x = (i: number) => pad.l + (i / (values.length - 1)) * iw;
  const y = (v: number) => pad.t + ih - ((v - lo) / (top - lo)) * ih;
  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  const area = `${line} L${x(values.length - 1)},${pad.t + ih} L${x(0)},${pad.t + ih} Z`;

  return (
    <div className="chart" ref={ref} style={{ flex: 1, minHeight: 120 }} onMouseLeave={() => setHi(null)}>
      {w > 0 && (
        <svg width={w} height={h}>
          <defs>
            <linearGradient id="mArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF5A00" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#FF5A00" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g className="axis">
            {[20, 23, 26].map((t) => (
              <g key={t}>
                <line className="gridline" x1={pad.l} x2={w} y1={y(t)} y2={y(t)} />
                <text x={0} y={y(t) + 4}>{t}%</text>
              </g>
            ))}
            {labels.map((l, i) => (i % 2 === 0 || i === labels.length - 1 ? (
              <text key={l} x={x(i)} y={h - 4} textAnchor="middle">{l}</text>
            ) : null))}
          </g>
          <line x1={pad.l} x2={w} y1={y(target)} y2={y(target)} stroke="#FFAE73" strokeDasharray="4 4" strokeWidth={1} opacity={0.7} />
          <text x={w - 2} y={y(target) - 6} textAnchor="end" fill="#FFAE73" fontSize={10} fontFamily="var(--font-mono)">META 23%</text>
          <motion.path d={area} fill="url(#mArea)" initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 1, delay: on ? 0.9 : 0 }} />
          <motion.path
            d={line}
            fill="none"
            stroke="#FF5A00"
            strokeWidth={2}
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: on ? 1 : 0 }}
            transition={{ duration: 1.6, delay: on ? 0.4 : 0, ease: EASE }}
          />
          {hi !== null && <line x1={x(hi)} x2={x(hi)} y1={pad.t} y2={pad.t + ih} stroke="rgba(255,255,255,0.25)" />}
          {values.map((v, i) => (
            <motion.circle
              key={i}
              cx={x(i)}
              cy={y(v)}
              r={hi === i ? 5 : i === values.length - 1 ? 4.5 : 3}
              fill={i === values.length - 1 || hi === i ? "#FF5A00" : "#090909"}
              stroke="#FF5A00"
              strokeWidth={2}
              initial={{ opacity: 0 }}
              animate={{ opacity: on ? 1 : 0 }}
              transition={{ delay: on ? 0.4 + (i / values.length) * 1.4 : 0 }}
            />
          ))}
          {values.map((_, i) => (
            <rect key={`h${i}`} x={x(i) - iw / values.length / 2} y={0} width={iw / values.length} height={h} fill="transparent" onMouseEnter={() => setHi(i)} />
          ))}
        </svg>
      )}
      {hi !== null && (
        <div className="tip" style={{ left: x(hi), top: y(values[hi]) }}>
          <div className="t mono">{labels[hi]}</div>
          <div className="r"><span>Margem EBITDA</span><b>{fmt(values[hi])}%</b></div>
          <div className="r"><span>vs. meta</span><b>{values[hi] >= target ? "+" : ""}{fmt(values[hi] - target)} p.p.</b></div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Donut — mix por linha de negócio                                    */
/* ------------------------------------------------------------------ */
export function MixDonut({ active, setActive }: { active: number | null; setActive: (i: number | null) => void }) {
  const on = useSectionInView();
  const total = mix.reduce((s, m) => s + m.value, 0);
  const R = 120, SW = 30, C = 2 * Math.PI * R, GAP = 3;
  let acc = 0;
  const shown = active === null ? null : mix[active];
  return (
    <div className="chart" style={{ aspectRatio: "1", maxWidth: 340, width: "100%", margin: "0 auto" }}>
      <svg viewBox="0 0 300 300">
        <circle cx={150} cy={150} r={R} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={SW} />
        <g transform="rotate(-90 150 150)">
          {mix.map((m, i) => {
            const len = (m.value / total) * C;
            const off = acc;
            acc += len;
            return (
              <motion.circle
                key={m.name}
                cx={150}
                cy={150}
                r={R}
                fill="none"
                stroke={m.color}
                strokeWidth={active === i ? SW + 8 : SW}
                strokeDashoffset={-off}
                initial={{ strokeDasharray: `0 ${C}` }}
                animate={{
                  strokeDasharray: on ? `${len - GAP} ${C}` : `0 ${C}`,
                  opacity: active === null || active === i ? 1 : 0.3,
                }}
                transition={{ duration: 1, delay: on ? 0.3 + i * 0.12 : 0, ease: EASE }}
                style={{ cursor: "pointer", transition: "stroke-width .3s" }}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              />
            );
          })}
        </g>
        <text x={150} y={134} textAnchor="middle" fill="#6b6864" fontSize={10} letterSpacing="0.12em" fontFamily="var(--font-mono)">
          {shown ? shown.name.toUpperCase() : "RECEITA LÍQUIDA"}
        </text>
        <text x={150} y={170} textAnchor="middle" fill="#F4F2EF" fontSize={34} fontWeight={500} letterSpacing="-0.03em">
          {fmt(shown ? shown.value : total)}
        </text>
        <text x={150} y={192} textAnchor="middle" fill="#a3a09b" fontSize={11}>
          {shown ? `${fmt((shown.value / total) * 100)}% do total` : "R$ milhões"}
        </text>
      </svg>
    </div>
  );
}

export function ChannelStack() {
  const on = useSectionInView();
  return (
    <>
      <div className="stack">
        {channels.map((c, i) => (
          <motion.div
            key={c.name}
            style={{ width: `${c.pct}%`, background: c.color }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: on ? 1 : 0 }}
            transition={{ duration: 0.9, delay: on ? 0.5 + i * 0.15 : 0, ease: EASE }}
          >
            {c.pct}%
          </motion.div>
        ))}
      </div>
      <div className="stack-lbl">
        {channels.map((c) => (
          <span key={c.name} style={{ width: `${c.pct}%` }}>{c.name}</span>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Cascata — da receita ao lucro                                       */
/* ------------------------------------------------------------------ */
export function Waterfall() {
  const on = useSectionInView();
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  const [tip, setTip] = useState<Tip>(null);
  const pad = { t: 26, b: 30, l: 0, r: 0 };
  const iw = w - pad.l - pad.r, ih = Math.max(0, h - pad.t - pad.b);
  const max = 240;
  const y = (v: number) => pad.t + ih - (v / max) * ih;
  const step = iw / waterfall.length;
  const bw = Math.min(56, step * 0.58);

  let running = 0;
  const bars = waterfall.map((d) => {
    let from: number, to: number;
    if (d.kind === "total") { from = 0; to = d.value; running = d.value; }
    else { from = running; to = running + d.value; running = to; }
    return { ...d, lo: Math.min(from, to), hi: Math.max(from, to), end: to };
  });

  return (
    <div className="chart" ref={ref} style={{ flex: 1, minHeight: 220 }} onMouseLeave={() => setTip(null)}>
      {w > 0 && (
        <svg width={w} height={h}>
          <defs>
            <linearGradient id="wfT" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF7F2E" />
              <stop offset="100%" stopColor="#B33C00" />
            </linearGradient>
          </defs>
          <line className="gridline" x1={0} x2={w} y1={y(0)} y2={y(0)} style={{ stroke: "rgba(255,255,255,0.18)" }} />
          {bars.map((b, i) => {
            const cx = pad.l + step * i + step / 2;
            const top = y(b.hi), height = y(b.lo) - y(b.hi);
            const fill = b.kind === "total" ? "url(#wfT)" : b.kind === "pos" ? "#FFDCC2" : "#2E2C2A";
            const next = bars[i + 1];
            return (
              <g key={b.label}>
                {next && (
                  <motion.line
                    x1={cx + bw / 2} x2={cx + step - bw / 2} y1={y(b.end)} y2={y(b.end)}
                    stroke="rgba(255,255,255,0.25)" strokeDasharray="2 3"
                    initial={{ opacity: 0 }} animate={{ opacity: on ? 1 : 0 }}
                    transition={{ delay: on ? 0.5 + i * 0.12 : 0 }}
                  />
                )}
                <motion.path
                  d={b.kind === "total" ? barPath(cx - bw / 2, top, bw, height) : `M${cx - bw / 2},${top} h${bw} v${height} h${-bw} Z`}
                  fill={fill}
                  stroke={b.kind === "neg" ? "rgba(255,90,0,0.55)" : "none"}
                  strokeWidth={1}
                  style={{ transformBox: "fill-box", transformOrigin: b.kind === "neg" ? "50% 0%" : "50% 100%" }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: on ? 1 : 0 }}
                  transition={{ duration: 0.8, delay: on ? 0.25 + i * 0.12 : 0, ease: EASE }}
                  onMouseEnter={() => setTip({
                    x: cx, y: top - 4, title: b.label,
                    rows: [["Valor", `${b.value > 0 && b.kind !== "total" ? "+" : ""}R$ ${fmt(b.value)} mi`], ["% receita", `${fmt((Math.abs(b.value) / 222.2) * 100)}%`]],
                  })}
                />
                <motion.text
                  x={cx} y={top - 8} textAnchor="middle" fontSize={12} fontWeight={500}
                  fill={b.kind === "total" ? "#F4F2EF" : "#a3a09b"}
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: on ? 1 : 0, y: 0 }}
                  transition={{ delay: on ? 0.7 + i * 0.12 : 0 }}
                >
                  {b.kind === "total" ? fmt(b.value) : `${b.value > 0 ? "+" : "−"}${fmt(Math.abs(b.value))}`}
                </motion.text>
                <text x={cx} y={h - 8} textAnchor="middle" fontSize={10} fill={b.kind === "total" ? "#F4F2EF" : "#6b6864"} fontFamily="var(--font-mono)">
                  {b.label}
                </text>
              </g>
            );
          })}
        </svg>
      )}
      <Tooltip tip={tip} />
    </div>
  );
}
