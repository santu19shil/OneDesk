"use client";

import { useEffect } from "react";
import { ErrorFallback } from "./components/error-fallback";

export default function GlobalError({
  error,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <ErrorFallback />
      </body>
    </html>
  );
}
