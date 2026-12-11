/**
 * Direção visual: Horizonte Champanhe — editorialismo arquitetônico contemporâneo,
 * grafite profundo, marfim, champanhe Alta Vista, composição assimétrica e leitura guiada.
 */
import { useEffect, useState } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import {
  ArrowUpRight, BedDouble, Building2, Check, ChevronDown, ChevronRight,
  Download, ExternalLink, FileText, Instagram, Landmark, MapPin, Menu,
  MessageCircle, MoveRight, Play, Ruler, ShieldCheck, Sparkles, X
} from "lucide-react";
import { artigos, type Artigo } from "./content/artigos";
import { REGRAS, simular } from "./simulador";

const hero = "/assets/alta-vista-hero.webp";
const interior = "/assets/alta-vista-interior.webp";
const vista = "/assets/alta-vista-vista.webp";
const cityAerial = "/assets/alta-vista-city-aerial.webp";
const symbol = "/assets/alta-vista-symbol.png";
const mapUrl = "https://maps.app.goo.gl/Qcok5Cx8K5L3pjT76";
const whatsapp = "https://wa.me/5551995063600?text=Ol%C3%A1%2C%20quero%20conhecer%20as%20unidades%20do%20Residencial%20Alta%20Vista.";
const tableFile = "/assets/Res Alta Vista - Tabela de Preco.pdf";
const plantaFile = "/assets/planta.webp";
const droneFile = "/assets/drone.mp4";
const galleryPhotos = {
  fachada2: "/assets/gallery-fachada2.webp",
  sala: "/assets/gallery-sala.webp",
  churrasqueira: "/assets/gallery-churrasqueira.webp",
  banheiro: "/assets/gallery-banheiro.webp",
  garagem: "/assets/gallery-garagem.webp",
};
const decorPhotos = [
  { src: "/assets/decor-quarto.webp", label: "Dormitório" },
  { src: "/assets/decor-sala.webp", label: "Sala de estar" },
  { src: "/assets/decor-sacada.webp", label: "Sacada e cozinha" },
  { src: "/assets/decor-banheiro.webp", label: "Banheiro" },
  { src: "/assets/decor-closet.webp", label: "Closet / suíte" },
];
const decorCredit = { name: "Anaíse Breda Arquitetura", url: "https://www.instagram.com/anaisebredaarquitetura/" };
const siteUrl = "https://www.altavistamarau.com.br";

const shareImage = "/assets/alta-vista-hero-share.jpg";

// No build, scripts/prerender.mjs renderiza cada rota no servidor; como useEffect não roda lá,
// os hooks abaixo registram título/meta/JSON-LD aqui para o prerender escrever no <head>.
export const ssrHead = { title: "", description: "", path: "/", image: shareImage, noindex: false, jsonLd: [] as object[] };
const isServer = typeof document === "undefined";

function setMeta(keyAttr: "name" | "property" | "rel", key: string, value: string) {
  const tag = keyAttr === "rel" ? "link" : "meta";
  let el = document.querySelector(`${tag}[${keyAttr}="${key}"]`);
  if (!el) {
    el = document.createElement(tag);
    el.setAttribute(keyAttr, key);
    document.head.appendChild(el);
  }
  el.setAttribute(tag === "link" ? "href" : "content", value);
}

function useJsonLd(data: object[]) {
  if (isServer) ssrHead.jsonLd.push(...data);
  useEffect(() => {
    // remove também os que vieram do HTML pré-renderizado, para não duplicar
    document.querySelectorAll("script[data-ld]").forEach(s => s.remove());
    const scripts = data.map(d => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.ld = "";
      script.textContent = JSON.stringify(d);
      document.head.appendChild(script);
      return script;
    });
    return () => scripts.forEach(s => s.remove());
  }, [data]);
}

function useNoindex() {
  if (isServer) ssrHead.noindex = true;
  useEffect(() => {
    setMeta("name", "robots", "noindex");
    return () => document.querySelector('meta[name="robots"]')?.remove();
  }, []);
}

function useDocumentMeta(title: string, description: string, path: string, image = shareImage) {
  if (isServer) Object.assign(ssrHead, { title, description, path, image });
  useEffect(() => {
    document.title = title;
    setMeta("name", "description", description);
    setMeta("rel", "canonical", `${siteUrl}${path}`);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", `${siteUrl}${path}`);
    setMeta("property", "og:image", `${siteUrl}${image}`);
  }, [title, description, path, image]);
}
const pointsOfInterest = [
  { label: "Hospital Cristo Redentor", query: "Hospital Cristo Redentor, Marau, RS" },
  { label: "Escola Estadual de Ensino Médio Anchieta", query: "Escola Estadual de Ensino Médio Anchieta, Marau, RS" },
  { label: "Praça Central", query: "Praça Central, Marau, RS" },
  { label: "Parque Lauro Ricieri Bortolon", query: "Parque Lauro Ricieri Bortolon, Marau, RS" },
  { label: "AABB Marau", query: "AABB Marau, RS" },
];
const mapsSearch = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

// Fonte única de preços/unidades. Ao mudar, atualize também client/public/llms.txt e o PDF da tabela
// (o build falha se o llms.txt não tiver os mesmos preços).
export const units = [
  { id: "502", floor: "5º andar", position: "Apartamento pronto", listPrice: "R$ 513.299,31", price: "R$ 410.000" },
  { id: "504", floor: "5º andar", position: "Apartamento pronto", listPrice: "R$ 513.299,31", price: "R$ 410.000" },
  { id: "601", floor: "6º andar", position: "Apartamento pronto", listPrice: "R$ 519.508,89", price: "R$ 425.000" },
  { id: "604", floor: "6º andar", position: "Apartamento pronto", listPrice: "R$ 519.508,89", price: "R$ 425.000" },
];

