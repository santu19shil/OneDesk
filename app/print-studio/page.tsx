import { ToolFrame, ToolTitle } from "@/components/workspace-frame";
import UniversalPrintStudio from "@/components/universal-print-studio";

export default function PrintStudioPage() {
  return <ToolFrame className="studio-tool"><ToolTitle>Universal Print Studio</ToolTitle><UniversalPrintStudio/></ToolFrame>;
}
