"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";

export const SECTIONS = [
  { id: "abertura", label: "Abertura" },
  { id: "destaques", label: "Destaques" },
  { id: "receita", label: "Receita" },
  { id: "composicao", label: "Composição" },
  { id: "resultado", label: "Resultado" },
];

export default function Chrome() {
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
        });
      },
      { threshold: 0.55 }
    );
    els.forEach((el) => io.observe(el));

    const onKey = (e: KeyboardEvent) => {
      const dir = e.key === "ArrowDown" || e.key === "PageDown" ? 1 : e.key === "ArrowUp" || e.key === "PageUp" ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      const idx = Math.round(window.scrollY / window.innerHeight);
      const next = els[Math.max(0, Math.min(els.length - 1, idx + dir))];
      next?.scrollIntoView({ behavior: "smooth" });
    };
    window.addEventListener("keydown", onKey);
    return () => { io.disconnect(); window.removeEventListener("keydown", onKey); };
  }, []);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <header className="header">
        <button onClick={() => go("abertura")} style={{ all: "unset", cursor: "pointer" }} aria-label="Início">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Mendelics" />
        </button>
        <div className="header-meta mono">
          <span className="hide-sm">Relatório Financeiro</span>
          <span className="hide-sm">Exercício 2025</span>
          <span className="count">
            <b>{String(active + 1).padStart(2, "0")}</b> / {String(SECTIONS.length).padStart(2, "0")}
          </span>
        </div>
        <motion.div className="progress" style={{ scaleX, width: "100%" }} />
      </header>

      <nav className="rail mono" aria-label="Seções">
        {SECTIONS.map((s, i) => (
          <button key={s.id} className={i === active ? "on" : ""} onClick={() => go(s.id)}>
            <span className="lbl">{s.label}</span>
            <span className="tick" />
          </button>
        ))}
      </nav>
    </>
  );
}
