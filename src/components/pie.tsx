import { SITIO } from "@/lib/sitio";
import { IconoInstagram, IconoMail } from "./iconos";
import { BotonSugerencia } from "./sugerencias";

const circulo = "grid size-12 place-items-center rounded-full border-3 border-tinta bg-white text-xl";

export function Pie() {
  return (
    <footer className="mt-8 border-t-3 border-tinta px-5 pt-6 pb-5 print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 font-titulo text-lg font-semibold sm:flex-row sm:items-center sm:justify-between">
        <a
          href={`https://www.instagram.com/${SITIO.instagram}/`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 hover:underline"
        >
          <span className={`${circulo} bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fd5949_45%,#d6249f_60%,#285aeb_90%)] text-white`}>
            <IconoInstagram className="size-6" />
          </span>
          @{SITIO.instagram}
        </a>
        <BotonSugerencia className="flex cursor-pointer items-center gap-3 hover:underline">
          <span className={circulo} aria-hidden="true">💡</span>
          Dejanos tu sugerencia
        </BotonSugerencia>
        <a href={`mailto:${SITIO.email}`} className="flex items-center gap-3 hover:underline">
          <span className={circulo}>
            <IconoMail className="size-6" />
          </span>
          {SITIO.email}
        </a>
      </div>
      <p className="mt-5 text-center text-sm opacity-85">
        Encontrá tu perro · Hecho con <span aria-label="amor">♥</span> por amantes de los animales
      </p>
    </footer>
  );
}
