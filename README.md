# Encontrá tu perro 🐶

Sitio para publicar perros encontrados en la calle y ayudarlos a volver con su familia.
Quien encuentra un perro lo publica con foto, lugar y fecha; quien perdió el suyo lo busca
por barrio, en el mapa o con filtros, y se comunica por teléfono o WhatsApp.

## Funcionalidades

- **Listado de perros encontrados** con búsqueda sin acentos (“nunez” encuentra “Núñez”),
  filtros (tamaño, collar, estado, orden) y paginación. Los filtros viven en la URL, así que se pueden compartir.
- **Publicar un perro** en 7 pasos: mapa para marcar el punto exacto (con “usar mi ubicación”,
  búsqueda de dirección y detección automática del barrio), fecha con atajos, foto con vista previa
  (se achica en el navegador antes de subirla) y validación en vivo con los mismos mensajes que el servidor.
- **Ficha del perro**: datos, mini mapa, Google Maps, llamar, WhatsApp con mensaje armado,
  compartir (menú nativo del celular o copiar link), **cartel A4 para imprimir** y perros encontrados en la misma zona.
- **Código de gestión**: al publicar se entrega un código de 6 caracteres para marcar al perro como
  *reunido con su familia* o borrar la publicación (queda guardado en el navegador de quien publicó).
- **Mapa de perros** con la foto de cada uno como marcador, búsqueda de zona por texto o **por voz**,
  “cerca mío” y lista de los perros visibles en el mapa.
- Consejos útiles, Sobre nosotros, sugerencias (con protección anti-spam) y páginas 404 / error propias.
- Diseño responsive (menú lateral y botón flotante “+” en celular), accesible (navegación con teclado,
  etiquetas ARIA, foco visible, salto al contenido) y con metadatos para compartir en redes.

## Tecnologías

| Capa | Herramienta |
| --- | --- |
| Lenguaje | **TypeScript** (modo estricto) |
| Framework | **Next.js 16** (App Router, React Server Components, Server Actions, Cache Components / Partial Prerendering) |
| Interfaz | **React 19** + **Tailwind CSS 4** |
| Base de datos | **PostgreSQL** con **Drizzle ORM** y migraciones versionadas |
| Validación | **Zod 4** (el mismo esquema valida en el navegador y en el servidor) |
| Imágenes | **sharp** (WebP, máx. 1600 px, sin metadatos EXIF/GPS) |
| Mapas | **Leaflet** + React Leaflet + OpenStreetMap / Nominatim |
| Tests | **Vitest** (unitarios + integración contra PostgreSQL real en memoria) |

En desarrollo no hace falta instalar PostgreSQL: se usa **PGlite** (PostgreSQL compilado a WebAssembly)
guardado en `.data/pglite`. En producción alcanza con definir `DATABASE_URL` para usar cualquier
PostgreSQL (Neon, Supabase, Railway, uno propio…).

## Cómo correrlo

Requisitos: **Node.js 20.9 o superior**.

```bash
npm install
cp .env.example .env.local   # opcional en desarrollo
npm run dev
```

Abrir <http://localhost:3000>. La primera vez se crea la base, se aplican las migraciones y se cargan
12 perros de ejemplo automáticamente (3 de la maqueta y 9 con fotos libres de Wikimedia Commons,
con créditos en *Sobre nosotros*). Sus teléfonos (`11 0000-00xx`) son ficticios.

Si la base ya existía, `npm run db:seed` agrega los ejemplos que falten (con el servidor detenido,
porque la base local de desarrollo admite un solo proceso a la vez).

### Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Build y servidor de producción |
| `npm test` | Tests |
| `npm run lint` / `npm run typecheck` | ESLint y chequeo de tipos |
| `npm run db:generate` | Genera una migración nueva a partir de `src/db/schema.ts` |
| `npm run db:migrate` | Aplica las migraciones (útil en producción con `DATABASE_URL`) |
| `npm run db:seed` | Agrega los perros de ejemplo que falten |

### Variables de entorno

