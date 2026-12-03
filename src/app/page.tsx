"use client";

import { useEffect, useRef } from "react";
import "./nutri.css";

/* ============================================================
   LINKS DE CHECKOUT — CAMPOS EDITÁVEIS
   Troque qualquer URL abaixo e a página inteira passa a usar
   o novo link automaticamente (planos + oferta de recuperação).
   ============================================================ */
const OFFER: Record<"starter" | "final" | "upgrade", { checkoutUrl: string | null }> = {
  // Pacote Starter — R$ 19,90
  starter: { checkoutUrl: "https://pay.cakto.com.br/ftof3nb" },
  // Pacote Final — R$ 47,90
  final: { checkoutUrl: "https://pay.cakto.com.br/3abb5c5_1369754" },
  // Final com condição especial (oferta de recuperação) — R$ 34,90
  upgrade: { checkoutUrl: "https://pay.cakto.com.br/yo6vjof" },
};

/* ============================================================
   META PIXEL — eventos da página de vendas
   O código-base (init + PageView + ViewContent) fica no <head>
   do layout. Aqui ficam apenas os cliques que abrem o checkout.
   ============================================================ */
const PIXEL_BASE = {
  content_name: "Conteúdo Pronto para Nutricionistas",
  content_ids: ["conteudo_pronto_nutricionistas"],
};

/* Evento personalizado: apenas no clique que abre o checkout da Cakto */
const trackCheckoutClick = (plan: "Starter" | "Final", value: number) => {
  const fbq = (window as Window & { fbq?: (...args: unknown[]) => void }).fbq;
  if (typeof fbq !== "function") return;
  fbq("trackCustom", "NutriCheckoutClick", { ...PIXEL_BASE, plan, value, currency: "BRL" });
};

/* Repassa os parâmetros da visita (src, UTMs) ao checkout e marca o plano
   (sck) sem apagar o que o link da Cakto já tiver (links de afiliado). */
