// Dados ILUSTRATIVOS para demonstração de layout. Valores em R$ milhões.

export const quarters = ["1T", "2T", "3T", "4T"];

export const revenue = {
  prev: [42.1, 45.0, 47.6, 51.8], // 2024 = 186,5
  curr: [48.2, 52.7, 57.9, 63.4], // 2025 = 222,2
};

export const ebitdaMargin = {
  labels: ["1T24", "2T24", "3T24", "4T24", "1T25", "2T25", "3T25", "4T25"],
  values: [21.1, 21.3, 21.8, 22.4, 21.4, 22.6, 23.8, 24.9],
  target: 23,
};

export const kpis = [
  {
    label: "Receita líquida",
    value: 222.2,
    unit: "mi",
    delta: 19.1,
    note: "vs. R$ 186,5 mi em 2024",
    spark: [42.1, 45.0, 47.6, 51.8, 48.2, 52.7, 57.9, 63.4],
  },
  {
    label: "EBITDA ajustado",
    value: 51.8,
    unit: "mi",
    delta: 31.0,
    note: "Margem de 23,3% (+2,2 p.p.)",
    spark: [8.9, 9.6, 10.4, 11.6, 10.3, 11.9, 13.8, 15.8],
  },
  {
    label: "Lucro líquido",
    value: 28.4,
    unit: "mi",
    delta: 31.5,
    note: "Margem líquida de 12,8%",
    spark: [4.6, 5.1, 5.6, 6.3, 5.4, 6.6, 7.5, 8.9],
  },
  {
    label: "Caixa operacional",
    value: 39.6,
    unit: "mi",
    delta: 26.5,
    note: "Conversão de 76% do EBITDA",
    spark: [6.8, 7.4, 8.1, 9.0, 8.2, 9.1, 10.4, 11.9],
  },
];

export type AlertLevel = "meta" | "atencao" | "monitorar";

export const alerts: { level: AlertLevel; tag: string; title: string; detail: string }[] = [
  {
    level: "meta",
    tag: "Acima da meta",
    title: "Margem EBITDA de 24,9% no 4T25",
    detail: "+1,9 p.p. sobre a meta anual de 23%",
  },
  {
    level: "atencao",
    tag: "Atenção",
    title: "Prazo médio de recebimento em 58 dias",
    detail: "+7 dias vs. 2024, pressão no capital de giro",
  },
  {
    level: "monitorar",
    tag: "Monitorar",
    title: "Custo de reagentes +6,2%",
    detail: "Efeito cambial; hedge cobre 60% de 2026",
  },
];

export const mix = [
  { name: "Exoma e genoma", value: 84.4, color: "#FF5A00" },
  { name: "Painéis genéticos", value: 60.0, color: "#FFAE73" },
  { name: "Triagem neonatal", value: 40.0, color: "#B33C00" },
  { name: "Oncogenética", value: 24.4, color: "#FFDCC2" },
  { name: "Outros", value: 13.4, color: "#5E2200" },
];

export const channels = [
  { name: "Convênios", pct: 46, color: "#FF5A00" },
  { name: "Labs parceiros", pct: 31, color: "#FFAE73" },
  { name: "Particular", pct: 23, color: "#B33C00" },
];

export type WfKind = "total" | "neg" | "pos";
export const waterfall: { label: string; value: number; kind: WfKind }[] = [
  { label: "Receita líq.", value: 222.2, kind: "total" },
  { label: "Custos", value: -100.9, kind: "neg" },
  { label: "Lucro bruto", value: 121.3, kind: "total" },
  { label: "Desp. oper.", value: -69.5, kind: "neg" },
  { label: "EBITDA", value: 51.8, kind: "total" },
  { label: "D&A", value: -9.6, kind: "neg" },
  { label: "Res. fin.", value: 2.1, kind: "pos" },
  { label: "IR/CS", value: -15.9, kind: "neg" },
  { label: "Lucro líq.", value: 28.4, kind: "total" },
];

export const guidance = [
  { label: "Receita líquida", value: "R$ 255–265 mi", sub: "+15% a +19%" },
  { label: "Margem EBITDA", value: "24% – 25%", sub: "ganho de escala em sequenciamento" },
  { label: "Capex", value: "R$ 18 mi", sub: "novo sequenciador e automação" },
];

export const fmt = (v: number, d = 1) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
