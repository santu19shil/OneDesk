declare module "qrcode" {
  const QRCode: {
    toString(text: string, options: { type: "svg"; width?: number; margin?: number; errorCorrectionLevel?: "L" | "M" | "Q" | "H" }): Promise<string>;
    toCanvas(canvas: HTMLCanvasElement, text: string, options: { width: number; margin?: number; errorCorrectionLevel?: "L" | "M" | "Q" | "H" }): Promise<void>;
    toDataURL(text: string, options?: { width?: number; margin?: number }): Promise<string>;
  };
  export default QRCode;
}
