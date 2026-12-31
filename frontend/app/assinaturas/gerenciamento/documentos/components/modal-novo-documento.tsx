"use client";

import Select from "react-select";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogTitle,
  DialogDescription,
} from "../../../../../components/ui/dialog";
import { Button } from "../../../../../components/ui/button";
import { Input } from "../../../../../components/ui/input";
import { Textarea } from "../../../../../components/ui/textarea";

import { Documento } from "@/types/documento";

import { toast } from "sonner";

import { useDocumentoMetadata } from "@/hooks/use-documento-metadata";
import { useDocumentoForm } from "@/hooks/use-documento-form";
import { useDocumentoSubmit } from "@/hooks/use-documento-submit";

import { buildDocumentoFormData } from "@/lib/build-documento-form-data";

type Props = {
  open: boolean;
  onClose: (open: boolean) => void;
  onSuccess: () => void;
  onError: (error: string) => void;
  documento?: Documento | null;
  isEdit?: boolean;

  individual?: boolean;
  matricula?: string;
};

export default function ModalNovoDocumento({
  open,
  onClose,
  onSuccess,
  onError,
  documento,
  isEdit,
  individual = false,
  matricula,
}: Props) {
  const {
    grupos,
    representantes,
    loadingGrupos,
  } = useDocumentoMetadata(open);

  const {
    titulo,
    setTitulo,

    descricao,
    setDescricao,

    grupoId,
    setGrupoId,

    arquivo,
    setArquivo,

    assinaturaRepLegal,
    setAssinaturaRepLegal,

    matriculaRepLegal,
    setMatriculaRepLegal,

    assinaturaFuncionario,
    setAssinaturaFuncionario,

    reset,
  } = useDocumentoForm(documento);

  const {
    loading,
    submit,
  } = useDocumentoSubmit({
    documento,
    isEdit,
    individual,
    matricula,
    onSuccess,
    onError,
    onClose,
    reset,
  });

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    if (
      !titulo ||
      !grupoId ||
      (!arquivo && !isEdit)
    ) {
      toast.info(
        "Preencha todos os campos obrigatórios"
      );

      return;
    }

    if (
      arquivo &&
      arquivo.size > 10 * 1024 * 1024
    ) {
      toast.info(
        "Arquivo muito grande (máx 10MB)"
      );

      return;
    }

    const formData =
      buildDocumentoFormData({
        titulo,
        descricao,
        grupoId,
        assinaturaRepLegal,
        matriculaRepLegal,
        assinaturaFuncionario,
        arquivo,
      });

    await submit(formData);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onClose}
    >
      <DialogOverlay className="fixed inset-0 bg-black/50" />

      <DialogContent className="md:max-w-xl bg-white p-6 rounded-2xl shadow-xl">
        <DialogTitle className="text-lg font-semibold mb-1">
          {isEdit
            ? "Editar Documento"
            : "Novo Documento"}
        </DialogTitle>

        <DialogDescription className="text-sm text-gray-500 mb-4">
          Preencha os dados para cadastrar um novo documento.
        </DialogDescription>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">
              Título *
            </label>

            <Input
              placeholder="Título do documento *"
              value={titulo}
              onChange={(e) =>
                setTitulo(
                  e.target.value
                )
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">
              Descrição
            </label>

            <Textarea
              placeholder="Descrição (opcional)"
              value={descricao}
              onChange={(e) =>
                setDescricao(
                  e.target.value
                )
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">
              Grupo *
            </label>

            <select
              value={grupoId ?? ""}
              onChange={(e) =>
                setGrupoId(
                  Number(
                    e.target.value
                  )
                )
              }
              className="border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="">
                {loadingGrupos
                  ? "Carregando..."
                  : "Selecione um grupo"}
              </option>

              {grupos.map(
                (grupo) => (
                  <option
                    key={grupo.id}
                    value={grupo.id}
                  >
                    {grupo.nome}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">
              Assinatura do representante legal?
            </label>

            <select
              value={
                assinaturaRepLegal
                  ? "1"
                  : "0"
              }
              onChange={(e) =>
                setAssinaturaRepLegal(
                  e.target.value ===
                  "1"
                )
              }
              className="border rounded px-3 py-2 text-sm"
            >
              <option value="0">
                Não
              </option>

              <option value="1">
                Sim
              </option>
            </select>
          </div>

          {assinaturaRepLegal && (
            <Select
              options={representantes.map(
                (rep) => ({
                  value:
                    rep.matricula,
                  label: `${rep.nome} (${rep.matricula})`,
                })
              )}
              placeholder="Pesquisar representante..."
              onChange={(
                option
              ) =>
                setMatriculaRepLegal(
                  option?.value || ""
                )
              }
            />
          )}

          {individual && (
            <div className="flex flex-col gap-1">
              <label className="text-sm text-gray-600">
                Necessita da assinatura do funcionário?
              </label>

              <select
                value={
                  assinaturaFuncionario
                }
                onChange={(e) =>
                  setAssinaturaFuncionario(
                    e.target.value
                  )
                }
                className="border rounded px-3 py-2 text-sm"
              >
                <option value="1">
                  Sim
                </option>

                <option value="0">
                  Não
                </option>
              </select>
            </div>
          )}

          {arquivo && (
            <span className="text-xs text-gray-500">
              {arquivo.name}
            </span>
          )}

          <Input
            type="file"
            accept=".pdf,.docx"
            onChange={(e) =>
              setArquivo(
                e.target.files?.[0] ??
                null
              )
            }
          />

          {isEdit && arquivo && (
            <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 text-sm rounded-lg p-3">
              ⚠️ Ao enviar um novo
              arquivo:
              <ul className="list-disc ml-5 mt-1">
                <li>
                  O documento atual
                  será{" "}
                  <strong>
                    inativado
                  </strong>
                </li>

                <li>
                  As assinaturas
                  existentes serão{" "}
                  <strong>
                    mantidas
                  </strong>
                </li>

                <li>
                  Uma{" "}
                  <strong>
                    nova versão
                  </strong>{" "}
                  será criada
                </li>
              </ul>
            </div>
          )}

          <div className="flex justify-end gap-2 mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                onClose(false)
              }
              disabled={loading}
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Salvando..."
                : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
