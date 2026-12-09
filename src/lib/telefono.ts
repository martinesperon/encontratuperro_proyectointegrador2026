/**
 * Deja solo los dígitos del número argentino, sin el +54, el 9 de celulares
 * internacionales ni el 0 de larga distancia: "+54 9 11 4593-9431" → "1145939431".
 */
export function limpiarTelefono(texto: string): string {
  let digitos = texto.replace(/\D/g, "");
  if (digitos.startsWith("54") && digitos.length > 11) digitos = digitos.slice(2);
  if (digitos.startsWith("9") && digitos.length === 11) digitos = digitos.slice(1);
  if (digitos.startsWith("0")) digitos = digitos.slice(1);
  return digitos;
}

export function telefonoLegible(digitos: string): string {
  if (digitos.length === 10 && digitos.startsWith("11")) {
    return `+54 11 ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `+54 ${digitos}`;
}

export const urlLlamada = (digitos: string) => `tel:+54${digitos}`;

export function urlWhatsapp(digitos: string, mensaje?: string): string {
  const url = `https://wa.me/549${digitos}`;
  return mensaje ? `${url}?text=${encodeURIComponent(mensaje)}` : url;
}