// Escassez: tudo abaixo deriva da lista "units". Para atualizar o site quando uma unidade
// for vendida, basta remover a linha dela acima. (Com 1 unidade restante, revisar os textos no plural.)
const totalUnits = 20;
const soldCount = totalUnits - units.length;
const numWords = {
  m: ["nenhum", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito"],
  f: ["nenhuma", "uma", "duas", "três", "quatro", "cinco", "seis", "sete", "oito"],
};
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const priceNumber = (value: string) => Number(value.replace(/\D/g, ""));
const unitPrices = units.map(unit => priceNumber(unit.price));

type Article = Artigo;
const articles = artigos;
export const staticRoutes = ["/", "/residencial", "/apartamentos", "/disponibilidade", "/localizacao", "/materiais", "/blog", "/contato", "/privacidade", "/simulador"];

function Brand({ light = false }: { light?: boolean }) {
  return <Link href="/" className={`brand ${light ? "brand-light" : ""}`} aria-label="Residencial Alta Vista — início">
    <img src={symbol} alt="" className="brand-symbol" />
    <span><small>RESIDENCIAL</small><strong>Alta Vista</strong></span>
  </Link>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const links = [["O Residencial", "/residencial"], ["Apartamentos", "/apartamentos"], ["Localização", "/localizacao"], ["Blog", "/blog"]];
  return <header className="site-header">
    <div className="header-inner">
      <Brand />
      <nav className={`nav ${open ? "nav-open" : ""}`}>
        {links.map(([label, href]) => <Link key={href} href={href} className={location === href ? "active" : ""} onClick={() => setOpen(false)}>{label}</Link>)}
        <a href="/novelas/" className="nav-novelas" onClick={() => setOpen(false)}><span className="nav-novelas-dot" aria-hidden="true" />Novelas</a>
        <Link href="/materiais" className="nav-materials" onClick={() => setOpen(false)}>Materiais <Download size={14} /></Link>
      </nav>
      <div className="header-actions"><a className="text-link" href={whatsapp} target="_blank" rel="noreferrer">Falar com a construtora <ArrowUpRight size={16} /></a><button className="menu-button" aria-label="Abrir menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></div>
    </div>
  </header>;
}

function Footer() {
  return <footer className="footer">
    <div className="container footer-grid">
      <div><Brand light /><p className="footer-copy">Um jeito mais alto de viver Marau.<br />Apartamentos prontos para morar ou investir.</p></div>
      <div><p className="footer-label">NAVEGAÇÃO</p><div className="footer-links"><Link href="/residencial">O Residencial</Link><Link href="/apartamentos">Apartamentos</Link><Link href="/localizacao">Localização</Link><Link href="/blog">Blog</Link><a href="/novelas/">Novelas Capaz!</a></div></div>
      <div><p className="footer-label">MATERIAIS</p><div className="footer-links"><Link href="/materiais">Baixar materiais</Link><a href={tableFile} download>Tabela comercial PDF</a><a href={plantaFile} download>Planta do apartamento</a><Link href="/simulador">Simular parcela</Link></div></div>
      <div><p className="footer-label">ATENDIMENTO</p><div className="footer-contact"><a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a><a href="mailto:fzmarau@gmail.com">fzmarau@gmail.com</a><a href="https://www.instagram.com/altavista_fz/" target="_blank" rel="noreferrer"><Instagram size={15} /> Instagram</a></div></div>
    </div>
    <div className="container footer-bottom"><span className="footer-builder"><img src="/assets/fz-construtora-logo.png" alt="Fioravanso e Zanchet Construtora" className="footer-builder-logo" width="86" height="90" /> Uma construção Fioravanso e Zanchet</span><span>© 2026 Residencial Alta Vista</span><span>CNPJ 32.149.799/0001-79</span><Link href="/privacidade">Política de privacidade</Link></div>
  </footer>;
}

function ScarcityBadge({ className = "" }: { className?: string }) {
  const count = units.length;
  return <span className={`scarcity-badge ${className}`.trim()} role="status"><span className="scarcity-dot" aria-hidden="true" />{count === 1 ? "Última unidade disponível" : `Últimas ${count} unidades disponíveis`}</span>;
}

function SoldProgress() {
  const percent = Math.round((soldCount / totalUnits) * 100);
  return <div className="sold-progress"><div className="sold-progress-text"><strong>{soldCount} de {totalUnits} unidades já vendidas</strong><ScarcityBadge /></div><div className="sold-progress-bar" role="img" aria-label={`${soldCount} de ${totalUnits} unidades vendidas`}><span style={{ width: `${percent}%` }} /></div></div>;
}

function Layout({ children }: { children: React.ReactNode }) { return <><Header /><a className="floating-whatsapp" href={whatsapp} target="_blank" rel="noreferrer" aria-label="Falar com a construtora pelo WhatsApp"><MessageCircle size={20} /><span>WhatsApp</span></a>{children}<Footer /></>; }
function Eyebrow({ children }: { children: React.ReactNode }) { return <p className="eyebrow">{children}</p>; }
function SectionTitle({ eyebrow, title, copy, align = "left" }: { eyebrow: string; title: string; copy?: string; align?: "left" | "right" }) { return <div className={`section-title align-${align}`}><Eyebrow>{eyebrow}</Eyebrow><h2>{title}</h2>{copy && <p>{copy}</p>}</div>; }
const LEAD_URL = "https://n8n.aetsolidez.com.br/webhook/av-lead-site";
const lerSessao = (k: string) => { try { return sessionStorage.getItem(k) || ""; } catch { return ""; } };
const gravarSessao = (k: string) => { try { sessionStorage.setItem(k, "1"); } catch { /* navegação privada */ } };

// Formulário curto: grava na mesma planilha do formulário do Meta (n8n AV-03), e o aviso do Telegram sai pelo AV-01.
function LeadForm({ momento, titulo = "Prefere que a gente te chame?", texto = "Deixe nome e WhatsApp: a construtora te chama hoje mesmo.", onPronto }: { momento: string; titulo?: string; texto?: string; onPronto?: () => void }) {
  const [estado, setEstado] = useState<"livre" | "enviando" | "ok" | "erro">(() => (lerSessao("av_lead") ? "ok" : "livre"));
  const id = `lead-${momento}`;
  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    dados.set("origem", lerSessao("av_origem"));
    dados.set("momento", momento);
    setEstado("enviando");
    try {
      // form-urlencoded não dispara pré-verificação de CORS
      const r = await fetch(LEAD_URL, { method: "POST", body: new URLSearchParams(dados as unknown as Record<string, string>) });
      if (!r.ok) throw new Error(String(r.status));
      gravarSessao("av_lead");
      window.fbq?.("track", "Lead");
      window.gtag?.("event", "generate_lead", { method: momento });
      setEstado("ok");
      onPronto?.();
    } catch { setEstado("erro"); }
  }
  if (estado === "ok") return <div className="lead-form lead-ok" role="status"><Check size={20} /><div><strong>Recebido!</strong><p>A construtora vai te chamar no WhatsApp. Se preferir, ligue para <a href="tel:+5551995063600">(51) 99506-3600</a>.</p></div></div>;
  return <form className="lead-form" onSubmit={enviar} aria-labelledby={`${id}-titulo`}>
    <strong id={`${id}-titulo`}>{titulo}</strong><p>{texto}</p>
    <label>Nome<input name="nome" autoComplete="name" required minLength={2} maxLength={80} /></label>
    <label>WhatsApp com DDD<input name="telefone" type="tel" inputMode="tel" autoComplete="tel-national" required minLength={10} maxLength={20} placeholder="(54) 99999-9999" /></label>
    <label>Qual andar te interessa?<select name="andar" defaultValue=""><option value="">Ainda não sei</option><option>5º andar</option><option>6º andar</option><option>Tanto faz</option></select></label>
    <input className="lead-isca" name="site_url" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    <button className="button button-champagne" disabled={estado === "enviando"}>{estado === "enviando" ? "Enviando…" : "Quero ser chamado"}</button>
    {estado === "erro" && <p className="lead-erro" role="alert">Não conseguimos enviar agora. Ligue ou chame no <a href="tel:+5551995063600">(51) 99506-3600</a>.</p>}
    <small>Usamos seus dados só para falar sobre o Alta Vista. <Link href="/privacidade">Política de privacidade</Link>.</small>
  </form>;
}

