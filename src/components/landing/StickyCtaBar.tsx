import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PRIMARY_CTA_LABEL } from "@/config/pricing";
import { SALES_WHATSAPP_URL } from "@/config/support";
import { ArrowRight } from "lucide-react";
import WhatsAppIcon from "@/components/landing/WhatsAppIcon";

/** Variable CSS con el alto de la barra: el chat flotante se corre esa distancia. */
const OFFSET_VAR = "--sticky-cta-offset";

/**
 * Barra CTA fija en la parte inferior de la landing.
 * Aparece cuando el usuario baja del hero. Mientras está visible publica su
 * alto en `--sticky-cta-offset` para que el chat flotante nunca la tape.
 */
export default function StickyCtaBar() {
  const [visible, setVisible] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () =>
      root.style.setProperty(OFFSET_VAR, visible ? `${barRef.current?.offsetHeight ?? 0}px` : "0px");
    apply();
    window.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("resize", apply);
      root.style.removeProperty(OFFSET_VAR);
    };
  }, [visible]);

  return (
    <div
      ref={barRef}
      data-testid="sticky-cta-bar"
      className={`fixed inset-x-0 bottom-0 z-40 transition-all duration-300 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="border-t border-white/10 bg-[#0b0616]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <p className="hidden text-sm text-white/80 md:block">
            Conecta tu primera pantalla en 10 minutos.
          </p>
          <div className="flex w-full items-center gap-3 md:w-auto">
            <Link
              to="/registro"
              data-analytics="cta_sticky_registro"
              className="group inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#5227FF] px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:shadow-[0_0_32px_rgba(82,39,255,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B19EEF] md:flex-none"
            >
              {PRIMARY_CTA_LABEL}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href={SALES_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics="cta_sticky_whatsapp"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white transition-colors hover:border-white/40 hover:bg-white/5"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
