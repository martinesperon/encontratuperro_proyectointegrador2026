import { conectarParaScript } from "./scripts";

const { migrar, cerrar } = await conectarParaScript();
await migrar();
await cerrar();
console.log("✔ Migraciones aplicadas.");