// Quem toca no WhatsApp e volta ao site (o WhatsApp não abriu ou a pessoa desistiu) encontra o formulário. Uma vez por visita.
function LeadDepoisDoWhatsApp() {
  const [aberta, setAberta] = useState(false);
  useEffect(() => {
    let t: number | undefined;
    const abrir = () => { if (lerSessao("av_folha") || lerSessao("av_lead")) return; gravarSessao("av_folha"); t = window.setTimeout(() => setAberta(true), 1500); };
    window.addEventListener("av:toque-whatsapp", abrir);
    return () => { window.removeEventListener("av:toque-whatsapp", abrir); clearTimeout(t); };
  }, []);
  useEffect(() => {
    if (!aberta) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setAberta(false); };
    document.addEventListener("keydown", esc);
    (document.querySelector(".lead-folha input[name=nome]") as HTMLInputElement | null)?.focus();
    return () => document.removeEventListener("keydown", esc);
  }, [aberta]);
  if (!aberta) return null;
  return <div className="lead-fundo" onClick={e => { if (e.target === e.currentTarget) setAberta(false); }}>
    <div className="lead-folha" role="dialog" aria-modal="true" aria-label="Deixe seu contato">
      <button className="lead-fechar" type="button" onClick={() => setAberta(false)} aria-label="Fechar"><X size={18} /></button>
      <LeadForm momento="depois-do-whatsapp" titulo="O WhatsApp não abriu?" texto="Deixe nome e WhatsApp que a construtora te chama hoje mesmo." />
    </div>
  </div>;
}

function WhatsAppButton({ children = "Falar com a construtora", className = "button button-dark" }: { children?: React.ReactNode; className?: string }) { return <a className={className} href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17} />{children}</a>; }

const homeLd = [{
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: "Construtora Fioravanso e Zanchet Ltda.",
  url: siteUrl,
  telephone: "+55 51 99506-3600",
  email: "fzmarau@gmail.com",
  areaServed: "Marau, RS",
  address: { "@type": "PostalAddress", streetAddress: "Rua A, nº 46", addressLocality: "Marau", addressRegion: "RS", addressCountry: "BR" },
  sameAs: ["https://www.instagram.com/altavista_fz/", "https://www.facebook.com/altavista.marau.rs"],
  makesOffer: {
    "@type": "AggregateOffer",
    itemOffered: {
      "@type": "Apartment",
      name: "Residencial Alta Vista",
      numberOfRooms: 2,
      floorSize: { "@type": "QuantitativeValue", value: 76.9, unitCode: "MTK" },
      address: { "@type": "PostalAddress", streetAddress: "Rua A, nº 46", addressLocality: "Marau", addressRegion: "RS", addressCountry: "BR" },
    },
    priceCurrency: "BRL",
    lowPrice: String(Math.min(...unitPrices)),
    highPrice: String(Math.max(...unitPrices)),
    offerCount: units.length,
    availability: "https://schema.org/InStock",
  },
}];
const novelas = [["a-outra-se-chama-alta", "A outra se chama Alta"], ["a-nona-pulou-a-cerca", "A nona pulou a cerca"], ["a-sogra-ouviu-tudo", "A sogra ouviu tudo"], ["dormindo-com-o-inimigo", "Dormindo com o inimigo"], ["os-casos-da-carla", "Os casos da Carla"]];
function NovelasBand() {
  return <section className="novelas-band" aria-labelledby="novelas-titulo"><div className="container novelas-grid">
    <div className="novelas-copy"><Eyebrow>CAPAZ! · NOVELAS · NOVO</Eyebrow><h2 id="novelas-titulo">Cinco novelas de humor. Um babado por capítulo.</h2><p>A nona que pula a cerca, a sogra que ouviu tudo, a filha do gremista com um colorado. Capítulos novos de segunda a sábado.</p><a href="/novelas/" className="button button-champagne">Assistir às novelas <Play size={15} /></a></div>
    <div className="novelas-stickers">{novelas.map(([slug, nome]) => <a key={slug} href={`/novelas/#${slug}-teaser`} className="novelas-sticker" aria-label={`Assistir ao teaser de ${nome}`}><img src={`/criativos/novelas/media/${slug}-teaser-capa.jpg`} alt="" loading="lazy" decoding="async" width="720" height="1280" /></a>)}</div>
  </div></section>;
}

