"use client";

import Link from "next/link";
import { useWorkstation } from "./workstation-navigation";

const links = {
  photo: ["Photo & Signature", "Bulk Photo Background Studio", "Mixed Customer Photo Sheet Maker", "Universal Print Studio"],
  pdf: ["PDF Tools", "Smart Document Scanner", "Documents", "Universal Print Studio"],
  billing: ["Print Job Calculator", "Universal Print Studio", "Documents"],
  documents: ["Documents", "PDF Tools", "File & Text Utilities", "Universal Print Studio"],
  print: ["Universal Print Studio", "Print Job Calculator", "Mixed Customer Photo Sheet Maker", "ID Card Layout Studio", "PDF Tools"],
} as const;
const paths: Record<string, string> = {
  "Photo & Signature": "/photo-signature", "Bulk Photo Background Studio": "/background-studio",
  "Mixed Customer Photo Sheet Maker": "/mixed-photo-sheets", "Universal Print Studio": "/print-studio",
  "PDF Tools": "/pdf-tools", "Smart Document Scanner": "/document-scanner", Documents: "/documents",
  "Print Job Calculator": "/print-job", "File & Text Utilities": "/text-files",
  "ID Card Layout Studio": "/id-card-studio",
};
export function WorkspaceLinks({ group, current }: { group: keyof typeof links; current: string }) {
  const { openTool } = useWorkstation();
  return <nav className="workspace-links" aria-label="Related workspaces">{links[group].map(label =>
    <Link key={label} href={paths[label]} aria-current={label === current ? "page" : undefined} onClick={e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || label === current) return;
      e.preventDefault(); openTool(paths[label]);
    }}>{label}</Link>)}</nav>;
}
