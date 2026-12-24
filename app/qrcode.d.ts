declare module "qrcode" {
  const QRCode: {
    toString(text: string, options: { type: "svg" }): Promise<string>;
    toDataURL(text: string, options?: { width?: number; margin?: number }): Promise<string>;
  };
  export default QRCode;
}