function Home() {
  useDocumentMeta("Residencial Alta Vista · Apartamentos prontos em Marau/RS", "Apartamentos de 76,90 m² privativos, suíte, sacada com churrasqueira e 2 vagas, prontos para morar em Marau/RS. Condição especial disponível.", "/");
  useJsonLd(homeLd);
  return <Layout><main>
    <section className="hero">
      <img className="hero-image" src={hero} alt="Fachada do Residencial Alta Vista" fetchPriority="high" decoding="async" />
      <div className="hero-overlay" />
      <div className="container hero-content"><div className="hero-copy"><a href="/novelas/" className="hero-novelas"><Play size={13} /> Novo: Capaz! Novelas que o Alta Vista oferece</a><Eyebrow>RESIDENCIAL ALTA VISTA · MARAU / RS</Eyebrow><h1>O espaço certo para viver Marau de um jeito mais alto.</h1><p>{capitalize(numWords.m[units.length])} apartamentos prontos, com conforto, acabamento e uma localização que acompanha a sua rotina.</p><ScarcityBadge className="scarcity-hero" /><div className="hero-buttons"><Link href="/apartamentos" className="button button-champagne">Conheça os apartamentos <MoveRight size={17} /></Link><a href={mapUrl} target="_blank" rel="noreferrer" className="button button-ghost">Ver localização <MapPin size={16} /></a></div></div><div className="hero-note"><span className="note-line" /><span>Imóvel pronto<br />Documentação regular</span></div></div>
      <div className="hero-bottom"><span>SCROLL PARA EXPLORAR</span><span className="hero-line" /><span>01 / 05</span></div>
    </section>
    <NovelasBand />
    <section className="intro section-pad"><div className="container intro-grid"><div className="intro-stamp"><span>AV</span><small>UM NOVO<br />HORIZONTE</small></div><SectionTitle eyebrow="UM LAR BEM RESOLVIDO" title="Conforto para hoje. Um patrimônio para amanhã." copy="O Alta Vista combina uma planta inteligente, acabamentos qualificados e a praticidade de um imóvel novo, pronto para receber a sua história." /><div className="intro-aside"><p>Em Marau, onde a vida urbana encontra a tranquilidade de uma cidade em movimento.</p><Link href="/residencial" className="arrow-link">Descubra o residencial <ArrowUpRight size={17} /></Link></div></div></section>
    <section className="numbers"><div className="container number-grid"><div><strong>76,90</strong><span>m² privativos</span></div><div><strong>137,87</strong><span>m² área total</span></div><div><strong>02</strong><span>dormitórios · 1 suíte</span></div><div><strong>02</strong><span>vagas por apartamento</span></div></div></section>
    <section className="feature section-pad"><div className="container feature-grid"><div className="feature-image image-frame"><img src={interior} alt="Sala integrada à cozinha americana" /><span className="image-tag">DETALHE · INTERIORES</span></div><div className="feature-copy"><Eyebrow>FEITO PARA A ROTINA</Eyebrow><h2>Planta inteligente, espaços que conversam.</h2><p>Sala de estar e jantar integradas à cozinha americana, sacada com churrasqueira e uma suíte que preserva a intimidade. Cada ambiente foi pensado para funcionar bem — nos dias comuns e nos momentos especiais.</p><div className="feature-list"><div><Check size={16} /> Dois banheiros</div><div><Check size={16} /> Sacada com churrasqueira</div><div><Check size={16} /> Cozinha americana</div><div><Check size={16} /> Área de serviço compacta</div></div><Link href="/apartamentos" className="arrow-link">Ver a planta e os acabamentos <ArrowUpRight size={17} /></Link></div></div></section>
    <section className="vista-band"><div className="vista-copy"><Eyebrow>VISTA PARA A CIDADE</Eyebrow><h2>Uma pausa entre o movimento e o horizonte.</h2><p>Nos apartamentos voltados para os fundos, a sacada abre uma perspectiva especial para a cidade — um cenário para começar e terminar o dia.</p><Link href="/localizacao" className="button button-light">Conheça a localização <ArrowUpRight size={16} /></Link></div><div className="vista-image" style={{ backgroundImage: `url(${vista})` }} /></section>
    <section className="availability section-pad"><div className="container"><div className="availability-head"><SectionTitle eyebrow="DISPONIBILIDADE" title={`${capitalize(numWords.f[units.length])} oportunidades para escolher com calma.`} copy="Todas as unidades anunciadas estão prontas. Consulte a tabela comercial completa e fale diretamente com a construtora." /><div className="availability-cta"><ScarcityBadge /><Link href="/disponibilidade" className="arrow-link">Ver todas as unidades <ArrowUpRight size={17} /></Link></div></div><div className="unit-strip">{units.map(unit => <Link href={`/disponibilidade#${unit.id}`} className="unit-card" key={unit.id}><span className="unit-id">{unit.id}</span><span className="unit-floor">{unit.floor}</span><span className="unit-old-price">De {unit.listPrice}</span><strong>{unit.price}</strong><span className="unit-arrow"><ArrowUpRight size={16} /></span></Link>)}</div></div></section>
    <section className="blog-preview section-pad"><div className="container"><div className="blog-head"><SectionTitle eyebrow="DO BLOG" title="Escolher um imóvel também é escolher uma forma de viver." /><Link href="/blog" className="arrow-link">Ver todos os artigos <ArrowUpRight size={17} /></Link></div><div className="article-grid">{articles.slice(0, 3).map((article, i) => <ArticleCard article={article} featured={i === 0} key={article.slug} />)}</div></div></section>
    <section className="contact-band"><div className="container contact-grid"><div><Eyebrow>VISITE O ALTA VISTA</Eyebrow><h2>Seu próximo endereço pode começar com uma conversa.</h2></div><div><p>Leonardo S. Fioravanso está pronto para apresentar as unidades, a planta e as condições comerciais.</p><WhatsAppButton className="button button-champagne">Chamar no WhatsApp <ArrowUpRight size={17} /></WhatsAppButton><LeadForm momento="inicio" /></div></div></section>
  </main></Layout>;
}

function articleIntro(article: Article, maxChars = 480) {
  if (!article.html) return article.excerpt;
  const clean = article.html
    .replace(/<nav[\s\S]*?<\/nav>/g, "")
    .replace(/<div class="article-table-wrap">[\s\S]*?<\/div>/g, "")
    .replace(/<section class="article-faq"[\s\S]*?<\/section>/g, "")
    .replace(/<section class="article-sources"[\s\S]*?<\/section>/g, "")
    .replace(/<div class="article-cta"[\s\S]*?<\/div>/g, "")
    .replace(/<blockquote>[\s\S]*?<\/blockquote>/g, "");
  const paragraphs = Array.from(clean.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/g)).map(m => m[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean);
  let text = "";
  for (const p of paragraphs) {
    if (text && text.length + p.length > maxChars) break;
    text += (text ? " " : "") + p;
  }
  return text || article.excerpt;
}

function ArticleCard({ article, featured = false, expanded = false }: { article: typeof articles[number]; featured?: boolean; expanded?: boolean }) { return <Link href={`/blog/${article.slug}`} className={`article-card ${featured ? "featured" : ""}`}><div className="article-image"><img src={article.image} alt="" /><span>{article.category}</span></div><div className="article-meta">{article.date}<ArrowUpRight size={15} /></div><h3>{article.title}</h3><p>{expanded ? articleIntro(article) : article.excerpt}</p></Link>; }

function InteriorPage() { useDocumentMeta("O Residencial | Apartamentos prontos em Marau — Alta Vista", "Conheça o conceito do Residencial Alta Vista: 20 unidades exclusivas, acabamento qualificado e infraestrutura completa em Marau/RS.", "/residencial"); return <Layout><PageHero kind="residencial" eyebrow="O RESIDENCIAL" title="Um projeto contemporâneo, pensado para a vida real." copy="O Alta Vista reúne o essencial de um bom endereço: arquitetura, conforto e uma rotina mais simples." image={interior} /><section className="section-pad"><div className="container editorial-grid"><div><SectionTitle eyebrow="A PROPOSTA" title="Mais do que um apartamento novo: uma base para a próxima fase." copy="O Residencial Alta Vista foi criado para quem valoriza espaços bem resolvidos, escolhas duráveis e a tranquilidade de morar em um edifício pronto e documentado." /></div><div className="prose"><p>São 20 unidades exclusivas em um edifício de padrão superior, com detalhes que fazem diferença no uso cotidiano. O projeto equilibra presença arquitetônica e praticidade, sem excesso: cada elemento tem uma razão para estar ali.</p><p>Porcelanato, forro de gesso, esquadrias de alumínio anodizado, persianas de enrolar e guarda-corpos de vidro formam uma base elegante. A preparação para ar-condicionado split, a tubulação para água quente e os medidores individuais completam a experiência.</p></div></div></section><section className="dark-feature"><div className="container split-feature"><div><Eyebrow>INFRAESTRUTURA</Eyebrow><h2>Detalhes que tornam a rotina mais leve.</h2></div><div className="dark-list"><div><Building2 /><span>Elevador no edifício</span></div><div><ShieldCheck /><span>Edifício pronto e documentado</span></div><div><Sparkles /><span>Acabamentos qualificados</span></div><div><Ruler /><span>Planta otimizada</span></div></div></div></section></Layout>; }

