import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;

function Icono({ children, className = "size-5", ...props }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconoMas = (p: Props) => (
  <Icono strokeWidth={3.2} {...p}>
    <path d="M12 4v16M4 12h16" />
  </Icono>
);
export const IconoBuscar = (p: Props) => (
  <Icono {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icono>
);
export const IconoMicrofono = (p: Props) => (
  <Icono {...p}>
    <rect x="9" y="3" width="6" height="12" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </Icono>
);
export const IconoTelefono = (p: Props) => (
  <Icono {...p}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </Icono>
);
export const IconoWhatsapp = (p: Props) => (
  <Icono {...p}>
    <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7Z" />
  </Icono>
);
export const IconoEnlace = (p: Props) => (
  <Icono {...p}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </Icono>
);
export const IconoFoto = (p: Props) => (
  <Icono {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <circle cx="9" cy="10" r="2" />
    <path d="m21 16-5-5-9 8" />
  </Icono>
);
export const IconoMail = (p: Props) => (
  <Icono {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </Icono>
);
export const IconoInstagram = (p: Props) => (
  <Icono {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </Icono>
);
export const IconoFacebook = (p: Props) => (
  <Icono {...p}>
    <path
      fill="currentColor"
      stroke="none"
      d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5c0-.3.2-.5.5-.5"
    />
  </Icono>
);
export const IconoCerrar = (p: Props) => (
  <Icono {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icono>
);
