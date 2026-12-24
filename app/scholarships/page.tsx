import { ToolFrame, ToolTitle } from "@/components/workspace-frame";
import { ListingTable } from "@/components/listing-table";

export default function ScholarshipsPage() {
  return <ToolFrame><ToolTitle>Scholarship Finder</ToolTitle><p>Browse scholarship references and track entries on this device.</p>
    <ListingTable kind="scholarships"/></ToolFrame>;
}