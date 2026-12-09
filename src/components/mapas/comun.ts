import L from "leaflet";

export const BUENOS_AIRES: [number, number] = [-34.6118, -58.4173];

export const CAPA_OSM = {
  url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};

export const iconoPin = L.divIcon({
  className: "marcador-pin",
  html: "📍",
  iconSize: [34, 34],
  iconAnchor: [17, 32],
});

export function iconoFoto(urlFoto: string, reunido: boolean) {
  const div = document.createElement("div");
  div.className = "marcador-perro__foto";
  div.style.backgroundImage = `url("${encodeURI(urlFoto)}")`;
  return L.divIcon({
    className: `marcador-perro${reunido ? " marcador-perro--reunido" : ""}`,
    html: div,
    iconSize: [58, 70],
    iconAnchor: [29, 70],
    popupAnchor: [0, -66],
  });
}
