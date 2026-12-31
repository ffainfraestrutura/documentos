"use client";

import { useCallback, useState } from "react";
import { Area } from "react-easy-crop";
import { toast } from "sonner";

import { cropSignatureImage } from "@/lib/image-crop";
import { uploadRubrica } from "@/services/server/rubricas";

type Props = {
    matricula: string;
    onUploadSuccess?: () => void;
};

export function useUploadAssinatura({
    matricula,
    onUploadSuccess,
}: Props) {
    const [imageSrc, setImageSrc] =
        useState<string | null>(null);

    const [crop, setCrop] =
        useState({ x: 0, y: 0 });

    const [zoom, setZoom] =
        useState(1);

    const [
        croppedAreaPixels,
        setCroppedAreaPixels,
    ] = useState<Area | null>(null);

    const [isUploading, setIsUploading] =
        useState(false);

    const onSelectFile = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        if (!file) {
            return;
        }

        setImageSrc(
            URL.createObjectURL(file)
        );
    };

    const onCropComplete =
        useCallback(
            (
                _: Area,
                areaPixels: Area
            ) => {
                setCroppedAreaPixels(
                    areaPixels
                );
            },
            []
        );

    async function uploadImagem() {
        if (
            !imageSrc ||
            !croppedAreaPixels
        ) {
            return;
        }

        try {
            setIsUploading(true);

            const blob =
                await cropSignatureImage(
                    imageSrc,
                    croppedAreaPixels
                );

            const response =
                await uploadRubrica(
                    matricula,
                    blob
                );

            toast.success(
                response.message ??
                "Assinatura enviada com sucesso"
            );

            onUploadSuccess?.();

            setImageSrc(null);
            setCroppedAreaPixels(null);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Erro inesperado"
            );
        } finally {
            setIsUploading(false);
        }
    }

    return {
        imageSrc,
        crop,
        zoom,
        isUploading,

        setCrop,
        setZoom,

        onSelectFile,
        onCropComplete,
        uploadImagem,
    };
}