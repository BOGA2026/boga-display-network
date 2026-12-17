import { beforeEach, describe, expect, it, vi } from "vitest";
const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke } } }));
import { validateExitOffer } from "@/lib/exitOffer";

const payload = {
  code: "ANUAL20",
  percent: 20,
  status: "accepted",
  active: false,
  expires_at: new Date(Date.now() + 300000).toISOString(),
  server_now: new Date().toISOString(),
};

describe("ANUAL20 usa la autorización del servidor", () => {
  beforeEach(() => invoke.mockReset());

  it("no pierde el descuento cuando el visitante lo acepta y sigue canjeable", async () => {
    invoke.mockResolvedValue({ data: { offer: { ...payload, redeemable: true } }, error: null });
    expect(await validateExitOffer("anual20")).toBe(20);
    expect(invoke).toHaveBeenCalledWith("exit-offer", expect.objectContaining({ body: expect.objectContaining({ action: "get" }) }));
  });

  it("rechaza un cupón ya canjeado o vencido", async () => {
    invoke.mockResolvedValue({ data: { offer: { ...payload, redeemable: false } }, error: null });
    expect(await validateExitOffer("ANUAL20")).toBe(0);
  });

  it("no autoriza por el texto del cupón si falta la respuesta del servidor", async () => {
    invoke.mockResolvedValue({ data: { offer: payload }, error: null });
    expect(await validateExitOffer("ANUAL20")).toBe(0);
  });

  it("rechaza otros códigos aunque la oferta esté canjeable", async () => {
    invoke.mockResolvedValue({ data: { offer: { ...payload, redeemable: true } }, error: null });
    expect(await validateExitOffer("OTRO" )).toBe(0);
  });

  it("un error de servidor nunca concede un descuento", async () => {
    invoke.mockResolvedValue({ data: null, error: new Error("offline") });
    expect(await validateExitOffer("ANUAL20")).toBe(0);
  });
});
