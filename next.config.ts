import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // PGlite (PostgreSQL en WebAssembly) carga sus propios archivos .wasm.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Archivos que el servidor lee en tiempo de ejecución: las migraciones y las fotos
  // de los perros de ejemplo (se cargan solos en una base vacía).
  outputFileTracingIncludes: {
    "/**": ["./drizzle/**/*", "./public/img/ejemplos/*"],
  },
  experimental: {
    serverActions: {
      // Las fotos se achican en el navegador antes de subirse, pero dejamos margen.
      bodySizeLimit: "8mb",
    },
  },
  images: {
    localPatterns: [{ pathname: "/fotos/**" }, { pathname: "/img/**" }],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "geolocation=(self), microphone=(self), camera=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
