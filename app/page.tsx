import { ServiceDirectory } from "@/components/service-directory";
import { FileIntake } from "@/components/intake";

export default function HomePage() {
  return <main className="portal-width portal-workspace">
    <ServiceDirectory/>
    <FileIntake/>
  </main>;
}