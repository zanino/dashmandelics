"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { animate, motion, useInView } from "motion/react";
import { fmt } from "../data";

export const EASE = [0.22, 1, 0.36, 1] as const;

const InViewCtx = createContext(false);
export const useSectionInView = () => useContext(InViewCtx);

export function Section({ id, className = "", children }: { id: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.55 });
  return (
    <section id={id} ref={ref} className={`section ${className}`} data-section>
      <InViewCtx.Provider value={inView}>{children}</InViewCtx.Provider>
    </section>
  );
}

/** Entrada de elemento amarrada à visibilidade da seção (reanima ao voltar). */
export function Reveal({
  children, delay = 0, y = 28, className, style,
}: { children: ReactNode; delay?: number; y?: number; className?: string; style?: CSSProperties }) {
  const on = useSectionInView();
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      animate={on ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.9, delay: on ? delay : 0, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Título em linhas que sobem de uma máscara. */
export function SplitTitle({ lines, className = "h2", delay = 0, as = "h2" }: { lines: ReactNode[]; className?: string; delay?: number; as?: "h1" | "h2" }) {
  const on = useSectionInView();
  const Tag = as;
  return (
    <Tag className={className}>
      {lines.map((l, i) => (
        <span key={i} style={{ display: "block", overflow: "hidden", paddingBottom: "0.06em" }}>
          <motion.span
            style={{ display: "block" }}
            initial={{ y: "105%" }}
            animate={on ? { y: "0%" } : { y: "105%" }}
            transition={{ duration: 1, delay: on ? delay + i * 0.08 : 0, ease: EASE }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function Count({ value, decimals = 1, delay = 0 }: { value: number; decimals?: number; delay?: number }) {
  const on = useSectionInView();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!on) { setV(0); return; }
    const c = animate(0, value, { duration: 1.8, delay, ease: [0.16, 1, 0.3, 1], onUpdate: setV });
    return () => c.stop();
  }, [on, value, delay]);
  return <span>{fmt(v, decimals)}</span>;
}

export function Eyebrow({ n, children }: { n: string; children: ReactNode }) {
  return (
    <Reveal y={10} className="eyebrow mono">
      <b>{n}</b>
      <i />
      <span>{children}</span>
    </Reveal>
  );
}
