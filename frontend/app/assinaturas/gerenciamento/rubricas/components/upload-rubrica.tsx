"use client";

import { useState } from "react";
import Cropper from "react-easy-crop";
import { Check, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useUploadAssinatura } from "@/hooks/use-upload-assinatura";

type Props = {
    matricula: string;
    checked?: boolean;
    onUploadSuccess?: () => void;
    onCheckSuccess?: (
        matricula: string,
        checkedBy: string
    ) => void;
};

export function UploadAssinatura({
    matricula,
    checked = false,
    onUploadSuccess,
    onCheckSuccess,
}: Props) {
    const {
        imageSrc,
        crop,
        zoom,
        isUploading,

        setCrop,
        setZoom,

        onSelectFile,
        onCropComplete,
        uploadImagem,
    } = useUploadAssinatura({
        matricula,
        onUploadSuccess,
    });

    const [isChecking, setIsChecking] = useState(false);

    async function handleCheck() {
        try {
            setIsChecking(true);

            const response = await fetch(
                `https://documentos.api.painel-telecom.com/public/api/assinatura-documentos/rubricas/${matricula}/check`,
                {
                    method: "PATCH",
                }
            );

            if (!response.ok) {
                throw new Error(
                    "Erro ao marcar rubrica como conferida."
                );
            }

            const data = await response.json();

            onCheckSuccess?.(matricula, data.checked_by);

        } catch (error) {
            console.error(error);
        } finally {
            setIsChecking(false);
        }
    }

    return (
        <div className="space-y-4">

            {/* Seleção de nova assinatura */}
            <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">
                    Selecionar nova assinatura
                </label>

                <label
                    className="
                        flex items-center justify-center
                        cursor-pointer
                        border-2 border-dashed
                        border-gray-300
                        rounded-lg
                        h-40
                        text-gray-500
                        hover:border-gray-400
                        hover:bg-gray-50
                        transition
                    "
                >
                    <span className="text-sm">
                        Clique para escolher uma imagem
                    </span>

                    <input
                        type="file"
                        accept="image/*"
                        onChange={onSelectFile}
                        className="hidden"
                    />
                </label>
            </div>

            {/* Cropper + upload da nova assinatura */}
            <>
                {imageSrc && (
                    <div className="relative w-full h-[300px] bg-gray-100">
                        <Cropper
                            image={imageSrc}
                            crop={crop}
                            zoom={zoom}
                            aspect={600 / 200}
                            cropSize={{
                                width: 460,
                                height: 85,
                            }}
                            minZoom={0.5}
                            maxZoom={2}
                            restrictPosition={false}
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={onCropComplete}
                            zoomSpeed={0.1}
                        />
                    </div>


                )}
            </>
            {/* Check da rubrica atual */}
            <div className="flex justify-end">

                <Button
                    onClick={handleCheck}
                    disabled={checked || isChecking}
                    variant={checked ? "secondary" : "default"}
                    className="flex items-center gap-2"
                >
                    {isChecking ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Conferindo...
                        </>
                    ) : checked ? (
                        <>
                            <Check className="h-4 w-4" />
                            Conferida
                        </>
                    ) : (
                        "Marcar como conferida"
                    )}
                </Button>
                {imageSrc && (
                    <Button
                        onClick={uploadImagem}
                        disabled={isUploading}
                        className="flex bg-blue-600 items-center gap-2"
                    >
                        {isUploading
                            ? "Enviando..."
                            : "Enviar nova assinatura"}
                    </Button>
                )}
            </div>
        </div>
    );
}