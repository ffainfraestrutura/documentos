import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    let mediaStream: MediaStream;

    async function init() {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
          },
          audio: false,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (e) {
        toast.error(`Erro ao acessar câmera: ${e}`);
      }
    }

    init();

    return () => {
      mediaStream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function capture() {
    if (!videoRef.current || !canvasRef.current) return;

    const ctx = canvasRef.current.getContext("2d");

    if (!ctx) return;

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;

    ctx.drawImage(videoRef.current, 0, 0);

    setPhoto(canvasRef.current.toDataURL("image/png"));
  }

  return {
    videoRef,
    canvasRef,
    photo,
    capture,
    clearPhoto: () => setPhoto(null),
  };
}
