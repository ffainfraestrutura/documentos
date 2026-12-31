// services/client/rubrica-image.ts

export class RubricaImageService {
  private static readonly BASE_URL =
    "https://files.painel-telecom.com/assinaturas/";

  static getImageUrl(matricula: string) {
    return `${this.BASE_URL}/${matricula}.png?v=${Date.now()}`;
  }

  static async rubricaExists(matricula: string): Promise<boolean> {
    try {
      const response = await fetch(this.getImageUrl(matricula), {
        method: "HEAD",
      });

      return response.ok;
    } catch {
      return false;
    }
  }
}