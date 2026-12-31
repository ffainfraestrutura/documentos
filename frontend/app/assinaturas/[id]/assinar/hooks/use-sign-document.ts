"use client";

import { useState, useEffect } from "react";
import {
  assinarDocumentoAction,
  buscarTermoAction,
} from "../actions/assinatura";
import { AssinaturaTermo } from "@/types/assinatura-termo";
import { UAParser } from "ua-parser-js";

interface Props {
  id: string;
  getLocation: () => Promise<{
    latitude: number;
    longitude: number;
  }>;
}

interface SignInput {
  photo: string;
  confirmationPassword: string;
}

export function useSignDocument({ id, getLocation }: Props) {
  const [loading, setLoading] = useState(false);
  const [termo, setTermo] = useState<AssinaturaTermo | null>(null);
  const [loadingTermo, setLoadingTermo] = useState(false);
  const parser = new UAParser(navigator.userAgent);

  async function carregarTermo(force = false) {
    if (!force && termo) {
      return termo;
    }

    if (loadingTermo) return;

    try {
      setLoadingTermo(true);

      const data = await buscarTermoAction();

      setTermo(data);

      return data;
    } finally {
      setLoadingTermo(false);
    }
  }

  useEffect(() => {
    carregarTermo();
  }, []);

  async function sign({ photo, confirmationPassword }: SignInput) {
    setLoading(true);

    try {
      const { latitude, longitude } = await getLocation();
      const browser = parser.getBrowser();
      const os = parser.getOS();
      const device = parser.getDevice();

      const deviceInfo = {
        userAgent: navigator.userAgent,
        language: navigator.language,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        screenWidth: window.screen.width,
        screenHeight: window.screen.height,
        browser: {
          name: browser.name,
          version: browser.version,
          major: browser.major,
        },

        os: {
          name: os.name,
          version: os.version,
        },

        device: {
          vendor: device.vendor,
          model: device.model,
          type: device.type,
        },
      };

      const response = await fetch(photo);
      const blob = await response.blob();

      const photoFile = new File([blob], "selfie.png", {
        type: "image/png",
      });

      const result = await assinarDocumentoAction({
        documentoId: id,
        photoFile,
        confirmationPassword,
        latitude,
        longitude,
        deviceInfo,
      });

      // Verificar se a action retornou erro
      if (
        result &&
        typeof result === "object" &&
        "success" in result &&
        !result.success
      ) {
        throw new Error(result.error || "Erro ao assinar documento");
      }

      return result;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Erro ao processar assinatura");
    } finally {
      setLoading(false);
    }
  }

  return {
    sign,
    loading,
    termo,
    loadingTermo,
  };
}
