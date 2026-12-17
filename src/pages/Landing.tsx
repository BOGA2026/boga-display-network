import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowRight, Instagram, Linkedin } from "lucide-react";
import Seo from "@/components/Seo";
import { prefetchPublicRoutes } from "@/lib/prefetch";
import { attemptAutoplay } from "@/lib/autoplay";
import logoVisualia from "@/assets/logo-visualia-96.webp";
import LandingHeader from "@/components/landing/LandingHeader";
import StickyCtaBar from "@/components/landing/StickyCtaBar";
import ExpertChat from "@/components/landing/ExpertChat";
import WhatsAppIcon from "@/components/landing/WhatsAppIcon";
import PremiumBackground from "@/components/layout/PremiumBackground";
import ClientScreensShowcase from "@/components/landing/ClientScreensShowcase";
import CompatibilitySection from "@/components/landing/CompatibilitySection";
import PricingSection from "@/components/landing/PricingSection";
import SequenceVideo, { type SequenceClip } from "@/components/media/SequenceVideo";
import { Faq } from "@/components/Faq";
import { CLIENT_SCREENS } from "@/config/clientScreens";
import { COMPAT_CLIPS } from "@/config/compatibilityMedia";
import { PRIMARY_CTA_LABEL } from "@/config/pricing";
import { SALES_WHATSAPP_URL } from "@/config/support";

/*
 * La página principal tiene SEIS secciones y ninguna se repite:
 *   1. Hero (con una pantalla real de un cliente)
 *   2. Clientes
 *   3. Cómo funciona (tres pasos)
 *   4. Compatibilidad
 *   5. Precios (el único lugar con montos)
 *   6. Preguntas frecuentes + contacto
 * Un solo botón principal ("Crea tu cuenta") y WhatsApp como secundario.
 */

const SUBHEAD =
  "Cambia precios y promociones desde tu celular y se actualizan al instante en todas las pantallas de tu restaurante. Sin diseñador, sin técnico, sin imprimir cartas nunca más.";

const steps = [
  {
    num: "01",
    title: "Conecta tu pantalla",
    desc: "Instala la app en tu televisor o conecta el dispositivo al HDMI. La pantalla muestra un código de 6 dígitos: lo escribes una sola vez desde tu celular.",
  },
  {
    num: "02",
    title: "Sube tu contenido",
    desc: "Fotos, videos, menús y promociones, desde tu celular o computador.",
  },
  {
    num: "03",
    title: "Vende más",
    desc: "Programa qué mostrar y a qué hora. Tu menú cambia solo y tus clientes deciden más rápido.",
  },
];

/** Secuencia continua: dispositivo → HDMI → código → menú al aire. */
const SEQUENCE: SequenceClip[] = [
  { label: "El dispositivo", ...COMPAT_CLIPS.dispositivo },
  { label: "Conéctalo al HDMI", ...COMPAT_CLIPS.paso1 },
  { label: "Vincula tu pantalla", ...COMPAT_CLIPS.paso2 },
  { label: "Ya estás al aire", ...COMPAT_CLIPS.paso3 },
];

const HERO_SCREEN = CLIENT_SCREENS[0];

const primaryCta =
  "group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#5227FF] px-8 py-3.5 text-base font-semibold text-white transition-all duration-300 hover:shadow-[0_0_40px_rgba(82,39,255,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B19EEF]";
const secondaryCta =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/20 bg-transparent px-8 py-3.5 text-base font-medium text-white transition-all duration-300 hover:border-white/40 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40";

// ---------- Fire TV redirect ----------
const isFireTvBrowser = () => {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /AFT|Silk|Fire TV|AmazonWebAppPlatform/i.test(ua);
};

const Landing = () => (isFireTvBrowser() ? <Navigate to="/tv" replace /> : <LandingPage />);

