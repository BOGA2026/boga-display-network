/**
 * clientScreens.ts — pantallas reales de clientes que muestra la landing.
 * Son grabaciones, no transmisiones en vivo. La primera va en el hero (es el
 * único video que se carga al entrar); el resto rota en la sección Clientes.
 * Cada una lleva su portada WebP para que no haya un cuadro negro al cargar.
 */
import combo1 from "@/assets/combo1.mp4.asset.json";
import combo2 from "@/assets/combo2.mp4.asset.json";
import combo3 from "@/assets/combo3.mp4.asset.json";
import combo4 from "@/assets/combo4.mp4.asset.json";
import combo5 from "@/assets/combo5.mp4.asset.json";
import poster1 from "@/assets/landing/combo1-poster.webp.asset.json";
import poster2 from "@/assets/landing/combo2-poster.webp.asset.json";
import poster3 from "@/assets/landing/combo3-poster.webp.asset.json";
import poster4 from "@/assets/landing/combo4-poster.webp.asset.json";
import poster5 from "@/assets/landing/combo5-poster.webp.asset.json";

export interface ClientScreen {
  client: string;
  src: string;
  poster: string;
}

export const CLIENT_SCREENS: ClientScreen[] = [
  { client: "El Carnal · Comida mexicana", src: combo1.url, poster: poster1.url },
  { client: "Mochisand", src: combo4.url, poster: poster4.url },
  { client: "El Carnal · Comida mexicana", src: combo2.url, poster: poster2.url },
  { client: "Mochisand", src: combo5.url, poster: poster5.url },
  { client: "El Carnal · Comida mexicana", src: combo3.url, poster: poster3.url },
];
