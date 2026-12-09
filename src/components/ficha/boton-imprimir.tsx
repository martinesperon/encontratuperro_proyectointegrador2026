"use client";

export function BotonImprimir() {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-rosa">
      🖨️ Imprimir cartel
    </button>
  );
}
