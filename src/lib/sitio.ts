export const SITIO = {
  nombre: "Encontrá tu perro",
  descripcion: "Publicá los perros que encontraste perdidos y ayudalos a volver con su familia.",
  url: process.env.NEXT_PUBLIC_URL_SITIO ?? "http://localhost:3000",
  instagram: "encontratuperro",
  facebook: "encontratuperro",
  email: "encontratuperro@gmail.com",
} as const;

export const NAVEGACION = [
  { href: "/", texto: "Perros encontrados", textoMenu: "Inicio", emoji: "🏠" },
  { href: "/agregar", texto: "Agregar perro", textoMenu: "Agregar perro", emoji: "➕", soloMenu: true },
  { href: "/mapa", texto: "Mapa", textoMenu: "Mapa de perros", emoji: "🗺️" },
  { href: "/consejos", texto: "Consejos", textoMenu: "Consejos útiles", emoji: "💡" },
  { href: "/nosotros", texto: "Nosotros", textoMenu: "Sobre nosotros", emoji: "🐾" },
] as const;
