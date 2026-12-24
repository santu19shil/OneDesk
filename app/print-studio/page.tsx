import { ToolFrame, ToolTitle } from "@/components/workspace-frame";
import UniversalPrintStudio from "@/components/universal-print-studio";
import { WorkspaceLinks } from "@/components/workspace-links";

export default function PrintStudioPage() {
  return <ToolFrame className="studio-tool"><ToolTitle>Universal Print Studio</ToolTitle><WorkspaceLinks group="print" current="Universal Print Studio"/><UniversalPrintStudio/></ToolFrame>;
}
