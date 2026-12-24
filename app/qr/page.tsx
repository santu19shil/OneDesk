"use client";

import { useState } from "react";
import QRCode from "qrcode";

export default function QRPage() {
  const [showModal, setShowModal] = useState(false);
  const [qrText, setQrText] = useState("");
  const [qrSvg, setQrSvg] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!qrText.trim()) return;
    setShowModal(true);
    try {
      const svg = await QRCode.toString(qrText, { type: "svg" });
      setQrSvg(svg);
    } catch (error) {
      console.error("QR generation error:", error);
    }
  };

  const handleClose = () => setShowModal(false);

  return (
    <main className="portal-width tool-page">
      <h1>QR Code Generator</h1>
      <p>Generate QR codes for links, text, or payments.</p>
      
      <div className="mb-4">
        <input
          type="text"
          placeholder="Enter text, URL, or payment details"
          value={qrText}
          onChange={(e) => setQrText(e.target.value)}
          className="w-full rounded-md border border-border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 mb-2"
        />
      </div>
      
      <button
        onClick={handleGenerate}
        className="btn-primary w-full mb-4"
      >
        Generate QR Code
      </button>
      
      {showModal && qrSvg && (
        <div role="dialog" aria-modal="true" aria-label="QR Code" className="fixed inset-0 bg-black/50 backdrop-blur-sm fixed top-0 left-0 z-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
            <button
              onClick={handleClose}
              className="absolute top-2 right-2 text-gray-500 text-xl"
            >&times;</button>
            <div dangerouslySetInnerHTML={{ __html: qrSvg }} />
            <button onClick={handleClose} className="mt-4 btn-primary w-full">
              Download QR Code
            </button>
          </div>
        </div>
      )}
    </main>
  );
}