import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TV_BRANDS } from "@/config/devices";
import { PRIMARY_CTA_LABEL } from "@/config/pricing";
import { supabase } from "@/integrations/supabase/client";

type Answer = "compatible" | "necesita" | "preguntar" | null;

function visitorId(): string {
  try {
    const key = "visualia_visitor_id";
    let v = localStorage.getItem(key);
    if (!v) {
      v = crypto.randomUUID();
      localStorage.setItem(key, v);
    }
    return v;
  } catch {
    return "anon";
  }
}

/** Registro anónimo de qué marca consulta cada visitante. */
async function logBrandCheck(brandId: string, verdict: string) {
  try {
    await supabase.from("landing_brand_checks").insert({
      brand_id: brandId,
      verdict,
      visitor_id: visitorId(),
      path: typeof window !== "undefined" ? window.location.pathname : null,
    });
  } catch {
    /* la analítica nunca puede romper la página */
  }
}

/**
 * "¿Sirve mi televisor?" — sólo el verificador por marca. Los pasos y el video
 * del dispositivo viven en "Cómo funciona" y los precios en "Precios": acá no
 * se repite ninguno de los dos.
 */
export default function CompatibilitySection() {
  const [brand, setBrand] = useState<string | null>(null);
  const [answer, setAnswer] = useState<Answer>(null);

  const pickBrand = (id: string) => {
    const b = TV_BRANDS.find((t) => t.id === id);
    const verdict = b?.verdict ?? "desconocido";
    setBrand(id);
    setAnswer(
      verdict === "probable" ? "compatible" : verdict === "necesita_dispositivo" ? "necesita" : "preguntar",
    );
    void logBrandCheck(id, verdict);
  };

  const landingBrands = TV_BRANDS.filter((b) => b.id !== "no_se");

  return (
    <section
      id="compatibilidad"
      className="scroll-mt-20 px-4 py-16 md:px-6 md:py-20"
      aria-labelledby="compatibilidad-title"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 max-w-2xl">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-primary-soft">
            Compatibilidad
          </p>
          <h2
            id="compatibilidad-title"
            className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl"
          >
            ¿Sirve mi televisor?
          </h2>
          <p className="mt-3 text-muted-foreground">Depende de la marca. Elige la tuya y te decimos.</p>
        </div>

        <div className="bento-card p-5 md:p-7">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
            {landingBrands.map((b) => {
              const active = brand === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => pickBrand(b.id)}
                  aria-pressed={active}
                  className={`flex h-16 items-center justify-center rounded-xl border px-2 text-center text-sm font-semibold transition ${
                    active
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border/50 bg-card/40 text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  }`}
                >
                  {b.name}
                </button>
              );
            })}
          </div>

          {answer && (
            <div className="mt-6 animate-fade-in rounded-xl border border-border/50 bg-card/40 p-5" aria-live="polite">
              {answer === "compatible" && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" aria-hidden="true" />
                  <div>
                    <p className="font-display text-lg font-semibold text-foreground">
                      Tu televisor es compatible.
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Instalas la app con Downloader en unos minutos; te guiamos por WhatsApp.
                    </p>
                    <Button asChild className="mt-4">
                      <Link to="/registro">{PRIMARY_CTA_LABEL}</Link>
                    </Button>
                  </div>
                </div>
              )}

              {answer === "necesita" && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <Info className="h-6 w-6 shrink-0 text-primary-soft" aria-hidden="true" />
                  <div>
                    <p className="font-display text-lg font-semibold text-foreground">
                      Los televisores Samsung y LG no usan Android, así que necesitas un dispositivo adicional.
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Es un aparato pequeño que conectas al HDMI. Te lo enviamos con la aplicación
                      instalada y tu pantalla ya vinculada.{" "}
                      <a href="#precios" className="text-primary-soft underline underline-offset-4">
                        Mira cuánto cuesta
                      </a>
                      .
                    </p>
                  </div>
                </div>
              )}

              {answer === "preguntar" && (
                <div>
                  <p className="text-base text-foreground">
                    Busca Google Play Store en el menú de aplicaciones de tu televisor.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button onClick={() => setAnswer("compatible")}>Sí, la veo</Button>
                    <Button variant="outline" onClick={() => setAnswer("necesita")}>
                      No la encuentro
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
