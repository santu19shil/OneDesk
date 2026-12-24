import { ToolDirectory } from "@/components/tool-directory";
import { Assistance } from "@/components/assistance";

export default function HomePage() {
  return <main className="portal-width directory-home">
    <ToolDirectory/>
    <details className="assistance-drawer">
      <summary>WhatsApp Guided Assistance</summary>
      <Assistance/>
    </details>
  </main>;
}