function ApartmentsPage() { useDocumentMeta("Apartamentos de 76,90 m² com suíte | Residencial Alta Vista", "Dois dormitórios, uma suíte, sacada com churrasqueira e 2 vagas de garagem. Veja a planta, os acabamentos e fotos reais do Alta Vista em Marau/RS.", "/apartamentos"); return <Layout><PageHero kind="apartamentos" eyebrow="APARTAMENTOS" title="76,90 m² privativos para viver com espaço e intenção." copy="Dois dormitórios, uma suíte, ambientes integrados e uma sacada que amplia a casa." image={interior} /><section className="section-pad apartment-detail"><div className="container apartment-grid"><div className="plan-card"><div className="plan-top"><Eyebrow>PLANTA DO APARTAMENTO</Eyebrow><a href={plantaFile} download className="download-link"><Download size={16} /> Baixar planta</a></div><img src={plantaFile} alt="Planta baixa do apartamento do Residencial Alta Vista" className="plan-image" /></div><div><SectionTitle eyebrow="A CONFIGURAÇÃO" title="Tudo no lugar certo." copy="A planta organiza a área social em torno da convivência e preserva a privacidade da área íntima." /><div className="spec-grid"><Spec icon={<BedDouble />} label="Dormitórios" value="2, sendo 1 suíte" /><Spec icon={<Ruler />} label="Área privativa" value="76,90 m² (137,87 m² total)" /><Spec icon={<Building2 />} label="Garagem" value="2 vagas · 50 m²" /><Spec icon={<Sparkles />} label="Sacada" value="Com churrasqueira" /></div></div></div></section><section className="section-pad feature-photos"><div className="container"><SectionTitle eyebrow="POR DENTRO" title="Ambientes reais, prontos para visitar." copy="Fotos do edifício e das unidades já entregues." /><div className="photo-grid"><img src={galleryPhotos.fachada2} alt="Fachada do Residencial Alta Vista" /><img src={galleryPhotos.sala} alt="Sala integrada com vista para a cidade" /><img src={galleryPhotos.churrasqueira} alt="Sacada com churrasqueira em granito" /><img src={galleryPhotos.banheiro} alt="Banheiro do apartamento" /><img src={galleryPhotos.garagem} alt="Garagem do edifício" /></div></div></section><section className="section-pad materials-feature"><div className="container"><div className="decor-head"><div><Eyebrow>SUGESTÃO DE DECORAÇÃO</Eyebrow><h2>Um jeito de imaginar o seu.</h2><p>Simulações de decoração para inspirar o projeto de interiores do seu apartamento.</p></div><a href={decorCredit.url} target="_blank" rel="noreferrer" className="decor-credit">Projeto e imagens: {decorCredit.name} <ExternalLink size={14} /></a></div><div className="decor-grid">{decorPhotos.map(photo => <figure key={photo.src}><img src={photo.src} alt={`Sugestão de decoração — ${photo.label}`} /><figcaption>{photo.label}</figcaption></figure>)}</div></div></section><section className="materials-feature section-pad"><div className="container material-grid"><div><Eyebrow>ACABAMENTOS E INSTALAÇÕES</Eyebrow><h2>Conforto que se percebe nos detalhes.</h2></div><div className="check-grid"><span><Check /> Piso porcelanato</span><span><Check /> Forro de gesso</span><span><Check /> Preparação para split</span><span><Check /> Água quente</span><span><Check /> Persianas nos dormitórios</span><span><Check /> Medidores individuais</span><span><Check /> Ventilação natural</span><span><Check /> Esquadrias de alumínio</span></div></div></section><section className="section-pad"><div className="container"><SectionTitle eyebrow="DÚVIDAS FREQUENTES" title="O que você precisa saber antes de visitar." /><FAQ /></div></section></Layout>; }
function Spec({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) { return <div className="spec"><span>{icon}</span><small>{label}</small><strong>{value}</strong></div>; }
function FAQ() { const rows = [["O edifício está pronto?", "Sim. O edifício está pronto, com documentação regular e já possui moradores."], ["Quais são as condições de compra?", "As unidades podem ser adquiridas à vista ou com 20% de entrada mais financiamento bancário."], ["Os apartamentos são iguais?", `Sim. As ${numWords.f[units.length]} unidades anunciadas possuem a mesma configuração de apartamento.`], ["Como agendar uma visita?", "Fale diretamente com Leonardo S. Fioravanso pelo WhatsApp para combinar o melhor horário."]]; const [open, setOpen] = useState(0); return <div className="faq">{rows.map(([q, a], i) => <div className={`faq-row ${open === i ? "open" : ""}`} key={q}><button onClick={() => setOpen(open === i ? -1 : i)}><span>{q}</span><ChevronDown size={19} /></button>{open === i && <p>{a}</p>}</div>)}</div>; }

function AvailabilityPage() { useDocumentMeta("Unidades disponíveis e preços | Residencial Alta Vista", `Confira as ${units.length} unidades prontas do Residencial Alta Vista em Marau/RS, com condição especial de pagamento e tabela oficial para download.`, "/disponibilidade"); return <Layout><PageHero kind="disponibilidade" eyebrow="UNIDADES DISPONÍVEIS" title="Escolha o andar. O próximo passo é seu." copy={`${capitalize(numWords.m[units.length])} apartamentos prontos, com a mesma planta e condições claras para uma decisão segura.`} image={hero} /><section className="section-pad availability-page"><div className="container"><SoldProgress /><div className="notice"><ShieldCheck size={20} /><p><strong>Imóvel pronto e documentado.</strong> Consulte a disponibilidade atual diretamente com a construtora.</p></div><div className="unit-table">{units.map(unit => <div className="unit-row" id={unit.id} key={unit.id}><div><span className="unit-id">{unit.id}</span><div><small>{unit.floor}</small><strong>{unit.position}</strong></div></div><div className="unit-price-block"><span className="unit-price-tag">Condição especial</span><span className="unit-old-price">De {unit.listPrice}</span><strong className="unit-price">{unit.price}</strong></div><WhatsAppButton className="button button-outline">Tenho interesse <ArrowUpRight size={15} /></WhatsAppButton></div>)}</div><div className="payment-grid"><div><Eyebrow>CONDIÇÕES DE PAGAMENTO</Eyebrow><h3>Direto ao ponto.</h3><p>Pagamento à vista ou 20% de entrada mais financiamento bancário. <Link href="/simulador" className="arrow-link">Simule a sua parcela <ArrowUpRight size={15} /></Link></p></div><div className="pdf-callout"><FileText size={25} /><div><strong>Consulte a tabela completa</strong><span>PDF oficial de preços e condições</span></div><a href={tableFile} download aria-label="Baixar tabela comercial"><Download size={19} /></a></div></div></div></section></Layout>; }

function LocationPage() { useDocumentMeta("Localização em Marau/RS | Residencial Alta Vista", "Rua A, nº 46, Marau/RS. Perto de escolas, hospital, praças e comércio. Veja o mapa e os pontos de interesse do entorno do Alta Vista.", "/localizacao"); return <Layout><PageHero kind="localizacao" eyebrow="MARAU / RS" title="Um endereço conectado ao que importa." copy="Rua A, nº 46. Próximo da vida urbana, dos serviços e dos espaços que fazem Marau acontecer." image={cityAerial} /><section className="section-pad"><div className="container location-grid"><div><SectionTitle eyebrow="NO ENTORNO" title="A cidade por perto. O horizonte também." copy="O Alta Vista está em uma região que aproxima educação, saúde, lazer, gastronomia e áreas verdes da sua rotina." /><div className="places"><a href={mapsSearch(pointsOfInterest[1].query)} target="_blank" rel="noreferrer"><Landmark /> Escola Estadual de Ensino Médio Anchieta <ExternalLink size={14} /></a><a href={mapsSearch(pointsOfInterest[0].query)} target="_blank" rel="noreferrer"><ShieldCheck /> Hospital Cristo Redentor <ExternalLink size={14} /></a><a href={mapsSearch(pointsOfInterest[2].query)} target="_blank" rel="noreferrer"><MapPin /> Praça Central <ExternalLink size={14} /></a><a href={mapsSearch(pointsOfInterest[3].query)} target="_blank" rel="noreferrer"><MapPin /> Parque Lauro Ricieri Bortolon <ExternalLink size={14} /></a><a href={mapsSearch(pointsOfInterest[4].query)} target="_blank" rel="noreferrer"><Sparkles /> AABB Marau <ExternalLink size={14} /></a></div></div><div className="map-card"><iframe className="site-map" title="Mapa do Residencial Alta Vista em Marau" src="https://www.google.com/maps?q=-28.4343386,-52.2095211&z=15&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><div className="map-caption"><MapPin size={15} /> Residencial Alta Vista · Rua A, nº 46</div><a href={mapUrl} target="_blank" rel="noreferrer" className="button button-dark">Abrir no Google Maps <ExternalLink size={16} /></a></div></div></section><section className="section-pad signage-section"><div className="container signage-grid"><img src="/assets/logo-altavista.webp" alt="Placa de identificação do Residencial Alta Vista, nº 46" className="signage-image" /><div><Eyebrow>ENDEREÇO CONFIRMADO</Eyebrow><h3>Fácil de achar, fácil de reconhecer.</h3><p>A entrada do edifício já está identificada — Residencial Alta Vista, número 46, Rua A.</p></div></div></section></Layout>; }

function MaterialsPage() { useDocumentMeta("Materiais para download | Residencial Alta Vista", "Simule a parcela, baixe a tabela e a planta, leia os guias do financiamento, da planta e da mudança e assista ao vídeo de drone do Alta Vista.", "/materiais"); return <Layout><PageHero kind="materiais" eyebrow="MATERIAIS" title="Tudo o que você precisa para decidir com clareza." copy="Materiais oficiais do Residencial Alta Vista para compradores, parceiros e corretores." image={interior} /><section className="section-pad"><div className="container materials-list"><Material icon={<Landmark />} title="Simulador de parcela" description="Descubra a faixa do Minha Casa Minha Vida, a entrada e a parcela estimada para o seu caso." href="/simulador" label="Simular" /><Material icon={<FileText />} title="Tabela comercial" description={`Preços e condições oficiais das ${numWords.f[units.length]} unidades anunciadas.`} href={tableFile} label="Baixar PDF" /><Material icon={<Ruler />} title="Planta do apartamento" description="Visualize a distribuição dos ambientes e a configuração do imóvel." href={plantaFile} label="Baixar planta" /><Material icon={<Landmark />} title="Guia do financiamento com FGTS" description="Seu apartamento pronto com FGTS, em 5 passos: faixa, entrada, parcela e documentos." href="/guias/financiamento-com-fgts/" label="Abrir guia" /><Material icon={<Ruler />} title="Planta comentada" description="Os 76,90 m² ambiente por ambiente e os 4 apartamentos lado a lado: andar, vista e preço." href="/guias/planta-comentada/" label="Abrir guia" /><Material icon={<Sparkles />} title="Guia da mudança tranquila" description="Checklist em 7 etapas, do 60º dia até a primeira semana no apartamento novo." href="/guias/guia-da-mudanca/" label="Abrir guia" /><Material icon={<Play />} title="Vídeo de drone" description="Conheça o edifício e o entorno em uma perspectiva aérea." href={droneFile} label="Abrir vídeo" /></div></section></Layout>; }
function Material({ icon, title, description, href, label }: { icon: React.ReactNode; title: string; description: string; href: string; label: string }) { return <a className="material-row" href={href} download={/\.(pdf|webp)$/.test(href)}><span className="material-icon">{icon}</span><span className="material-copy"><strong>{title}</strong><p>{description}</p></span><span className="material-action">{label} <ArrowUpRight size={16} /></span></a>; }

const reais = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const soDigitos = (v: string) => Number(v.replace(/\D/g, "")) || 0;
const andares = Array.from(new Map(units.map(u => [u.floor, priceNumber(u.price)])).entries());

function CampoValor({ label, valor, onChange, dica }: { label: string; valor: number; onChange: (v: number) => void; dica?: string }) {
  return <label className="sim-campo">{label}<span className="sim-moeda"><i>R$</i><input inputMode="numeric" value={valor ? valor.toLocaleString("pt-BR") : ""} onChange={e => onChange(soDigitos(e.target.value))} placeholder="0" /></span>{dica && <small>{dica}</small>}</label>;
}

function SimuladorPage() {
  useDocumentMeta("Simule sua parcela pelo Minha Casa Minha Vida | Residencial Alta Vista", "Descubra a faixa do Minha Casa Minha Vida, a entrada e a parcela estimada para comprar um apartamento pronto no Alta Vista, em Marau/RS.", "/simulador");
  const [andar, setAndar] = useState(andares[0]?.[0] ?? "");
  const preco = andares.find(([a]) => a === andar)?.[1] ?? 0;
  const [renda, setRenda] = useState(0);
  const [idade, setIdade] = useState(0);
  const [entrada, setEntrada] = useState(Math.round((andares[0]?.[1] ?? 0) * 0.2));
  const [entradaMexida, setEntradaMexida] = useState(false);
  const trocarAndar = (a: string) => { setAndar(a); if (!entradaMexida) setEntrada(Math.round((andares.find(([x]) => x === a)?.[1] ?? 0) * 0.2)); };
  const s = simular({ preco, renda, idade, entrada });
  const f4 = REGRAS.faixa4;
  const pct = (v: number) => (v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "% ao ano";
  return <Layout><PageHero kind="simulador" eyebrow="SIMULADOR · MINHA CASA MINHA VIDA" title="Descubra quanto fica a sua parcela no Alta Vista." copy="80% de quem comprou no Alta Vista financiou pelo Minha Casa Minha Vida. Faça a sua conta em um minuto." image={hero} />
    <section className="section-pad sim-section"><div className="container sim-grid">
      <form className="sim-form" onSubmit={e => e.preventDefault()} aria-label="Dados da simulação">
        <Eyebrow>SEUS DADOS</Eyebrow>
        <fieldset className="sim-andares"><legend>Qual apartamento?</legend>{andares.map(([a, p]) => <label key={a} className={andar === a ? "ativo" : ""}><input type="radio" name="andar" checked={andar === a} onChange={() => trocarAndar(a)} /><strong>{a}</strong><span>{reais(p)}</span></label>)}</fieldset>
        <CampoValor label="Renda bruta mensal da família" valor={renda} onChange={setRenda} dica="Some a renda de quem vai financiar junto (casal, pais e filhos)." />
        <label className="sim-campo">Idade de quem tem mais idade no financiamento<input inputMode="numeric" value={idade || ""} onChange={e => setIdade(soDigitos(e.target.value))} placeholder="Ex.: 32" maxLength={2} /></label>
        <CampoValor label="Quanto você tem para a entrada" valor={entrada} onChange={v => { setEntrada(v); setEntradaMexida(true); }} dica="Pode somar o saldo do FGTS de cada pessoa do financiamento." />
      </form>
      <div className="sim-resultado" aria-live="polite">
        {!s ? <div className="sim-vazio"><Landmark size={26} /><strong>Preencha a renda e a idade</strong><p>O resultado aparece aqui na hora, com a faixa do programa, a entrada e a parcela estimada.</p></div> : <>
          <span className={`sim-selo ${s.linha}`}>{s.linha === "mcmv" ? "Minha Casa Minha Vida · Faixa 4" : "Financiamento pela Caixa (SBPE)"}</span>
          {s.financiado === 0 ? <p className="sim-destaque">Com essa entrada você compra à vista. Fale com a construtora para combinar a melhor condição.</p> : <>
            <p className="sim-rotulo">1ª parcela estimada</p>
            <strong className="sim-parcela">{reais(s.primeira)}</strong>
            <p className="sim-sub">e cai todo mês até cerca de {reais(s.ultima)} na última (tabela SAC)</p>
            <dl className="sim-lista">
              <div><dt>Valor financiado</dt><dd>{reais(s.financiado)}</dd></div>
              <div><dt>Entrada</dt><dd>{reais(preco - s.financiado)}</dd></div>
              <div><dt>Prazo</dt><dd>{Math.floor(s.prazo / 12)} anos{s.prazo % 12 ? ` e ${s.prazo % 12} meses` : ""}</dd></div>
              <div><dt>Juros</dt><dd>{pct(s.jurosAno)}</dd></div>
            </dl></>}
          {s.falta > 0 && <p className="sim-nota">Com essa renda, o banco financia até {reais(preco - s.entradaMinima)}. A entrada fica em <b>{reais(s.entradaMinima)}</b>. Para chegar lá, some o FGTS ou a renda de mais alguém da família.</p>}
          {s.linha === "sbpe" && renda < f4.rendaMin && <p className="sim-nota">A partir de {reais(f4.rendaMin)} de renda familiar, o Alta Vista entra no Minha Casa Minha Vida Faixa 4, com juros de {pct(f4.juros)}.</p>}
          {s.linha === "mcmv" && <p className="sim-nota sim-ok"><Check size={16} /> O Alta Vista se enquadra na Faixa 4: renda até {reais(f4.rendaMax)} e imóvel até {reais(f4.teto)}.</p>}
          <LeadForm momento="simulador" titulo="Quer a simulação oficial do banco?" texto="Deixe nome e WhatsApp: a construtora te ajuda a montar a simulação e a separar os documentos." />
        </>}
      </div>
    </div></section>
    <section className="section-pad sim-como"><div className="container narrow">
      <SectionTitle eyebrow="COMO A CONTA É FEITA" title="Regras do financiamento, em poucas linhas." />
      <ul className="sim-regras">
        <li>Minha Casa Minha Vida Faixa 4: renda bruta familiar de {reais(f4.rendaMin)} a {reais(f4.rendaMax)}, imóvel até {reais(f4.teto)}, juros de {pct(f4.juros)} para quem tem FGTS.</li>
        <li>Renda acima da Faixa 4: financiamento da Caixa a {pct(REGRAS.sbpe.juros)} + TR.</li>
        <li>O banco financia até 80% do imóvel na tabela SAC, e a parcela, com seguros e tarifa, cabe em até 30% da renda bruta.</li>
        <li>Prazo de até 35 anos, desde que a idade de quem tem mais idade mais o prazo não passe de 80 anos e 6 meses.</li>
        <li>O FGTS pode entrar na entrada, para amortizar o saldo e para abater parcelas.</li>
      </ul>
      <p className="sim-legal">Simulação estimada, com regras consultadas em {REGRAS.atualizado}; não é proposta de crédito. Juros da Faixa 4 considerados para quem tem 3 anos de FGTS. Seguros calculados por aproximação (variam com a idade); TR fora da conta. Financiamento sujeito à aprovação de crédito pela instituição financeira. Fontes: {REGRAS.fontes.map((f, i) => <span key={f.url}>{i ? " · " : ""}<a href={f.url} target="_blank" rel="noreferrer">{f.titulo}</a></span>)}.</p>
    </div></section>
  </Layout>;
}

function BlogPage() { useDocumentMeta("Blog | Residencial Alta Vista", "Conteúdos sobre morar em Marau/RS, comprar um apartamento pronto e o que observar antes de decidir. Blog do Residencial Alta Vista.", "/blog"); return <Layout><PageHero kind="blog" eyebrow="BLOG ALTA VISTA" title="Ideias para escolher melhor onde viver." copy="Conteúdo para entender o imóvel, a cidade e as decisões que acompanham um novo endereço." image={hero} /><section className="section-pad"><div className="container blog-list"><div className="blog-feature"><ArticleCard article={articles[0]} featured expanded /></div><div className="blog-side">{articles.slice(1).map(a => <ArticleCard article={a} key={a.slug} />)}</div></div></section></Layout>; }
function ArticlePage({ slug }: { slug: string }) {
  const article = articles.find(a => a.slug === slug);
  if (!article) return <NotFound />;
  return <ArticleView article={article} />;
}
function ArticleView({ article }: { article: Article }) {
  useDocumentMeta(`${article.title} | Blog Alta Vista`, article.excerpt, `/blog/${article.slug}`, article.image);
  useJsonLd(article.jsonLd);
  const related = article.related;
  return <Layout><article className="article-page"><div className="article-cover" style={{ backgroundImage: `url(${article.image})` }}><div className="article-cover-overlay" /><div className="container article-cover-content"><Eyebrow>{article.category}</Eyebrow><h1>{article.title}</h1><span>{article.date} · Residencial Alta Vista</span></div></div><div className="container article-body"><div className="article-prose" dangerouslySetInnerHTML={{ __html: article.html }} /><aside className="article-aside"><Eyebrow>LEIA TAMBÉM</Eyebrow>{related.map(r => <Link href={r.href} key={r.href}>{r.title}<ArrowUpRight size={15} /></Link>)}</aside></div></article></Layout>;
}

function ContactPage() { useDocumentMeta("Contato | Residencial Alta Vista", "Fale com a Construtora Fioravanso e Zanchet pelo WhatsApp, telefone ou e-mail e agende uma visita ao Residencial Alta Vista em Marau/RS.", "/contato"); return <Layout><PageHero kind="contato" eyebrow="CONTATO" title="Vamos conversar sobre o seu próximo endereço." copy="Leonardo S. Fioravanso atende pelo WhatsApp, e-mail e redes sociais da construtora." image={interior} /><section className="section-pad contact-page"><div className="container contact-detail"><div><Eyebrow>ATENDIMENTO COMERCIAL</Eyebrow><h2>Uma conversa objetiva para encontrar a unidade certa.</h2><p>Agende uma visita, tire dúvidas sobre a planta ou consulte as condições de pagamento diretamente com a construtora.</p><WhatsAppButton className="button button-dark">Chamar no WhatsApp <MessageCircle size={17} /></WhatsAppButton><LeadForm momento="contato" /></div><div className="contact-card"><span className="contact-avatar">LF</span><strong>Leonardo S. Fioravanso</strong><small>Gerente comercial</small><a href="tel:+5551995063600">+55 (51) 99506-3600</a><a href="mailto:fzmarau@gmail.com">fzmarau@gmail.com</a><a href="https://www.instagram.com/altavista_fz/" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={15} /></a><a href="https://www.facebook.com/altavista.marau.rs" target="_blank" rel="noreferrer">Facebook <ArrowUpRight size={15} /></a></div></div></section></Layout>; }
function PrivacyPage() { useDocumentMeta("Política de Privacidade | Residencial Alta Vista", "Como a Construtora Fioravanso e Zanchet trata os dados de contato dos visitantes do site do Residencial Alta Vista.", "/privacidade"); return <Layout><section className="simple-page section-pad"><div className="container narrow"><Eyebrow>TRANSPARÊNCIA</Eyebrow><h1>Política de privacidade</h1><p>Este site utiliza links de contato para facilitar o atendimento da Construtora Fioravanso e Zanchet Ltda. Ao iniciar uma conversa por WhatsApp, e-mail ou rede social, os dados passam a ser tratados pela respectiva plataforma e pela construtora para fins de atendimento comercial.</p><p>Quem quiser ser chamado pode deixar nome, telefone (WhatsApp) e o andar de interesse no formulário do site. Esses dados são usados só para a construtora entrar em contato sobre o Residencial Alta Vista, ficam numa planilha de acesso restrito da construtora (Google Planilhas) e são guardados enquanto durar o atendimento, por no máximo 12 meses. Para corrigir ou apagar seus dados, escreva para fzmarau@gmail.com.</p><p>O site não possui área autenticada. Para medir as visitas e mostrar anúncios do Residencial Alta Vista, usamos o Google Analytics e o pixel da Meta (Facebook e Instagram), que registram dados de navegação de forma anônima por meio de cookies. Esses cookies só são usados se você tocar em Aceitar no aviso do site; se recusar, a visita é contada sem cookies e nada é enviado à Meta. Para dúvidas sobre o uso de dados, entre em contato pelo e-mail fzmarau@gmail.com.</p><p><button type="button" className="button button-outline" onClick={() => (window as unknown as { abrirAvisoCookies?: () => void }).abrirAvisoCookies?.()}>Mudar minha escolha de cookies</button></p></div></section></Layout>; }
function PageHero({ kind = "default", eyebrow, title, copy, image }: { kind?: string; eyebrow: string; title: string; copy: string; image: string }) { return <section className={`page-hero page-hero-${kind}`}><img className="page-hero-image" src={image} alt="" fetchPriority="high" decoding="async" /><div className="page-hero-overlay" /><div className="page-hero-rule" /><div className="container page-hero-content"><Eyebrow>{eyebrow}</Eyebrow><h1>{title}</h1><p>{copy}</p></div></section>; }
function NotFound() { useDocumentMeta("Página não encontrada | Residencial Alta Vista", "O endereço que você tentou acessar não está disponível.", "/404"); useNoindex(); return <Layout><section className="simple-page section-pad"><div className="container narrow"><Eyebrow>404</Eyebrow><h1>Essa página saiu da planta.</h1><p>O endereço que você tentou acessar não está disponível.</p><Link href="/" className="button button-dark">Voltar ao início <ArrowUpRight size={16} /></Link></div></section></Layout>; }

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; fbq?: (...args: unknown[]) => void }
}

// GA4 é configurado com send_page_view: false no index.html; numa SPA o page_view é disparado aqui a cada troca de rota.
// O Meta Pixel (init no index.html) recebe o PageView no mesmo ponto e um Contact a cada clique num link do WhatsApp (que também avisa o Leonardo no Telegram, pelo n8n).
function GaPageViewTracker() {
  const [location] = useLocation();
  useEffect(() => {
    window.gtag?.("event", "page_view", { page_path: location, page_location: window.location.href, page_title: document.title });
    window.fbq?.("track", "PageView");
  }, [location]);
  useEffect(() => {
    // origem do visitante (utm do anúncio), guardada na chegada porque a troca de rota perde a query
    const q = new URLSearchParams(window.location.search);
    const origem = q.get("utm_content") || q.get("utm_source");
    try { if (origem) sessionStorage.setItem("av_origem", origem); } catch { /* navegação privada */ }
    const aoClicar = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest?.("a[href*='wa.me']");
      if (!link) return;
      window.fbq?.("track", "Contact");
      window.dispatchEvent(new Event("av:toque-whatsapp"));
      // aviso no Telegram do Leonardo (n8n AV-02), uma vez por visita; vai só a origem e a página, nenhum dado pessoal
      try {
        if (sessionStorage.getItem("av_avisou")) return;
        sessionStorage.setItem("av_avisou", "1");
        navigator.sendBeacon(`https://n8n.aetsolidez.com.br/webhook/av-toque-whatsapp?${new URLSearchParams({ origem: sessionStorage.getItem("av_origem") || "", pagina: window.location.pathname })}`);
      } catch { /* sem aviso; o link do WhatsApp abre do mesmo jeito */ }
    };
    document.addEventListener("click", aoClicar);
    return () => document.removeEventListener("click", aoClicar);
  }, []);
  return null;
}

export default function App() { return <><GaPageViewTracker /><LeadDepoisDoWhatsApp /><Switch><Route path="/" component={Home} /><Route path="/residencial" component={InteriorPage} /><Route path="/apartamentos" component={ApartmentsPage} /><Route path="/disponibilidade" component={AvailabilityPage} /><Route path="/localizacao" component={LocationPage} /><Route path="/materiais" component={MaterialsPage} /><Route path="/blog" component={BlogPage} /><Route path="/blog/:slug">{params => <ArticlePage slug={params.slug} />}</Route><Route path="/contato" component={ContactPage} /><Route path="/simulador" component={SimuladorPage} /><Route path="/privacidade" component={PrivacyPage} /><Route component={NotFound} /></Switch></>; }