const LandingPage = () => {
  const [chatOpen, setChatOpen] = useState(false);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const [heroFrameReady, setHeroFrameReady] = useState(false);

  // Warm up likely-next public route chunks during idle time.
  useEffect(() => {
    prefetchPublicRoutes(["/precios", "/studio", "/descargar-apk"]);
  }, []);

  // Reveal de las tarjetas al entrar al viewport.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const elements = document.querySelectorAll(".reveal-on-scroll");
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <PremiumBackground className="public-shell">
      <Seo
        title="Visualia | Menús digitales para restaurantes – Pantallas que venden"
        description="Menús digitales y cartelería inteligente para restaurantes y negocios físicos en Colombia. Actualiza precios y promociones en segundos desde el celular."
        path="/"
      />
      <LandingHeader />

      {/* 1. HERO */}
      <section
        className="relative overflow-x-clip overflow-y-visible px-4 pb-10 pt-24 md:px-6 md:pt-28"
        aria-labelledby="hero-title"
      >
        <div className="section-glow" aria-hidden="true" />
        <div className="hero-aurora" aria-hidden="true">
          <div className="hero-aurora-3" />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl text-center">
          <h1
            id="hero-title"
            className="hero-rise hero-rise-1 mt-4 font-display text-[40px] font-bold leading-[1.05] tracking-[-0.02em] text-white sm:text-6xl md:text-7xl"
          >
            Menús digitales para restaurantes:{" "}
            <span className="bg-gradient-to-r from-[#5227FF] to-[#B19EEF] bg-clip-text text-transparent">
              pantallas que venden
            </span>
          </h1>
          <p className="hero-rise hero-rise-2 mx-auto mt-6 max-w-2xl text-base text-white/75 sm:text-lg">
            {SUBHEAD}
          </p>

          <div className="hero-rise hero-rise-3 mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center">
            <Link to="/registro" data-analytics="cta_hero_registro" className={primaryCta}>
              {PRIMARY_CTA_LABEL}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href={SALES_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics="cta_hero_whatsapp"
              className={secondaryCta}
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
          </div>

          {/* Pantalla real de un cliente: el ÚNICO video que se carga al entrar. */}
          <div
            className="relative mx-auto mt-10 w-full overflow-hidden rounded-2xl"
            style={{
              aspectRatio: "16 / 9",
              boxShadow:
                "0 30px 80px -20px rgba(0,0,0,0.35), 0 12px 40px -12px rgba(82,39,255,0.28), inset 0 0 0 1px rgba(255,255,255,0.06)",
            }}
          >
            <video
              ref={heroVideoRef}
              data-testid="hero-video"
              autoPlay
              muted
              loop
              playsInline
              // @ts-ignore atributo de iOS antiguo
              webkit-playsinline="true"
              preload="metadata"
              poster={HERO_SCREEN.poster}
              width={1280}
              height={720}
              aria-label={`Pantalla de menú digital de ${HERO_SCREEN.client}`}
              onLoadedData={(event) => attemptAutoplay(event.currentTarget)}
              // Los clips empiezan con un fade desde negro. Mientras llega el
              // primer cuadro visible, mantenemos la portada, no un marco vacío.
              onTimeUpdate={(event) => {
                if (!heroFrameReady && event.currentTarget.currentTime >= 0.6) setHeroFrameReady(true);
              }}
              className="absolute inset-0 h-full w-full object-cover"
            >
              <source src={HERO_SCREEN.src} type="video/mp4" />
            </video>
            {!heroFrameReady && (
              <img
                src={HERO_SCREEN.poster}
                alt="Menú digital de El Carnal"
                width={1280}
                height={720}
                {...{ fetchpriority: "high" }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 backdrop-blur-md sm:right-4 sm:top-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white sm:text-xs">
                Pantallas de clientes
              </span>
            </div>
            <div className="absolute bottom-3 left-3 max-w-[70%] rounded-full border border-white/15 bg-black/60 px-3 py-1.5 backdrop-blur-md sm:bottom-4 sm:left-4">
              <span className="block truncate text-xs font-medium text-white sm:text-sm">
                {HERO_SCREEN.client}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CLIENTES */}
      <ClientScreensShowcase />

      {/* 3. CÓMO FUNCIONA — los tres pasos, una sola vez */}
      <section id="como-funciona" className="scroll-mt-20 px-4 py-16 md:px-6 md:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 max-w-2xl">
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-primary-soft">
              Cómo funciona
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Tres pasos. Listo en 10 minutos.
            </h2>
          </div>

          <div className="grid items-start gap-8 md:grid-cols-2">
            <ol className="m-0 flex list-none flex-col gap-4 p-0">
              {steps.map((s, i) => (
                <li
                  key={s.num}
                  className="v-card reveal-on-scroll flex gap-5 p-6"
                  style={{ transitionDelay: `${i * 120}ms` }}
                >
                  <span className="font-display bg-gradient-to-r from-[#5227FF] to-[#B19EEF] bg-clip-text text-4xl font-bold leading-none tracking-tight text-transparent">
                    {s.num}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-white">{s.title}</h3>
                    <p className="mt-1 text-sm text-white/75">{s.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            <SequenceVideo clips={SEQUENCE} placeholder="Video del dispositivo" />
          </div>
        </div>
      </section>

      {/* 4. COMPATIBILIDAD */}
      <CompatibilitySection />

      {/* 5. PRECIOS */}
      <PricingSection />

      {/* 6. PREGUNTAS FRECUENTES + CONTACTO */}
      <Faq>
      <div className="mt-14" aria-labelledby="contacto-title">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="contacto-title" className="font-display text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            ¿Te quedó alguna duda?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Escríbenos y te decimos con franqueza si Visualia es para ti. O crea tu cuenta y conecta
            tu primera pantalla en 10 minutos.
          </p>
          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center">
            <Link to="/registro" data-analytics="cta_final_registro" className={primaryCta}>
              {PRIMARY_CTA_LABEL}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href={SALES_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics="cta_final_whatsapp"
              className={secondaryCta}
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
      </Faq>

      {/* Footer */}
      <footer id="contacto" className="scroll-mt-20 px-4 py-12 md:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <img src={logoVisualia} alt="Logotipo de Visualia" className="h-7 w-auto" width={120} height={28} />
              <p className="mt-3 max-w-sm text-sm text-muted-foreground">
                Pantallas que venden más para restaurantes y negocios físicos.
              </p>
              <div className="mt-4 flex gap-3">
                <a
                  href="https://www.instagram.com/visualiamedia"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram de Visualia"
                  className="text-muted-foreground transition hover:text-primary"
                >
                  <Instagram className="h-5 w-5" />
                </a>
                <a
                  href="https://www.linkedin.com/company/visualiamedia"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn de Visualia"
                  className="text-muted-foreground transition hover:text-primary"
                >
                  <Linkedin className="h-5 w-5" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="mb-3 font-display text-sm font-semibold text-foreground">Producto</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#como-funciona" className="rounded-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Cómo funciona</a></li>
                <li><a href="#precios" className="rounded-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Precios</a></li>
                <li><a href="#faq" className="rounded-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Preguntas frecuentes</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 font-display text-sm font-semibold text-foreground">Contacto</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="mailto:hola@visualiamedia.com" className="rounded-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">hola@visualiamedia.com</a></li>
                <li><a href="https://wa.me/573163265696" target="_blank" rel="noopener noreferrer" className="rounded-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">WhatsApp: +57 316 3265696</a></li>
                <li>Bogotá, Colombia</li>
                <li><Link to="/nosotros" className="rounded-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Quiénes somos</Link></li>
                <li><Link to="/soporte" className="rounded-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Soporte</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border/40 pt-6 text-xs text-muted-foreground md:flex-row">
            <p>© 2026 Boga Casa de Contenidos S.A.S. · NIT 900.325.011-10 · Visualia es una marca de Boga S.A.S. · Colombia</p>
            <div className="flex gap-4">
              <Link to="/terminos" className="rounded-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Términos</Link>
              <Link to="/privacidad" className="rounded-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Privacidad</Link>
            </div>
          </div>
        </div>
      </footer>
      <div className="h-20" aria-hidden="true" />

      <StickyCtaBar />
      <ExpertChat open={chatOpen} onOpenChange={setChatOpen} />
    </PremiumBackground>
  );
};

export default Landing;
