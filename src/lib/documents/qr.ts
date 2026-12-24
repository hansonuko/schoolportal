import QRCode from "qrcode";

// Client-side only (the ID card PDF renders entirely in the browser, same
// Workers-10ms constraint as every other document here). Encodes the
// admission number as plain identifying text for manual lookup — not a
// "scan to verify" claim, since there's no public verification endpoint.
export async function admissionNumberQrDataUrl(admissionNumber: string): Promise<string> {
  return QRCode.toDataURL(admissionNumber, { margin: 1, width: 160 });
}
