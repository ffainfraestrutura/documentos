export function getDeviceInfo() {
  // Verifica se está no cliente (navegador)
  if (typeof window !== "undefined") {
    return {
      userAgent: navigator.userAgent, // User-Agent REAL do navegador
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      platform: navigator.platform,
      vendor: navigator.vendor,
    };
  }

  // Fallback para SSR (nunca deve acontecer se chamado do cliente)
  return {
    userAgent: "Next.js Server",
    language: "pt-BR",
    timezone: "America/Sao_Paulo",
    screenWidth: 0,
    screenHeight: 0,
    platform: "server",
    vendor: "server",
  };
}
