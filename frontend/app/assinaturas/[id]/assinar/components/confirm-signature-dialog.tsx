"use client";

import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2 } from "lucide-react";
import { AssinaturaTermo } from "@/types/assinatura-termo";

interface ConfirmSignatureDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: (password: string) => Promise<void>;
  termo: AssinaturaTermo | null;
  loadingTermo: boolean;
}

export default function ConfirmSignatureDialog({
  open,
  onCancel,
  onConfirm,
  termo,
  loadingTermo,
}: ConfirmSignatureDialogProps) {
  const [accepted, setAccepted] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  function clearForm() {
    setAccepted(false);
    setPassword("");
  }

  function handleClose() {
    clearForm();
    onCancel();
  }

  async function handleConfirm() {
    if (!accepted || !password.trim() || loading) return;

    try {
      setLoading(true);

      await onConfirm(password);

      clearForm();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(value) => !value && handleClose()}>
      <DialogContent className="w-[95vw] sm:max-w-2xl lg:max-w-3xl h-[90dvh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="border-b px-6 py-4 shrink-0">
          <DialogTitle>{termo?.titulo ?? "Carregando termo..."}</DialogTitle>

          <DialogDescription>
            Leia atentamente as informações abaixo antes de prosseguir.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 overflow-y-auto">
          <div className="px-6 py-4 space-y-4">
            {loadingTermo ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <article
                className="prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{
                  __html: termo?.conteudo ?? "",
                }}
              />
            )}
          </div>
        </ScrollArea>
        <div className="border-t bg-background p-6 space-y-4 shrink-0">
          <div className="flex items-start gap-3">
            <Checkbox
              id="accept"
              checked={accepted}
              disabled={loadingTermo}
              onCheckedChange={(value) => setAccepted(value === true)}
            />
            <label
              htmlFor="accept"
              className="text-sm leading-5 cursor-pointer"
            >
              Declaro que li e concordo integralmente com o Termo de
              Responsabilidade e Aceite de Assinatura Eletrônica.
            </label>
          </div>
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium">
              Confirme sua senha
            </label>

            <Input
              id="password"
              type="password"
              disabled={loadingTermo}
              placeholder="Digite sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <p className="text-xs text-muted-foreground">
              Por segurança, sua senha será solicitada novamente para confirmar
              a assinatura eletrônica deste documento.
            </p>
          </div>

          <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
            <Button variant="outline" onClick={handleClose}>
              Cancelar
            </Button>

            <Button
              disabled={
                loadingTermo || !accepted || !password.trim() || loading
              }
              onClick={handleConfirm}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? "Assinando..." : "Assinar Documento"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
