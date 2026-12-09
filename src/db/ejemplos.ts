import { cargarEjemplosFaltantes } from "./ejemplos-datos";
import { conectarParaScript } from "./scripts";

const { db, migrar, cerrar } = await conectarParaScript();
await migrar();
const cantidad = await cargarEjemplosFaltantes(db);
await cerrar();
console.log(cantidad ? `✔ Se cargaron ${cantidad} perros de ejemplo.` : "La base ya tenía todos los perros de ejemplo.");
