import Link from "next/link";
import SignButton from "./sign-button";
import { getDocumentoPreviewUrl } from "@/services/client/documentos";
import { Eye, PenLine } from "lucide-react";

interface Props {
  documento: any;
  historico: boolean;
  hasRubrica: boolean;
  user: any;
}

export default function DocumentoActions({
  documento,
  historico,
  hasRubrica,
  user,
}: Props) {
  function canSign() {
    return (
      (documento.preencher && documento.preenchido) || !documento.preencher
    );
  }

  return (
    <div className="border-t pt-2 space-y-2">
      <Link
        href={getDocumentoPreviewUrl(documento.id, user.matricula, historico)}
        className="
            flex items-center gap-2 w-full p-3 rounded-lg
            bg-blue-600 text-white
            border-l-3 border-blue-800
            hover:bg-blue-700
            transition
            "
      >
        <Eye size={18} />

        <span>Visualizar</span>
      </Link>

      {!historico && documento.preencher && (
        <Link
          href={`/assinaturas/${documento.id}/responder`}
          className="
        flex items-center gap-2 w-full p-3 rounded-lg
        bg-amber-500 text-white
        border-l-3 border-amber-700
        hover:bg-amber-600
        transition
    "
        >
          <PenLine size={18} />

          <span>Responder</span>
        </Link>
      )}

      {!historico && canSign() && (
        <SignButton id={documento.id} enabled={hasRubrica} />
      )}
    </div>
  );
}
