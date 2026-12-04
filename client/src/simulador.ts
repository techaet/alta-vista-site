// Simulador de parcela do Alta Vista. Regras consultadas em 04/12/2026 (fontes em REGRAS.fontes).
// Mudou taxa ou faixa? Atualize aqui e a data; a página mostra tudo a partir deste objeto.
export const REGRAS = {
  atualizado: "04/12/2026",
  faixa4: { rendaMin: 9600.01, rendaMax: 13000, teto: 600000, juros: 0.105 },
  sbpe: { juros: 0.1119 }, // Caixa, balcão, + TR (a TR fica de fora da conta)
  cota: 0.8, // SAC: até 80% do valor do imóvel
  comprometimento: 0.3, // parcela com seguros e tarifa até 30% da renda bruta
  prazoMax: 420,
  idadeMax: 80.5, // idade do mais velho + prazo
  tarifa: 25,
  seguro: 0.0003, // shortcut: MIP + DFI aproximados em 0,03% do saldo ao mês; o real varia com a idade
  fontes: [
    { titulo: "Raio-X do Minha Casa, Minha Vida (G1, 15/04/2026)", url: "https://g1.globo.com/economia/noticia/2026/04/15/minha-casa-minha-vida-como-ficam-as-novas-regras-do-programa.ghtml" },
    { titulo: "Faixa 4 para a classe média (Jornal de Brasília, 11/05/2026)", url: "https://jornaldebrasilia.com.br/noticias/economia/minha-casa-minha-vida-amplia-faixa-4-para-classe-media-com-juros-acessiveis" },
    { titulo: "Como se organizar para comprar um imóvel em 2026 (Caixa Notícias, 03/02/2026)", url: "https://caixanoticias.caixa.gov.br/Paginas/Not%C3%ADcias/2026/02-FEVEREIRO/Como-se-organizar-para-comprar-um-im%C3%B3vel-em-2026.aspx" },
    { titulo: "Alta dos juros imobiliários (Valor Investe, 12/11/2026)", url: "https://valorinveste.globo.com/produtos/credito/noticia/2026/11/12/alta-dos-juros-imobiliarios-pode-encarecer-parcela-em-ate-r-24-mil.ghtml" },
    { titulo: "FGTS na moradia própria (fgts.gov.br)", url: "https://www.fgts.gov.br/Paginas/Trabalhador/fgts-na-moradia.aspx" },
  ],
};

export type Simulacao = {
  linha: "mcmv" | "sbpe";
  jurosAno: number;
  prazo: number; // meses
  financiado: number;
  entradaMinima: number; // preço menos o máximo que o banco financia
  falta: number; // quanto falta de entrada para chegar à mínima
  primeira: number;
  ultima: number;
  rendaMinima: number; // renda que cabe a 1ª parcela em 30%
};

export function simular({ preco, renda, idade, entrada }: { preco: number; renda: number; idade: number; entrada: number }): Simulacao | null {
  const r = REGRAS;
  const prazo = Math.min(r.prazoMax, Math.floor((r.idadeMax - idade) * 12));
  if (!(preco > 0) || !(renda > 0) || !(idade >= 18) || prazo < 60) return null;
  const mcmv = renda >= r.faixa4.rendaMin && renda <= r.faixa4.rendaMax && preco <= r.faixa4.teto;
  const jurosAno = mcmv ? r.faixa4.juros : r.sbpe.juros;
  const i = (1 + jurosAno) ** (1 / 12) - 1;
  const fator = 1 / prazo + i + r.seguro; // 1ª parcela do SAC por real financiado
  const porRenda = Math.max(0, (r.comprometimento * renda - r.tarifa) / fator);
  const maxFinanciado = Math.min(porRenda, r.cota * preco);
  const entradaMinima = preco - maxFinanciado;
  const financiado = Math.max(0, Math.min(maxFinanciado, preco - Math.max(0, entrada)));
  const amort = financiado / prazo;
  const primeira = financiado ? financiado * fator + r.tarifa : 0;
  const ultima = financiado ? amort * (1 + i + r.seguro) + r.tarifa : 0;
  return {
    linha: mcmv ? "mcmv" : "sbpe",
    jurosAno,
    prazo,
    financiado,
    entradaMinima,
    falta: Math.max(0, entradaMinima - Math.max(0, entrada)),
    primeira,
    ultima,
    rendaMinima: primeira / r.comprometimento,
  };
}
