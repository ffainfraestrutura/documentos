export interface DeviceInfo {
  userAgent: string;
  language: string;
  timezone: string;
  screenWidth: number;
  screenHeight: number;

  browser: {
    name?: string;
    version?: string;
    major?: string;
  };

  os: {
    name?: string;
    version?: string;
  };

  device: {
    vendor?: string;
    model?: string;
    type?: string;
  };
}

export interface AssinarDocumentoInput {
  documentoId: string;
  photoFile: File;
  confirmationPassword: string;
  latitude: number;
  longitude: number;
  deviceInfo: DeviceInfo;
}
