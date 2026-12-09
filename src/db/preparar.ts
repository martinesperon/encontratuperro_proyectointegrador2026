/**
 * Se ejecuta antes del build en Vercel (ver vercel.json): con una base PostgreSQL
 * configurada, aplica las migraciones y carga los perros de ejemplo si está vacía.
 * Sin `DATABASE_URL` no hace nada (en desarrollo eso lo hace la app al iniciar).
 */
import { cargarEjemplosSiHaceFalta } from "./ejemplos-datos";
import { conectarParaScript } from "./scripts";

if (!process.env.DATABASE_URL) {
  console.log("Sin DATABASE_URL: no hay base remota para preparar.");
} else {
  const { db, migrar, cerrar } = await conectarParaScript();
  await migrar();
  const cantidad = await cargarEjemplosSiHaceFalta(db);
  await cerrar();
  console.log(`✔ Base lista${cantidad ? `: se cargaron ${cantidad} perros de ejemplo` : ""}.`);
}
