"use client";

import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DeleteSignatureDialogProps {
  open: boolean;
  loading?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (motivo: string, observacao: string) => Promise<void>;
}

const motivos = [
  "Documento substituído",
  "Documento revogado",
  "Assinatura realizada por engano",
  "Solicitação do colaborador",
  "Erro no documento",
  "Assinatura duplicada",
  "Outro",
];

export function DeleteSignatureDialog({
  open,
  loading = false,
  onOpenChange,
  onConfirm,
}: DeleteSignatureDialogProps) {
  const [motivo, setMotivo] = useState("");
  const [observacao, setObservacao] = useState("");

  useEffect(() => {
    if (!open) {
      setMotivo("");
      setObservacao("");
    }
  }, [open]);

  async function handleConfirm() {
    await onConfirm(motivo, observacao);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Inativar assinatura</DialogTitle>

          <DialogDescription>
            Informe o motivo da inativação. A ação ficará registrada no
            histórico da assinatura.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Select value={motivo} onValueChange={setMotivo}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione um motivo" />
            </SelectTrigger>

            <SelectContent>
              {motivos.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Textarea
            rows={4}
            placeholder="Comentário (opcional)"
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancelar
          </Button>

          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={loading || !motivo}
          >
            Inativar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
