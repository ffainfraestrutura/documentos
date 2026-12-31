import { Documento } from "@/types/documento";
import DocumentoActions from "./documento-actions";

interface Props {
  documento: Documento;
  historico: boolean;
  hasRubrica: boolean;
  user: any;
}

function StatusBadge({ status }: { status: string }) {
  const isAtivo = status.toLowerCase() === "ativo";

  return (
    <span
      className={`
                inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full
                text-xs font-medium border
                ${
                  isAtivo
                    ? "bg-green-50 text-green-700 border-green-200"
                    : "bg-red-50 text-red-700 border-red-200"
                }
            `}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isAtivo ? "bg-green-500" : "bg-red-500"
        }`}
      />
      {status}
    </span>
  );
}

export default function DocumentoCard({
  documento,
  historico,
  hasRubrica,
  user,
}: Props) {
  return (
    <div
      className="
        rounded-xl border bg-white shadow-sm p-4 space-y-3  flex flex-col justify-between
      "
    >
      <div>
        <div className="flex justify-between items-start">
          <h3 className="font-semibold">{documento.titulo}</h3>

          <StatusBadge status={documento.status} />
        </div>

        {documento.descricao && (
          <p className="text-sm text-muted-foreground">{documento.descricao}</p>
        )}

        <p className="text-sm">
          Criado em:
          {new Date(documento.created_at).toLocaleDateString("pt-BR")}
        </p>
      </div>
      <DocumentoActions
        documento={documento}
        historico={historico}
        hasRubrica={hasRubrica}
        user={user}
      />
    </div>
  );
}
