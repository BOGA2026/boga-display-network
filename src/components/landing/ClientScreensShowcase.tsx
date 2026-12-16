import { useEffect, useRef, useState } from "react";
import { attemptAutoplay } from "@/lib/autoplay";
import { CLIENT_SCREENS, type ClientScreen } from "@/config/clientScreens";

const ROTATION_MS = 5000;

interface Props {
  /** Pantallas a rotar. Por defecto, todas menos la que ya ocupa el hero. */
  slides?: ClientScreen[];
}

/**
 * Carrusel de pantallas reales de clientes. Son videos GRABADOS, no una
 * transmisión: por eso el rótulo dice "Pantallas de clientes".
 *
 * Nada se pide a la red al entrar a la página: cada <video> arranca con
 * preload="none" y su portada WebP. El archivo se asigna recién cuando la
 * sección se acerca al viewport, y sólo el de la pantalla activa.
 */
export default function ClientScreensShowcase({ slides = CLIENT_SCREENS.slice(1) }: Props) {
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  /** Índices cuyo archivo ya se pidió: se cargan de a uno, al activarse. */
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set());
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          obs.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setActive((a) => (a + 1) % slides.length);
    }, ROTATION_MS);
    return () => window.clearInterval(id);
  }, [near, slides.length]);

  // El archivo del video activo se pide sólo cuando la sección está cerca.
  useEffect(() => {
    if (!near) return;
    setLoaded((prev) => (prev.has(active) ? prev : new Set(prev).add(active)));
  }, [near, active]);

  // Reproduce sólo el activo y pausa el resto.
  useEffect(() => {
    if (!near) return;
    const cleanups: Array<() => void> = [];
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === active && loaded.has(i)) {
        v.currentTime = 0;
        cleanups.push(attemptAutoplay(v));
      } else {
        v.pause();
      }
    });
    return () => cleanups.forEach((c) => c());
  }, [near, active, loaded]);

  return (
    <section
      ref={sectionRef}
      id="clientes"
      aria-labelledby="client-screens-title"
      className="relative scroll-mt-20 px-4 py-16 md:px-6 md:py-20"
    >
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 max-w-2xl">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-primary-soft">
            Clientes
          </p>
          <h2
            id="client-screens-title"
            className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl"
          >
            Así se ven las pantallas de nuestros clientes
          </h2>
          <p className="mt-3 text-muted-foreground">
            Más de 150 pantallas funcionando en restaurantes de Colombia, desde locales de una sola
            sede hasta cadenas como El Carnal y Mochisand.
          </p>
        </header>

        <div className="mx-auto w-full" style={{ maxWidth: 900 }}>
          <div
            className="relative rounded-[24px] border border-white/10 p-2 sm:p-3"
            style={{
              boxShadow:
                "0 30px 80px -20px rgba(0,0,0,0.35), 0 12px 40px -12px rgba(82,39,255,0.25), inset 0 0 0 1px rgba(255,255,255,0.04)",
            }}
          >
            <div className="relative overflow-hidden rounded-[16px]" style={{ aspectRatio: "16 / 9" }}>
              {slides.map((slide, i) => (
                <video
                  key={slide.src}
                  ref={(el) => (videoRefs.current[i] = el)}
                  src={loaded.has(i) ? slide.src : undefined}
                  poster={slide.poster}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-hidden={i !== active}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ opacity: i === active ? 1 : 0, transition: "opacity 500ms ease" }}
                />
              ))}

              <div className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 backdrop-blur-md sm:right-4 sm:top-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white sm:text-xs">
                  Pantallas de clientes
                </span>
              </div>

              <div className="absolute bottom-3 left-3 max-w-[70%] rounded-full border border-white/15 bg-black/60 px-3 py-1.5 backdrop-blur-md sm:bottom-4 sm:left-4">
                <span className="block truncate text-xs font-medium text-white sm:text-sm">
                  {slides[active].client}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2" role="tablist" aria-label="Elige una pantalla">
            {slides.map((s, i) => {
              const isActive = i === active;
              return (
                <button
                  key={s.src}
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Ver pantalla ${i + 1}: ${s.client}`}
                  onClick={() => setActive(i)}
                  className="flex h-6 items-center"
                >
                  <span
                    className="block h-1.5 rounded-full transition-all duration-300"
                    style={{
                      width: isActive ? 24 : 8,
                      background: isActive ? "hsl(var(--primary-soft))" : "rgba(255,255,255,0.3)",
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
