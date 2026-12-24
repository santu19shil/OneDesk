import { CommandHero, Workstation } from "@/components/workstation";
import { Assistance } from "@/components/assistance";

export default function HomePage() {
  return <main className="portal-width portal-home">
    <CommandHero/>
    <Workstation/>
    <Assistance/>
  </main>;
}
