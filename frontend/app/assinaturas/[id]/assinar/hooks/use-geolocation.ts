export function useGeolocation() {
  async function getLocation() {
    return new Promise<{
      latitude: number;
      longitude: number;
    }>((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocalização não suportada."));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          switch (error.code) {
            case error.PERMISSION_DENIED:
              reject(new Error("Permissão de localização negada."));
              break;

            case error.POSITION_UNAVAILABLE:
              reject(new Error("Localização indisponível."));
              break;

            case error.TIMEOUT:
              reject(new Error("Tempo esgotado."));
              break;

            default:
              reject(new Error("Erro ao obter localização."));
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      );
    });
  }

  return {
    getLocation,
  };
}
