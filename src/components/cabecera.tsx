"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { NAVEGACION } from "@/lib/sitio";
import { IconoCerrar, IconoMas } from "./iconos";
import { BotonSugerencia } from "./sugerencias";

/**
 * La ruta actual (para marcar el enlace activo) solo se conoce al recibir el pedido.
 * Mientras tanto se muestra la misma cabecera sin enlace activo, así el resto de la
 * página se puede prerenderizar.
 */
export function Cabecera() {
  return (
    <Suspense fallback={<VistaCabecera pathname={null} />}>
      <CabeceraConRuta />
    </Suspense>
  );
}

function CabeceraConRuta() {
  return <VistaCabecera pathname={usePathname()} />;
}

function VistaCabecera({ pathname }: { pathname: string | null }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const botonMenu = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  // Cerrar el menú al navegar
  const [rutaAnterior, setRutaAnterior] = useState(pathname);
  if (pathname !== rutaAnterior) {
    setRutaAnterior(pathname);
    setMenuAbierto(false);
  }

  useEffect(() => {
    if (!menuAbierto) return;
    document.body.style.overflow = "hidden";
    menu.current?.querySelector<HTMLElement>("a, button")?.focus();
    const alPresionar = (e: KeyboardEvent) => e.key === "Escape" && setMenuAbierto(false);
    document.addEventListener("keydown", alPresionar);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", alPresionar);
    };
  }, [menuAbierto]);

  const cerrar = () => {
    setMenuAbierto(false);
    botonMenu.current?.focus();
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b-3 border-tinta bg-white print:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-5">
          <button
            ref={botonMenu}
            type="button"
            aria-label="Abrir menú"
            aria-expanded={menuAbierto}
            aria-controls="menu-lateral"
            onClick={() => setMenuAbierto(true)}
            className="grid size-12 cursor-pointer content-center gap-1.5 rounded-lg p-2.5 hover:bg-papel lg:hidden"
          >
            <span className="block h-[5px] rounded bg-tinta" />
            <span className="block h-[5px] rounded bg-tinta" />
            <span className="block h-[5px] rounded bg-tinta" />
          </button>

          <Link
            href="/"
            className="group flex items-center gap-3 font-titulo text-[clamp(1.05rem,4.8vw,1.9rem)] font-bold whitespace-nowrap uppercase"
          >
            <Image
              src="/img/logo.svg"
              alt=""
              width={56}
              height={56}
              priority
              className="size-[clamp(42px,6vw,56px)] transition-transform duration-300 group-hover:-rotate-12"
            />
            Encontrá tu perro!
          </Link>

          <nav aria-label="Principal" className="ml-auto hidden gap-1 lg:flex">
            {NAVEGACION.filter((i) => !("soloMenu" in i)).map((item) => {
              const activo = item.href === "/" ? pathname === "/" : Boolean(pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={activo ? "page" : undefined}
                  className={`rounded-full px-3.5 py-2 font-extrabold ${activo ? "bg-tinta text-white" : "hover:bg-celeste-claro"}`}
                >
                  {item.texto}
                </Link>
              );
            })}
          </nav>

          <Link href="/agregar" className="btn btn-rosa btn-chico hidden lg:inline-flex">
            <IconoMas /> Agregar perro
          </Link>
        </div>
      </header>

      {/* Menú desplegable */}
      <div
        aria-hidden="true"
        onClick={cerrar}
        className={`fixed inset-0 z-40 bg-black/45 transition-opacity print:hidden ${menuAbierto ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <nav
        ref={menu}
        id="menu-lateral"
        aria-label="Menú"
        inert={!menuAbierto}
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(320px,86vw)] flex-col overflow-y-auto border-r-3 border-tinta bg-papel p-5 transition-transform duration-250 print:hidden ${
          menuAbierto ? "translate-x-0" : "-translate-x-[105%]"
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <Image src="/img/logo.svg" alt="" width={44} height={44} />
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={cerrar}
            className="grid size-10 cursor-pointer place-items-center rounded-full border-2 border-tinta bg-white"
          >
            <IconoCerrar />
          </button>
        </div>
        <ul className="font-titulo text-xl font-semibold">
          {NAVEGACION.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="flex items-center gap-3 rounded-xl px-2.5 py-3 hover:bg-white">
                <span aria-hidden="true">{item.emoji}</span> {item.textoMenu}
              </Link>
            </li>
          ))}
          <li>
            <BotonSugerencia className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-3 text-left hover:bg-white">
              <span aria-hidden="true">💬</span> Dejanos tu sugerencia
            </BotonSugerencia>
          </li>
        </ul>
        <Image
          src="/img/ilustraciones/acostado.png"
          alt=""
          width={520}
          height={384}
          className="mt-auto w-3/4 self-center"
        />
      </nav>

      {/* Botón flotante para publicar en pantallas chicas */}
      {pathname !== null && pathname !== "/agregar" && (
        <Link
          href="/agregar"
          aria-label="Agregar perro"
          className="fixed right-4 bottom-4 z-20 grid size-16 place-items-center rounded-full border-3 border-tinta bg-rosa shadow-duro-sm lg:hidden print:hidden"
        >
          <IconoMas className="size-8" />
        </Link>
      )}
    </>
  );
}
