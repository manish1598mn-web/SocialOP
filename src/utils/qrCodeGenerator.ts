import QRCode from 'qrcode';

export interface QRCodeOptions {
  size?: number;
  color?: string;
  bgColor?: string;
  margin?: number;
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
}

/**
 * Generates an authentic, standard-compliant base64 PNG data URL for a QR Code
 * using Reed-Solomon error correction so it can be scanned by any smartphone camera.
 */
export async function generateQRCodeDataUrl(
  content: string,
  options: QRCodeOptions = {}
): Promise<string> {
  const {
    size = 260,
    color = '#0F0C22',
    bgColor = '#FFFFFF',
    margin = 2,
    errorCorrectionLevel = 'H' // High (30% error recovery) for robust camera reading
  } = options;

  if (!content) {
    throw new Error('QR code content cannot be empty');
  }

  return QRCode.toDataURL(content, {
    errorCorrectionLevel,
    type: 'image/png',
    margin,
    color: {
      dark: color,
      light: bgColor
    },
    width: size * 2 // Crisp retina rendering
  });
}

/**
 * Generates a clean SVG string representing the QR Code.
 */
export async function generateQRCodeSvg(
  content: string,
  options: QRCodeOptions = {}
): Promise<string> {
  const {
    size = 260,
    color = '#0F0C22',
    bgColor = '#FFFFFF',
    margin = 2,
    errorCorrectionLevel = 'H'
  } = options;

  return QRCode.toString(content, {
    type: 'svg',
    errorCorrectionLevel,
    margin,
    color: {
      dark: color,
      light: bgColor
    },
    width: size
  });
}
