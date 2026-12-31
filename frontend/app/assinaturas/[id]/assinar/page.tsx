"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useCamera } from "./hooks/use-camera";
import { useGeolocation } from "./hooks/use-geolocation";
import { useSignDocument } from "./hooks/use-sign-document";
import ConfirmSignatureDialog from "./components/confirm-signature-dialog";

export default function AssinaturaPage() {
  const params = useParams();
  const id = params.id as string;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [success, setSuccess] = useState(false);

  const { videoRef, canvasRef, photo, capture, clearPhoto } = useCamera();

  const { getLocation } = useGeolocation();

  const { sign, loading, termo, loadingTermo } = useSignDocument({
    id,
    getLocation,
  });

  if (success) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
        <div className="text-green-600 text-5xl mb-4 animate-bounce">✔</div>

        <h1 className="text-xl font-semibold">Assinatura confirmada!</h1>

        <p className="text-sm text-muted-foreground mt-2">
          Seu documento foi assinado com sucesso!
        </p>

        <Button
          className="mt-6"
          onClick={() =>
            (window.location.href = "/assinaturas")
          }
        >
          Voltar
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 space-y-4">
      <div className="text-center space-y-2">
        <h1 className="text-xl font-semibold">Confirmação de identidade</h1>

        <p className="text-sm text-muted-foreground">
          Tire uma selfie para confirmar sua assinatura.
        </p>
      </div>

      <div className="relative w-full max-w-sm aspect-[3/4] rounded-xl overflow-hidden border shadow-sm bg-black">
        {!photo ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={photo}
            alt="Selfie"
            className="w-full h-full object-cover"
          />
        )}
      </div>

      <div className="w-full max-w-sm flex flex-col gap-2">
        {!photo ? (
          <Button onClick={capture} className="w-full">
            Tirar selfie
          </Button>
        ) : (
          <>
            <Button variant="outline" className="w-full" onClick={clearPhoto}>
              Tirar novamente
            </Button>

            <Button
              disabled={loading}
              className="w-full"
              onClick={() => setDialogOpen(true)}
            >
              Confirmar assinatura
            </Button>
          </>
        )}
      </div>
      <ConfirmSignatureDialog
        open={dialogOpen}
        onCancel={() => setDialogOpen(false)}
        onConfirm={async (password) => {
          try {
            const response = await sign({
              photo: photo!,
              confirmationPassword: password,
            });
            if (response.success) {
              setDialogOpen(false);
              setSuccess(true);
              toast.success("Documento assinado com sucesso!"); // ✅ Mensagem de sucesso
              return; // ✅ Sai da função
            }
            let message = response.message || "Erro ao assinar documento.";
            toast.error(message);
          } catch (error) {
            let message = "Erro ao confirmar assinatura.";

            if (error instanceof Error) {
              message = error.message;
            }

            toast.error(message);
          }
        }}
        termo={termo}
        loadingTermo={loadingTermo}
      />
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
