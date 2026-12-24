import { QRButton } from "@/components/qr-dialog";

export default function QRPage() {
  return <main className="portal-width tool-page"><h1>QR Code Generator</h1>
    <p>Create a QR code for a website, text or UPI payment on your device.</p><QRButton/>
  </main>;
}