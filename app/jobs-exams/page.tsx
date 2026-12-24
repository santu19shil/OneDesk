import { ToolFrame, ToolTitle } from "@/components/workspace-frame";
import { ListingTable } from "@/components/listing-table";

export default function JobsExamsPage() {
  return <ToolFrame><ToolTitle>Exam &amp; Job Search</ToolTitle><p>Browse examination notices and official recruitment portals. Portal entries may cover multiple qualifications.</p>
    <ListingTable kind="jobs"/></ToolFrame>;
}