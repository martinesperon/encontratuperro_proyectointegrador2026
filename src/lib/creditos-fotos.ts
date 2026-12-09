/** Fotos de los perros de ejemplo tomadas de Wikimedia Commons (licencias libres). */
export const CREDITOS_FOTOS = [
  { archivo: "caballito.jpg", titulo: "20160327 pies nierasowy 3691.jpg", autor: "Jakub Hałun", licencia: "CC BY-SA 4.0" },
  { archivo: "ramos-mejia.jpg", titulo: "A small mongrel.jpg", autor: "Janesalway", licencia: "CC BY-SA 4.0" },
  { archivo: "almagro.jpg", titulo: "Canis lupus familiaris Perro Mestizo.JPG", autor: "Petruss", licencia: "CC BY-SA 3.0" },
  { archivo: "tigre.jpg", titulo: "Chico (perro mestizo).jpg", autor: "Luis Alvaz", licencia: "CC BY-SA 4.0" },
  { archivo: "belgrano.jpg", titulo: "Ligeti (perro mestizo) 01.jpg", autor: "Luis Alvaz", licencia: "CC BY-SA 4.0" },
  { archivo: "quilmes.jpg", titulo: "Mongrel dog.jpg", autor: "Borteddd", licencia: "CC BY-SA 4.0" },
  { archivo: "la-plata.jpg", titulo: "Perro Mestizo, de raza mixta.jpg", autor: "Riu Gonza A", licencia: "CC BY-SA 4.0" },
  { archivo: "mansilla.jpg", titulo: "Perro callejero en Gral. Mansilla, Buenos Aires.jpg", autor: "Just a Man", licencia: "CC BY 4.0" },
  { archivo: "flores.jpg", titulo: "Perro mestizo cachorro.jpg", autor: "StoneKaar", licencia: "CC BY 4.0" },
].map((c) => ({
  ...c,
  url: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.titulo.replaceAll(" ", "_"))}`,
}));
