import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { Avisos } from "@/components/avisos";
import { Cabecera } from "@/components/cabecera";
import { Pie } from "@/components/pie";
import { DialogoSugerencias } from "@/components/sugerencias";
import { SITIO } from "@/lib/sitio";
import "./globals.css";

const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["500", "600", "700"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["500", "600", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITIO.url),
  title: { default: `${SITIO.nombre} · Perros encontrados`, template: `%s · ${SITIO.nombre}` },
  description: SITIO.descripcion,
  openGraph: { siteName: SITIO.nombre, locale: "es_AR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#16b9f5" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: algunas extensiones del navegador agregan atributos al <html>.
    <html lang="es-AR" suppressHydrationWarning className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#contenido"
          className="absolute -top-20 left-4 z-[60] rounded-xl border-3 border-tinta bg-amarillo px-4 py-2 focus:top-4"
        >
          Saltar al contenido
        </a>
        <Cabecera />
        <main id="contenido" className="w-full flex-1">
          {children}
        </main>
        <Pie />
        <Avisos />
        <DialogoSugerencias />
      </body>
    </html>
  );
}
