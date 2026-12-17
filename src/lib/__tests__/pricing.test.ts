import { describe, expect, it } from "vitest";
import {
  annualVariant,
  annualVariantFor,
  costoPrimerAno,
  MAX_PRICE_PER_SCREEN,
  MONTHLY_TERMS,
  ANNUAL_TERMS,
} from "@/config/pricing";
import { checkoutHref } from "@/lib/checkout";

describe("Reglas de precios de la landing", () => {
  it("anual con dispositivo cuesta 600.000 y no ofrece meses gratis", () => {
    const v = annualVariant(true);
    expect(v.price).toBe(600000);
    expect(v.chip).toBe("Dispositivo incluido");
    expect(v.blurb).toBe("Pagas 12 meses y el dispositivo va incluido.");
    expect(annualVariantFor(MAX_PRICE_PER_SCREEN, true).price).toBe(600000);
  });

  it("anual sin dispositivo cuesta 450.000 y regala 3 meses", () => {
    const v = annualVariant(false);
    expect(v.price).toBe(450000);
    expect(v.chip).toBe("3 meses gratis");
    expect(v.needsDevice).toBe(false);
    expect(annualVariantFor(MAX_PRICE_PER_SCREEN, false).price).toBe(450000);
  });

  it("no cambia la lógica de costo del primer año", () => {
    expect(costoPrimerAno(1, "mensual", false).total).toBe(600000);
    expect(costoPrimerAno(1, "anual", true).total).toBe(600000);
    expect(costoPrimerAno(1, "anual", false).total).toBe(450000);
  });

  it("el selector sin dispositivo se respeta en el checkout, sin parámetros duplicados", () => {
    const url = new URL(checkoutHref({ plan: "anual", monthly: 50000, needsDevice: false }), "http://localhost");
    expect(url.searchParams.getAll("dispositivo")).toEqual(["no"]);
    expect(url.searchParams.get("plan")).toBe("anual");
  });

  it("las condiciones del anual no prometen cancelación del mensual", () => {
    expect(MONTHLY_TERMS).toBe("Sin permanencia. Cancela cuando quieras");
    expect(ANNUAL_TERMS).toBe("Pago anual por adelantado");
  });
});
