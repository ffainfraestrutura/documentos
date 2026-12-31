// lib/image-crop.ts

import { Area } from "react-easy-crop";

export async function cropSignatureImage(
    imageSrc: string,
    cropArea: Area
): Promise<Blob> {
    const canvas = document.createElement("canvas");

    const image = new Image();

    image.src = imageSrc;

    await new Promise(
        resolve => (image.onload = resolve)
    );

    canvas.width = 600;
    canvas.height = 200;

    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#fff";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.drawImage(
        image,
        cropArea.x,
        cropArea.y,
        cropArea.width,
        cropArea.height,
        0,
        0,
        600,
        200
    );

    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
            if (!blob) {
                reject(
                    new Error(
                        "Erro ao gerar assinatura"
                    )
                );
            }

            resolve(blob!);
        });
    });
}