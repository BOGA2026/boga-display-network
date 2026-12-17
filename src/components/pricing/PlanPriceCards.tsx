import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Check, Minus } from "lucide-react";
import { VISUALIA_DEVICE_PRICE_COP, formatCop } from "@/config/devices";
import {
  ANNUAL_LIST_PRICE_PER_SCREEN,
  ANNUAL_TERMS,
  IVA_LEGEND,
  MAX_PRICE_PER_SCREEN,
  MONTHLY_TERMS,
  PRIMARY_CTA_LABEL,
  annualVariant,
  firstYearTotals,
} from "@/config/pricing";
import { getAttribution, setPlanChoice, trackConversion, type PlanChoice } from "@/lib/attribution";
import { checkoutHref } from "@/lib/checkout";
import { ExitOfferModal } from "@/components/pricing/ExitOfferModal";

interface Props {
  /** Se avisa al padre para que el mensaje de WhatsApp mencione el plan. */
  onChange?: (plan: PlanChoice) => void;
}

/**
 * Los precios, una sola vez: el visitante dice si necesita el dispositivo y
 * las dos tarjetas (mensual y anual) muestran sólo lo que le aplica. Cada
 * tarjeta entera lleva al checkout con el plan elegido. Los montos y los
 * textos vienen de src/config/pricing.ts.
 */
export function PlanPriceCards({ onChange }: Props) {
  const navigate = useNavigate();
  const answered = getAttribution().needs_device;
  const [needsDevice, setNeedsDevice] = useState<boolean>(answered ?? true);
  const variant = annualVariant(needsDevice);
  const totals = firstYearTotals(needsDevice, VISUALIA_DEVICE_PRICE_COP);

  const annualSavings = ANNUAL_LIST_PRICE_PER_SCREEN - variant.price;

  const go = (plan: PlanChoice) => {
    setPlanChoice(plan);
    trackConversion("plan_select", { plan });
    onChange?.(plan);
    navigate(checkoutHref({ plan, monthly: MAX_PRICE_PER_SCREEN, needsDevice }));
  };

  const cardBase =
    "v-card v-card-interactive v-focus-ring group relative flex cursor-pointer flex-col rounded-2xl border p-5 text-left transition-all duration-300";

  const clickProps = (plan: PlanChoice) => ({
    role: "link" as const,
    tabIndex: 0,
    onClick: () => go(plan),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go(plan);
      }
    },
  });

  const Feature = ({ on = true, children }: { on?: boolean; children: React.ReactNode }) => (
    <li className="flex items-start gap-2 text-sm">
      {on ? (
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
      ) : (
        <Minus className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      )}
      <span className={on ? "text-foreground" : "text-muted-foreground"}>{children}</span>
    </li>
  );

  return (
    <div id="planes">
      {/* Selector único: define qué se muestra en las dos tarjetas. */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span id="device-question" className="text-sm font-medium text-foreground">
          ¿Necesitas el dispositivo?
        </span>
        <div
          role="radiogroup"
          aria-labelledby="device-question"
          className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/60 p-1"
        >
          {[
            { value: true, label: "Sí" },
            { value: false, label: "No" },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={needsDevice === o.value}
              onClick={() => setNeedsDevice(o.value)}
              className={`v-focus-ring min-w-[56px] rounded-full px-4 py-2 text-sm font-medium transition ${
                needsDevice === o.value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid items-stretch gap-4 sm:grid-cols-2">
        {/* Mensual */}
        <div
          {...clickProps("mensual")}
          data-testid="plan-mensual"
          className={`${cardBase} border-border/70 bg-card/50 hover:-translate-y-1 hover:border-border hover:shadow-[0_16px_40px_-20px_hsl(var(--foreground)/0.35)]`}
        >
          <span className="text-base font-semibold text-foreground">Mensual</span>
          <span className="v-numeric mt-2 text-3xl font-bold text-foreground">
            {formatCop(MAX_PRICE_PER_SCREEN)}
          </span>
          <span className="text-sm text-muted-foreground">por pantalla, al mes</span>
          <span className="text-xs text-muted-foreground">{IVA_LEGEND}</span>

          <ul className="mb-5 mt-4 space-y-2">
            <Feature>{MONTHLY_TERMS}</Feature>
            <Feature on={!needsDevice}>
              {needsDevice
                ? `Dispositivo aparte: ${formatCop(VISUALIA_DEVICE_PRICE_COP)}, una sola vez`
                : "Usas el televisor que ya tienes"}
            </Feature>
          </ul>

          <span className="mt-auto flex h-[52px] w-full items-center justify-center gap-2 rounded-full border border-border text-sm font-semibold text-foreground transition group-hover:bg-muted/40">
            {PRIMARY_CTA_LABEL}
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>

        {/* Anual — la recomendada */}
        <div
          {...clickProps("anual")}
          data-testid="plan-anual"
          className={`${cardBase} border-primary/70 bg-card/80 shadow-[0_0_40px_hsl(var(--accent-glow)/0.25)] hover:-translate-y-1 hover:shadow-[0_0_64px_hsl(var(--accent-glow)/0.45)]`}
        >
          <span className="absolute -top-3 left-5 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground">
            Más elegido
          </span>
          <span className="text-base font-semibold text-foreground">Anual</span>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <span className="v-numeric text-3xl font-bold text-foreground">
              {formatCop(variant.price)}
            </span>
            {annualSavings > 0 && (
              <span className="v-numeric text-sm text-muted-foreground line-through">
                {formatCop(ANNUAL_LIST_PRICE_PER_SCREEN)}
              </span>
            )}
          </div>
          <span className="text-sm text-muted-foreground">por pantalla, al año</span>
          <span className="text-xs text-muted-foreground">{IVA_LEGEND}</span>

          <ul className="mb-5 mt-4 space-y-2">
            <Feature>{ANNUAL_TERMS}</Feature>
            <Feature>{needsDevice ? variant.blurb : variant.chip}</Feature>
          </ul>

          <div className="mt-auto">
            <span className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground transition group-hover:shadow-[0_0_40px_hsl(var(--accent-glow)/0.55)]">
              {PRIMARY_CTA_LABEL}
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        Primer año {needsDevice ? "con dispositivo" : "sin dispositivo"}:{" "}
        <span className="v-numeric text-foreground">{formatCop(totals.mensual)}</span> en mensual ·{" "}
        <span className="v-numeric font-semibold text-foreground">{formatCop(totals.anual)}</span>{" "}
        en anual
      </p>

      <ExitOfferModal sectionId="planes" needsDevice={needsDevice} />
    </div>
  );
}

export default PlanPriceCards;