| Variable | Para qué |
| --- | --- |
| `DATABASE_URL` | PostgreSQL de producción (por ejemplo Neon). Si no está, se usa PGlite local. |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob para guardar las fotos. Si no está, se guardan en disco. |
| `CODIGO_SECRETO` | Clave para guardar los códigos de gestión como HMAC. Si no está, se deriva de la contraseña de `DATABASE_URL` (si se agrega después, los códigos ya entregados dejan de valer). |
| `DIRECTORIO_FOTOS` | Carpeta donde se guardan las fotos (por defecto `.data/fotos`). |
| `NEXT_PUBLIC_URL_SITIO` | URL pública, para links compartidos y metadatos (en Vercel se detecta sola). |

## Publicarlo en Vercel

1. Entrar a <https://vercel.com/new> con la cuenta de GitHub e **importar este repositorio**
   (Vercel detecta Next.js solo). Apretar **Deploy**.
2. Listo: el sitio queda online en modo demostración. Usa PostgreSQL embebido en el disco
   temporal del servidor y carga los 12 perros de ejemplo. Todo funciona, pero lo que se
   publique se pierde cuando Vercel recicla el servidor.
3. Para que los datos sean **persistentes**, en el proyecto de Vercel ir a **Storage** y:
   - crear una base **Neon** (Postgres) y conectarla al proyecto → agrega `DATABASE_URL`;
   - crear un **Blob** store *privado* y conectarlo → agrega `BLOB_READ_WRITE_TOKEN`.

   La clave de los códigos de gestión se deriva sola de la contraseña de la base
   (opcionalmente se puede fijar con `CODIGO_SECRETO` antes de publicar perros).

   Después, **Redeploy**: antes del build se aplican las migraciones y se cargan los ejemplos
   (`npm run db:preparar`, configurado en `vercel.json`).

Cada `git push` a `main` vuelve a publicar el sitio automáticamente.

## Estructura

```
src/
├── app/                    Rutas (App Router)
│   ├── page.tsx            Inicio: listado, filtros y contadores
│   ├── agregar/            Formulario para publicar
│   ├── perro/[id]/         Ficha del perro y cartel para imprimir
│   ├── mapa/               Mapa de perros
│   ├── consejos/ nosotros/ Páginas informativas
│   ├── fotos/[archivo]/    Sirve las fotos subidas (caché inmutable)
│   └── acciones.ts         Server Actions: publicar, reunido, eliminar, sugerencias
├── components/             Componentes de interfaz (formulario, ficha, mapas, cabecera…)
├── db/                     Esquema Drizzle, conexión, migraciones y datos de ejemplo
└── lib/                    Lógica sin interfaz: consultas, validación, fotos, códigos, fechas…
drizzle/                    Migraciones SQL generadas
tests/                      Tests de Vitest
```

## Decisiones de diseño

- **Server Components por defecto**: las páginas se renderizan en el servidor y solo se envía
  JavaScript para lo interactivo (formulario, mapas, diálogos).
- **Caché con etiquetas**: las consultas usan `"use cache"` y se invalidan con `updateTag()` cuando
  alguien publica, marca un perro como reunido o lo elimina. Las partes estáticas de cada página se
  prerenderizan y los datos llegan por streaming (Partial Prerendering).
- **Seguridad**: los códigos de gestión se guardan como HMAC-SHA256 y se comparan en tiempo constante;
  límite de intentos por IP; nunca se envía el hash al navegador; cabeceras de seguridad
  (`X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`); las fotos se reprocesan
  y pierden la ubicación GPS que suelen traer las fotos de celular.
- **Mejora progresiva**: los filtros funcionan como un formulario GET común aunque JavaScript falle.
- **Mapas compatibles con `<Activity>`**: Next.js deja ocultas las pantallas visitadas para volver al
  instante. El `MapContainer` de react-leaflet no lo soporta (falla en la segunda visita), así que
  `src/components/mapas/contenedor-mapa.tsx` crea y destruye el mapa de Leaflet dentro de un mismo efecto.