const checkoutUrlWithParams = (url: string, plan: "starter" | "final" | "upgrade") => {
  try {
    const target = new URL(url);
    const visit = new URLSearchParams(window.location.search);
    ["src", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach((k) => {
      const v = visit.get(k);
      if (v && !target.searchParams.has(k)) target.searchParams.set(k, v);
    });
    if (!target.searchParams.has("sck")) {
      target.searchParams.set("sck", plan === "starter" ? "nutri_starter" : "nutri_final");
    }
    return target.toString();
  } catch {
    return url;
  }
};

/* Artes do carrossel "Estas são as artes reais" */
const FEED_IMAGES = [
  "feed-editorial-01.webp", "feed-editorial-02.webp", "feed-editorial-03.webp", "feed-editorial-04.webp", "feed-editorial-05.webp",
  "feed-11.webp", "feed-13.webp", "feed-15.webp", "feed-17.webp", "feed-19.webp",
  "feed-21.webp", "feed-23.webp", "feed-25.webp", "feed-27.webp",
];

/* Os 7 bônus do pacote Final (o Guia Paleta de Cores também é incluso no Starter) */
const BONUSES: Array<{ img: string; title: string; desc: string }> = [
  { img: "bonus-feed-45.webp", title: "+45 artes extras para Feed", desc: "Mais opções para variar o feed sem repetir o visual." },
  { img: "bonus-stories-45.webp", title: "+45 artes extras para Stories", desc: "Formato vertical pronto para manter os Stories ativos." },
  { img: "bonus-carrosseis-20.webp", title: "+20 artes prontas para Carrosséis", desc: "Sequências extras para desenvolver assuntos em etapas." },
  { img: "bonus-calendario.webp", title: "Calendário de Conteúdo", desc: "Uma base para planejar o que postar." },
  { img: "bonus-organizador.webp", title: "Organizador de Feed", desc: "Ajuda para distribuir as artes com harmonia no perfil." },
  { img: "bonus-paleta.webp", title: "Guia Paleta de Cores", desc: "Referência para escolher e combinar cores. Incluído também no Starter." },
  { img: "bonus-ebook.webp", title: "eBook complementar: “Uma pauta, várias publicações”", desc: "Um material prático para aproveitar um mesmo tema em publicações de Feed, Carrossel e Stories." },
];

/* Comentários de clientes */
const COMMENTS: Array<{ name: string; city: string; quote: string }> = [
  { name: "Marina", city: "São Paulo", quote: "Gostei de encontrar artes e legendas organizadas em um só lugar." },
  { name: "Camila", city: "Rio de Janeiro", quote: "Os temas ajudam a planejar as publicações da semana." },
  { name: "Renata", city: "Brasília", quote: "Ter um ponto de partida para o feed faz diferença na rotina." },
  { name: "Juliana", city: "Belo Horizonte", quote: "Achei prático poder adaptar os materiais ao meu perfil." },
  { name: "Fernanda", city: "Curitiba", quote: "Os roteiros me deram ideias para conversar nos Stories." },
  { name: "Patrícia", city: "Salvador", quote: "A organização dos formatos facilita escolher o que publicar." },
];

/* Seletores de reveal (iguais ao script original) */
const RV_SEL =
  ".pain h2,.pain-grid span,.pain-note,.section-kicker,.section-sub,.preview .button,.access .button,.workspace,.phone-grid figure,.reels-mini,.how-step,.core-card,.bonus-item,.value-list>div,.value-end,.offer-hl,.plan,.access-list>div,.guarantee-card,.faq details,.final-cta";
const STAG = [0, 70, 130, 180, 220, 250];

export default function NutriSalesPage() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);

  /* ---------- Motion: inicialização (idêntica ao script original) ---------- */
  useEffect(() => {
    /* títulos palavra a palavra */
    const splitWords = (el: Element) => {
      const label = el.textContent?.replace(/\s+/g, " ").trim() || "";
      let i = 0;
      const walk = (node: Node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent?.split(/(\s+)/).forEach((p) => {
              if (!p) return;
              if (/^\s+$/.test(p)) {
                frag.appendChild(document.createTextNode(" "));
              } else {
                const w = document.createElement("span");
                w.className = "w";
                w.setAttribute("aria-hidden", "true");
                const wi = document.createElement("span");
                wi.className = "wi";
                wi.style.setProperty("--i", String(Math.min(i++, 14)));
                wi.textContent = p;
                w.appendChild(wi);
                frag.appendChild(w);
              }
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) walk(n);
        });
      };
      walk(el);
      el.setAttribute("aria-label", label);
      el.classList.add("split");
    };

    const heroH1 = document.querySelector(".hero h1");
    if (heroH1) splitWords(heroH1);
    requestAnimationFrame(() => requestAnimationFrame(() => heroH1?.classList.add("in")));
    document.querySelectorAll(".section-title").forEach(splitWords);

    /* reveal de blocos com atraso não uniforme */
    const rv = [...document.querySelectorAll(RV_SEL)];
    rv.forEach((el) => {
      const sibs = [...(el.parentElement?.children || [])].filter((c) => (c as Element).matches?.(RV_SEL));
      el.style.setProperty("--d", STAG[Math.min(sibs.indexOf(el), STAG.length - 1)] + "ms");
      el.classList.add("rv");
    });

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          io.unobserve(el);
          el.classList.add("in");
          if (el.matches(".section,.pain")) el.classList.add("seen");
          if (el.classList.contains("rv")) {
            const done = (ev: TransitionEvent) => {
              if (ev.target === el && ev.propertyName === "opacity") {
                el.classList.remove("rv");
                el.removeEventListener("transitionend", done as EventListener);
              }
            };
            el.addEventListener("transitionend", done as EventListener);
          }
        }),
      { threshold: 0.05, rootMargin: "0px 0px -5% 0px" }
    );
    [...rv, ...document.querySelectorAll(".section-title,.section,.pain")].forEach((el) => io.observe(el));

    /* marquees pausam fora da tela */
    const mq = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting)));
    document.querySelectorAll(".marquee").forEach((m) => mq.observe(m));

    return () => {
      io.disconnect();
      mq.disconnect();
    };
  }, []);

  /* ---------- Sticky + progresso de leitura ---------- */
  useEffect(() => {
    const sticky = document.getElementById("sticky");
    const hero = document.getElementById("inicio");
    const offerSection = document.getElementById("oferta");
    const bar = document.getElementById("progress");
    let ticking = false;

    const onScroll = () => {
      if (!sticky || !hero || !offerSection || !bar) return;
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")";
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 60) {
        document.querySelectorAll(".rv:not(.in)").forEach((el) => el.classList.add("in"));
      }
      sticky.classList.toggle(
        "show",
        hero.getBoundingClientRect().bottom < 0 && offerSection.getBoundingClientRect().top > innerHeight * 0.75
      );
      ticking = false;
    };

    const onScrollRaf = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    };

    onScroll();
    addEventListener("scroll", onScrollRaf, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScrollRaf);
      removeEventListener("resize", onScroll);
    };
  }, []);

  /* ---------- Checkout ---------- */
  const checkout = (type: keyof typeof OFFER) => {
    const url = OFFER[type].checkoutUrl;
    if (url) {
      if (type === "starter") trackCheckoutClick("Starter", 19.9);
      else if (type === "final") trackCheckoutClick("Final", 47.9);
      else trackCheckoutClick("Final", 34.9); // Final por R$ 34,90 no modal de recuperação
      window.location.assign(checkoutUrlWithParams(url, type));
    } else {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (statusRef.current) {
        statusRef.current.textContent =
          "Link da Cakto para " +
          (type === "starter" ? "Starter" : type === "final" ? "Final" : "Final por R$ 34,90") +
          " ainda não configurado.";
      }
      if (!dialog.open) dialog.showModal();
    }
  };

  const handleStarterClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (statusRef.current) statusRef.current.textContent = "Links de pagamento pendentes de configuração.";
    dialog.showModal();
  };

  const handleFinalClick = (e: React.MouseEvent) => {
    e.preventDefault();
    checkout("final");
  };

  const handleAcceptUpgrade = (e: React.MouseEvent) => {
    e.preventDefault();
    checkout("upgrade");
  };

  const handleKeepStarter = () => checkout("starter");

  const handleDialogBackdrop = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) dialogRef.current?.close();
  };

  return (
    <>
      <div className="progress" id="progress" aria-hidden="true" />
      <div className="site">
        <main>
          {/* Hero */}
          <section className="hero" id="inicio">
            <div className="inner">
              <span className="eyebrow light">Conteúdo pronto para nutricionistas</span>
              <h1>
                Chega de abrir o Canva sem saber o que postar. <em>Escolha a pauta, ajuste e publique.</em>
              </h1>
              <div className="fan" aria-label="Exemplos das artes para feed">
                <img src="assets/feed-editorial-05.webp" alt="Arte do pack sobre planejamento de compras e organização da semana" fetchPriority="high" />
                <img src="assets/feed-editorial-01.webp" alt="Arte do pack sobre um prato do dia a dia com mais cor e variedade" fetchPriority="high" />
                <img src="assets/feed-editorial-03.webp" alt="Arte do pack sobre combinações de cardápio para a semana" fetchPriority="high" />
              </div>
              <p className="hero-copy">
                Artes, legendas e roteiros de Stories criados para nutricionistas. Você ajusta cores, fotos e textos no
                Canva e publica com a sua marca. A partir de <b>R$&nbsp;19,90</b>, pagamento único.
              </p>
              <div className="hero-actions">
                <a className="button gold" href="#por-dentro">
                  Ver as artes por dentro <span className="arr down" aria-hidden="true">↓</span>
                </a>
              </div>
              <div className="hero-trust">
                <span>Editável no Canva</span>
                <span>Legendas incluídas</span>
                <span>Sem mensalidade</span>
                <span>Garantia de 7 dias</span>
              </div>
            </div>
          </section>

          {/* Dor */}
          <section className="pain">
            <div className="inner">
              <h2>Você estudou para atender pacientes, não para virar designer.</h2>
              <div className="pain-grid">
                <span>O que postar hoje?</span>
                <span>Arte do zero toda semana</span>
                <span>Legenda que nunca fica pronta</span>
              </div>
              <p className="pain-note">Essas três tarefas roubam a hora que deveria ser sua. Aqui, elas já chegam resolvidas.</p>
            </div>
          </section>

          {/* Preview */}
          <section className="preview section" id="por-dentro">
            <div className="inner">
              <span className="eyebrow section-kicker">Veja antes de comprar</span>
              <h2 className="section-title">
                Estas são as artes reais. <span className="accent">Sem surpresa depois.</span>
              </h2>
              <p className="section-sub">Páginas reais do pack de feed, prontas para você personalizar no Canva.</p>
            </div>
            <div className="marquee" aria-label="Exemplos de posts em movimento">
              <div className="track">
                {[...FEED_IMAGES, ...FEED_IMAGES].map((file, i) => (
                  <div className="post" key={`post-${i}`}>
                    { }
                    <img src={`assets/${file}`} alt={`Exemplo de arte para feed ${(i % FEED_IMAGES.length) + 1}`} loading="lazy" />
                  </div>
                ))}
              </div>
            </div>
            <div className="inner">
              <a className="button" href="#oferta">
                Quero escolher meu pacote <span className="arr" aria-hidden="true">→</span>
              </a>
            </div>
          </section>

          {/* Dentro do material */}
          <section className="access section" id="canva">
            <div className="inner">
              <span className="eyebrow section-kicker">Dentro do material</span>
              <h2 className="section-title">
                É simples assim: <span className="accent">abre, troca e publica.</span>
              </h2>
              <p className="section-sub">
                Veja o pack aberto no Canva, escolha a arte e ajuste cores, fotos e textos para o seu perfil. Os vídeos
                abaixo mostram o material real em uso.
              </p>
              <div className="workspace">
                { }
                <img
                  src="assets/canva-macbook.webp"
                  alt="Pack de carrosséis aberto no Canva, com páginas e editor visíveis"
                  loading="lazy"
                />
                <div className="workspace-note">
                  <b>Uma base pronta para a sua marca</b>
                  <span>Artes e sequências editáveis. Você decide o que manter e o que personalizar.</span>
                </div>
              </div>
              <div className="phone-grid">
                <figure>
                  <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="none"
                    poster="assets/canva-feed-poster.webp"
                    aria-label="Gravação do pack aberto no Canva no celular"
                  >
                    <source src="assets/canva-feed.mp4" type="video/mp4" />
                  </video>
                  <figcaption>Veja as artes e legendas no celular</figcaption>
                </figure>
                <figure>
                  <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="none"
                    poster="assets/canva-roteiros-poster.webp"
                    aria-label="Gravação da edição de uma página no Canva no celular"
                  >
                    <source src="assets/canva-roteiros.mp4" type="video/mp4" />
                  </video>
                  <figcaption>Abra uma página e personalize</figcaption>
                </figure>
              </div>
              <div className="reels-mini">
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="none"
                  poster="assets/reels-exemplo-poster.webp"
                  aria-label="Exemplo do arquivo de Reels"
                >
                  <source src="assets/reels-exemplo.mp4" type="video/mp4" />
                </video>
                <div>
                  <span className="eyebrow">Também no Final</span>
                  <h3>Arquivo de Reels</h3>
                  <p>Exemplo do formato vertical incluído no pacote completo.</p>
                </div>
              </div>
              <a className="button" href="#oferta">
                Ver pacotes e preços <span className="arr" aria-hidden="true">→</span>
              </a>
            </div>
          </section>

          {/* 3 passos */}
          <section className="how section">
            <div className="inner">
              <span className="eyebrow section-kicker">3 passos</span>
              <h2 className="section-title">
                Do tema ao post publicado, <span className="accent">sem partir do zero.</span>
              </h2>
              <div className="how-list">
                <div className="how-step">
                  <b>01</b>
                  <div>
                    <strong>Escolha o tema</strong>
                    <p>Ache a pauta que combina com o que você quer comunicar hoje.</p>
                  </div>
                </div>
                <div className="how-step">
                  <b>02</b>
                  <div>
                    <strong>Ajuste no Canva</strong>
                    <p>Troque fotos, cores e textos. Adapte a legenda ao seu atendimento.</p>
                  </div>
                </div>
                <div className="how-step">
                  <b>03</b>
                  <div>
                    <strong>Publique com a sua cara</strong>
                    <p>Poste no seu ritmo, com a identidade do seu consultório.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* O que você recebe */}
          <section className="core section">
            <div className="inner">
              <span className="eyebrow section-kicker">O que você recebe</span>
              <h2 className="section-title">
                Artes, legendas e roteiros <span className="accent">para nunca mais começar do zero.</span>
              </h2>
              <p className="section-sub">Use os temas como estão ou adapte para a sua especialidade. Tudo já vem organizado.</p>
              <div className="core-grid">
                <article className="core-card">
                  <span className="core-tag">Feed no Canva</span>
                  <h3>Conteúdo Pronto para Nutricionistas</h3>
                  { }
                  <img src="assets/produto-feed.webp" alt="Capa Conteúdo Pronto para Nutricionistas" loading="lazy" />
                  <p>
                    <strong>Seu feed pronto para ganhar a sua marca.</strong> Pautas, artes e legendas de apoio organizadas
                    para você adaptar.
                  </p>
                  <ul className="core-points">
                    <li>Artes editáveis: troque foto, cor, fonte e texto</li>
                    <li>Legendas de apoio para cada pauta</li>
                    <li>Aulas para baixar e editar</li>
                  </ul>
                </article>
                <article className="core-card">
                  <span className="core-tag">Roteiros em PDF</span>
                  <h3>Stories Prontos para Nutricionistas</h3>
                  { }
                  <img src="assets/produto-stories-roteiros.webp" alt="Capa Stories Prontos para Nutricionistas" loading="lazy" />
                  <p>
                    <strong>Saiba o que falar nos Stories.</strong> Um PDF com temas e textos para você adaptar ao seu
                    jeito e ao seu público.
                  </p>
                  <ul className="core-points">
                    <li>Roteiros prontos para conversar com seus seguidores</li>
                    <li>Temas pensados para nutricionistas</li>
                    <li>Textos que você ajusta à sua abordagem</li>
                  </ul>
                </article>
              </div>
            </div>
          </section>

          {/* 7 bônus */}
          <section className="bonus section">
            <div className="inner">
              <div className="bonus-mark" aria-hidden="true">
                7
              </div>
              <span className="eyebrow light section-kicker">Inclusos no pacote Final</span>
              <h2 className="section-title">
                Leve também <span className="accent">7 bônus</span> para variar o feed e planejar o mês.
              </h2>
              <p className="section-sub">Do calendário ao eBook, tudo para você publicar com mais constância.</p>
              <div className="bonus-list">
                {BONUSES.map((b, i) => (
                  <article className="bonus-item" key={b.title}>
                    { }
                    <img src={`assets/${b.img}`} alt={`Capa ${b.title}`} loading="lazy" />
                    <div>
                      <span>BÔNUS {String(i + 1).padStart(2, "0")}</span>
                      <h3>{b.title}</h3>
                      <p>{b.desc}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Depoimentos */}
          <section className="proof section">
            <span className="eyebrow section-kicker">Experiências de clientes</span>
            <h2 className="section-title">
              Quem já usou <span className="accent">conta como foi.</span>
            </h2>
            <div className="marquee" aria-label="Depoimentos em movimento">
              <div className="proof-track">
                {[...COMMENTS, ...COMMENTS].map((c, i) => (
                  <article className="proof-card" key={`proof-${i}`}>
                    <span className="stars" aria-label="Cinco estrelas">
                      ★★★★★
                    </span>
                    <blockquote>“{c.quote}”</blockquote>
                    <b>
                      {c.name} · {c.city}
                    </b>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Valor */}
          <section className="value section">
            <div className="inner">
              <span className="eyebrow section-kicker">O que você ganha de volta</span>
              <h2 className="section-title">
                Menos tempo criando. <span className="accent">Mais tempo para os seus pacientes.</span>
              </h2>
              <p className="section-sub">
                Hoje, cada post pede pauta, arte e legenda. Aqui os três já têm um ponto de partida, e você só adapta.
              </p>
              <div className="value-list">
                <div>
                  <span>01</span>
                  <strong>Fim da página em branco</strong>
                  <p>Escolha uma pauta pronta em vez de começar do zero.</p>
                </div>
                <div>
                  <span>02</span>
                  <strong>Feed com a sua identidade</strong>
                  <p>Personalize os modelos no Canva e mantenha o visual consistente.</p>
                </div>
                <div>
                  <span>03</span>
                  <strong>Mais formatos para variar</strong>
                  <p>No Final, você ainda recebe carrosséis, Reels, destaques e 7 bônus.</p>
                </div>
              </div>
              <p className="value-end">
                A partir de <b>R$&nbsp;19,90</b>, pagamento único. Sem mensalidade.
              </p>
            </div>
          </section>

          {/* Oferta */}
          <section className="offer section" id="oferta">
            <div className="inner">
              <span className="eyebrow section-kicker">Escolha o seu pacote</span>
              <h2 className="section-title">
                Comece pelo essencial ou <span className="accent">leve tudo por R$&nbsp;28 a mais.</span>
              </h2>
              <p className="section-sub">Starter para começar. Final para ter feed, carrosséis, Reels e bônus no mesmo lugar.</p>
              <div className="offer-hl">
                <p className="offer-hl-lead">Artes prontas para você adaptar. Mais opções para manter seu perfil ativo.</p>
                <span className="offer-hl-tag">★ Bônus do pacote Final</span>
                <div className="offer-stats">
                  <div>
                    <span className="num">★ +45</span>
                    <span className="lbl">artes extras para Feed</span>
                  </div>
                  <div>
                    <span className="num">★ +45</span>
                    <span className="lbl">artes extras para Stories</span>
                  </div>
                  <div>
                    <span className="num">★ +20</span>
                    <span className="lbl">artes prontas para Carrosséis</span>
                  </div>
                </div>
                <p className="offer-hl-sum">110 artes bônus em diferentes formatos.</p>
              </div>
              <div className="plans">
                <article className="plan featured">
                  <div className="plan-head">
                    <span className="eyebrow">Melhor custo-benefício</span>
                  </div>
                  <h3>Final</h3>
                  <p className="plan-intro">Tudo do Starter, mais carrosséis, Reels, destaques e 7 bônus.</p>
                  <div className="plan-art">
                    { }
                    <img src="assets/plano-final.webp" alt="Composição do pacote Final" loading="lazy" />
                  </div>
                  <ul>
                    <li>Artes de Feed editáveis no Canva</li>
                    <li>Legendas para Feed e Stories</li>
                    <li>Roteiros de Stories em PDF</li>
                    <li>Carrosséis editáveis no Canva</li>
                    <li>Artes para Destaques</li>
                    <li>Arquivo de Reels</li>
                    <li>Aulas para baixar e editar</li>
                  </ul>
                  <div className="plan-bonus">
                    <span className="pb-head">★ Bônus do pacote Final</span>
                    <ul>
                      <li>
                        <b>Bônus 01 — +45 artes extras para Feed</b>
                        <span>Mais opções para variar o feed.</span>
                      </li>
                      <li>
                        <b>Bônus 02 — +45 artes extras para Stories</b>
                        <span>Para manter os Stories ativos na semana.</span>
                      </li>
                      <li>
                        <b>Bônus 03 — +20 artes prontas para Carrosséis</b>
                        <span>Sequências para desenvolver assuntos em etapas.</span>
                      </li>
                      <li>
                        <b>Bônus 04 — Calendário de Conteúdo</b>
                        <span>Uma base para planejar o que postar.</span>
                      </li>
                      <li>
                        <b>Bônus 05 — Organizador de Feed</b>
                        <span>Para distribuir as artes com harmonia.</span>
                      </li>
                      <li>
                        <b>Bônus 06 — Guia Paleta de Cores</b>
                        <span>Referência para escolher e combinar cores.</span>
                      </li>
                      <li>
                        <b>Bônus 07 — eBook complementar: “Uma pauta, várias publicações”</b>
                        <span>Um mesmo tema em publicações de Feed, Carrossel e Stories.</span>
                      </li>
                    </ul>
                  </div>
                  <div className="price">
                    <small>Pagamento único</small>R$&nbsp;47,90
                  </div>
                  <p className="anchor">Menos de R$&nbsp;0,44 por arte, contando só as 110 artes bônus.</p>
                  <a className="button" href={OFFER.final.checkoutUrl ?? "#"} data-checkout="final" onClick={handleFinalClick}>
                    Quero o Final por R$&nbsp;47,90 <span className="arr" aria-hidden="true">→</span>
                  </a>
                  <p className="micro">Sem mensalidade · Acesso digital · Garantia de 7 dias</p>
                </article>
                <article className="plan">
                  <div className="plan-head">
                    <span className="eyebrow">Essencial</span>
                  </div>
                  <h3>Starter</h3>
                  <p className="plan-intro">O essencial para publicar com menos esforço.</p>
                  <div className="plan-art">
                    { }
                    <img src="assets/plano-starter.webp" alt="Composição do pacote Starter" loading="lazy" />
                  </div>
                  <ul>
                    <li>Artes de Feed editáveis no Canva</li>
                    <li>Legendas para Feed e Stories</li>
                    <li>Roteiros de Stories em PDF</li>
                    <li>Aulas para baixar e editar</li>
                    <li className="pb-yes">BÔNUS incluso — Guia Paleta de Cores</li>
                  </ul>
                  <div className="plan-x">
                    <span className="px-head">Só no pacote Final</span>
                    <ul>
                      <li className="no">Carrosséis editáveis no Canva</li>
                      <li className="no">Artes para Destaques</li>
                      <li className="no">Arquivo de Reels</li>
                    </ul>
                  </div>
                  <p className="plan-note">
                    As artes extras para Feed e Stories, o Calendário, o Organizador e o eBook são bônus do pacote Final.
                  </p>
                  <div className="price">
                    <small>Pagamento único</small>R$&nbsp;19,90
                  </div>
                  <a className="button ghost" href={OFFER.starter.checkoutUrl ?? "#"} data-checkout="starter" onClick={handleStarterClick}>
                    Começar com o Starter
                  </a>
                  <p className="micro">Sem mensalidade · Acesso digital · Garantia de 7 dias</p>
                </article>
              </div>
            </div>
          </section>

          {/* Depois da compra */}
          <section className="access-steps section">
            <div className="inner">
              <span className="eyebrow section-kicker">Depois da compra</span>
              <h2 className="section-title">
                Compra feita? <span className="accent">Abra o e-mail e comece a adaptar.</span>
              </h2>
              <div className="access-list">
                <div>
                  <span className="access-icon" aria-hidden="true">✉</span>
                  <div>
                    <strong>01 · Confira o e-mail da compra</strong>
                    <p>A confirmação e as instruções chegam ao endereço informado no checkout.</p>
                  </div>
                </div>
                <div>
                  <span className="access-icon" aria-hidden="true">▤</span>
                  <div>
                    <strong>02 · Abra o PDF de acesso</strong>
                    <p>Nele você encontra os links dos materiais e a orientação para abrir cada arquivo.</p>
                  </div>
                </div>
                <div>
                  <span className="access-icon" aria-hidden="true">✓</span>
                  <div>
                    <strong>03 · Escolha e personalize</strong>
                    <p>Abra os modelos no Canva, ajuste para a sua marca e publique no seu ritmo.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Garantia */}
          <section className="guarantee section">
            <div className="inner">
              <div className="guarantee-card">
                <div className="seal" aria-hidden="true">
                  <svg viewBox="0 0 100 120" width="94" height="112" role="presentation">
                    <defs>
                      <linearGradient id="goldSeal" x1="0" x2="1" y1="0" y2="1">
                        <stop stopColor="#f5e6c8" />
                        <stop offset=".48" stopColor="#c79b55" />
                        <stop offset="1" stopColor="#846038" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M50 3 91 17v41c0 26-16 44-41 58C25 102 9 84 9 58V17L50 3Z"
                      fill="url(#goldSeal)"
                      stroke="#fff7e8"
                      strokeWidth="2"
                    />
                    <path
                      d="M50 12 83 23v35c0 20-11 35-33 48C28 93 17 78 17 58V23L50 12Z"
                      fill="#0A3B35"
                      stroke="#ead8ad"
                      strokeWidth="1.5"
                    />
                    <text x="50" y="43" textAnchor="middle" fill="#ead8ad" fontSize="8" fontWeight="700" letterSpacing="1.5">
                      GARANTIA
                    </text>
                    <text x="50" y="79" textAnchor="middle" fill="#fff5df" fontSize="37" fontWeight="700">
                      7
                    </text>
                    <text x="50" y="92" textAnchor="middle" fill="#ead8ad" fontSize="9" fontWeight="700" letterSpacing="2">
                      DIAS
                    </text>
                  </svg>
                </div>
                <div>
                  <span className="eyebrow">Risco zero na sua decisão</span>
                  <h2>7 dias para testar sem risco.</h2>
                  <p>
                    Abra os materiais, edite uma arte e veja se faz sentido para o seu perfil. Se não fizer, solicite o
                    reembolso em até 7 dias após a compra, conforme as condições do checkout.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="faq section">
            <div className="inner">
              <h2 className="section-title">
                Ainda tem dúvida? <span className="accent">Veja aqui.</span>
              </h2>
              <details>
                <summary>Preciso saber design para usar?</summary>
                <p>Não. Você troca textos, cores e fotos em modelos já montados no Canva.</p>
              </details>
              <details>
                <summary>Posso personalizar os materiais?</summary>
                <p>Sim. Ajuste textos, identidade visual e abordagem antes de publicar.</p>
              </details>
              <details>
                <summary>O que muda do Starter para o Final?</summary>
                <p>O Final acrescenta carrosséis, destaques, arquivo de Reels e 7 bônus no total. O Guia de Paleta de Cores vem nos dois pacotes.</p>
              </details>
              <details>
                <summary>Os Stories são artes prontas?</summary>
                <p>No Starter e no Final, os Stories vêm como roteiros em PDF. O Final ainda inclui +45 artes extras para Stories como bônus.</p>
              </details>
              <details>
                <summary>Tem mensalidade?</summary>
                <p>Não. O pagamento é único e o acesso é digital.</p>
              </details>
              <details>
                <summary>Como recebo os arquivos?</summary>
                <p>
                  Após a compra, você recebe um e-mail de confirmação. Nele há o acesso ao PDF com os links dos materiais
                  e as instruções para abrir e editar os arquivos.
                </p>
              </details>
              <div className="final-cta" id="final-cta">
                <h2>Seu próximo post pode sair daqui.</h2>
                <p>Escolha uma pauta, ajuste no Canva e publique. Com 7 dias de garantia.</p>
                <a className="button gold big" href={OFFER.final.checkoutUrl ?? "#"} data-checkout="final" onClick={handleFinalClick}>
                  Quero o Final por R$&nbsp;47,90 <span className="arr" aria-hidden="true">→</span>
                </a>
                <button className="text-button" type="button" data-checkout="starter" onClick={handleStarterClick}>
                  Prefiro começar pelo Starter
                </button>
              </div>
            </div>
          </section>
        </main>
        <footer className="foot">Conteúdo Pronto para Nutricionistas · Todos os direitos reservados.</footer>
      </div>

      <div className="sticky" id="sticky">
        <b>Pacote Final · R$&nbsp;47,90</b>
        <a href="#oferta">Ver pacotes</a>
      </div>

      {/* Oferta de recuperação (upgrade) */}
      <dialog className="upgrade" ref={dialogRef} aria-label="Oferta do pacote completo" onClick={handleDialogBackdrop}>
        <button
          className="close"
          aria-label="Fechar"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>
        <div className="upgrade-art">
          { }
          <img src="assets/plano-final.webp" alt="Pacote Final" />
        </div>
        <div className="upgrade-copy">
          <span className="eyebrow">Antes de continuar</span>
          <h2>Você está a R$&nbsp;15 do pacote completo.</h2>
          <p>
            Leve carrosséis, Reels, destaques e os 7 bônus junto com o Starter. Esta condição está disponível nesta etapa.
          </p>
          <div className="upgrade-price">
            + R$&nbsp;15<small>Final completo por R$&nbsp;34,90, em vez de R$&nbsp;47,90.</small>
          </div>
          <a href={OFFER.upgrade.checkoutUrl ?? "#"} className="button" onClick={handleAcceptUpgrade}>
            Sim, quero o Final por R$&nbsp;34,90 <span className="arr" aria-hidden="true">→</span>
          </a>
          <button className="text-button" onClick={handleKeepStarter}>
            Não, continuar só com o Starter (R$&nbsp;19,90)
          </button>
          <p className="pending" id="upgradeStatus" ref={statusRef} aria-live="polite">
            Pagamento único · Acesso digital
          </p>
        </div>
      </dialog>
    </>
  );
}
