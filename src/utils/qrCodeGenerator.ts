import type QRCodeType from 'qrcode';

// The `qrcode` library (~30 kB) is only needed when a QR code is actually
// rendered (share / connect-a-friend flows), so it is loaded on demand via a
// dynamic import to keep it out of the main bundle (Phase 10 code-splitting).
let qrCodePromise: Promise<typeof QRCodeType> | null = null;
const loadQRCode = (): Promise<typeof QRCodeType> => {
  if (!qrCodePromise) {
    qrCodePromise = import('qrcode').then(m => m.default);
  }
  return qrCodePromise;
};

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

  const QRCode = await loadQRCode();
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

  const QRCode = await loadQRCode();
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
