/** Geocodificación con Nominatim (OpenStreetMap), limitada a Argentina. */
export async function buscarLugar(texto: string) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({ format: "jsonv2", limit: "1", countrycodes: "ar", "accept-language": "es", q: texto }).toString();
  const [lugar] = (await (await fetch(url)).json()) as { lat: string; lon: string; boundingbox: string[]; display_name: string }[];
  return lugar ?? null;
}

export async function barrioDe(lat: number, lng: number) {
  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.search = new URLSearchParams({ format: "jsonv2", "accept-language": "es", lat: String(lat), lon: String(lng) }).toString();
  const { address: d = {} } = (await (await fetch(url)).json()) as { address?: Record<string, string> };
  const barrio = d.suburb || d.neighbourhood || d.city_district || d.town || d.city || d.village;
  if (!barrio) return null;
  const esCaba = (d.state ?? "").includes("Ciudad Autónoma") || d.city === "Buenos Aires";
  return {
    zona: `${esCaba ? "CABA" : "Bs As"}, ${barrio}`,
    calle: d.road ? `${d.road}${d.house_number ? ` ${d.house_number}` : ""}` : "",
  };
}
