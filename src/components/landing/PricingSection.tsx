import { Link } from "react-router-dom";
import { IVA_LEGEND, MAX_PRICE_PER_SCREEN, PRICING_TIERS } from "@/config/pricing";
import { formatCop } from "@/config/devices";
import { PlanPriceCards } from "@/components/pricing/PlanPriceCards";

/**
 * Precios de la página principal. Es el ÚNICO lugar de la landing donde
 * aparecen montos: las tarjetas viven en PlanPriceCards y los tramos por
 * volumen, con su calculadora, en /precios.
 */
export default function PricingSection() {
  return (
    <section id="precios" className="relative scroll-mt-20 overflow-hidden px-4 py-16 md:px-6 md:py-20">
      <div className="section-glow" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-primary-soft">
            Precios
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {formatCop(MAX_PRICE_PER_SCREEN)} por pantalla al mes
          </h2>
          <p className="mt-3 text-muted-foreground">
            Un solo precio, dos formas de pagarlo. {IVA_LEGEND}, sin costos ocultos.
          </p>
        </div>

        <PlanPriceCards />

        <p className="mt-6 text-sm text-muted-foreground">
          ¿Tienes más de {PRICING_TIERS[0].max} pantallas?{" "}
          <Link to="/precios" className="font-medium text-primary-soft underline underline-offset-4">
            Mira el precio por volumen
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
