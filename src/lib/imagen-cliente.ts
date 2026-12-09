/**
 * Achica la foto en el navegador antes de subirla (las fotos de celular pesan
 * varios MB). Si algo falla, devuelve el archivo original y el servidor la procesa igual.
 */
export async function achicarFoto(archivo: File, ladoMaximo = 1600): Promise<File> {
  if (!archivo.type.startsWith("image/") || archivo.type === "image/gif") return archivo;
  try {
    const imagen = await createImageBitmap(archivo, { imageOrientation: "from-image" });
    const escala = Math.min(1, ladoMaximo / Math.max(imagen.width, imagen.height));
    const lienzo = new OffscreenCanvas(Math.round(imagen.width * escala), Math.round(imagen.height * escala));
    lienzo.getContext("2d")?.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    imagen.close();
    const blob = await lienzo.convertToBlob({ type: "image/jpeg", quality: 0.88 });
    return blob.size < archivo.size ? new File([blob], "foto.jpg", { type: "image/jpeg" }) : archivo;
  } catch {
    return archivo;
  }
}
