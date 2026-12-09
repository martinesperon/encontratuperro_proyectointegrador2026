import Image from "next/image";
import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-5">
      <div className="panel text-center">
        <Image src="/img/ilustraciones/cucha.png" alt="" width={200} height={158} className="mx-auto mb-4" />
        <h1 className="mb-2 text-[clamp(1.8rem,4vw,2.5rem)]">Uy, esta página se perdió</h1>
        <p className="mb-6">Puede que la publicación haya sido eliminada o que el enlace esté mal escrito.</p>
        <Link href="/" className="btn btn-rosa">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
