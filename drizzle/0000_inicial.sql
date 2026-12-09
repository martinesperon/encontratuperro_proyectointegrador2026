CREATE TYPE "public"."estado" AS ENUM('buscando', 'reunido');--> statement-breakpoint
CREATE TYPE "public"."sexo" AS ENUM('macho', 'hembra', 'no_se');--> statement-breakpoint
CREATE TYPE "public"."tamano" AS ENUM('chico', 'mediano', 'grande');--> statement-breakpoint
CREATE TABLE "perros" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"zona" varchar(80) NOT NULL,
	"lugar" varchar(160) DEFAULT '' NOT NULL,
	"donde_esta" varchar(200) NOT NULL,
	"descripcion" varchar(600) NOT NULL,
	"tamano" "tamano" NOT NULL,
	"sexo" "sexo" DEFAULT 'no_se' NOT NULL,
	"collar" boolean NOT NULL,
	"sociable" boolean NOT NULL,
	"fecha_encontrado" date NOT NULL,
	"lat" double precision,
	"lng" double precision,
	"foto" varchar(120) NOT NULL,
	"contacto_nombre" varchar(60) NOT NULL,
	"contacto_telefono" varchar(15) NOT NULL,
	"estado" "estado" DEFAULT 'buscando' NOT NULL,
	"codigo_hash" varchar(64) NOT NULL,
	"texto_busqueda" text NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"reunido_en" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "sugerencias" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mensaje" varchar(1000) NOT NULL,
	"nombre" varchar(60) DEFAULT '' NOT NULL,
	"email" varchar(120) DEFAULT '' NOT NULL,
	"pagina" varchar(200) DEFAULT '' NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "perros_estado_fecha_idx" ON "perros" USING btree ("estado","fecha_encontrado" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "perros_ubicacion_idx" ON "perros" USING btree ("lat","lng") WHERE "perros"."lat" is not null;