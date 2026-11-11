import { Disclaimer } from "@/components/Disclaimer";
import { RewardsHub } from "@/components/RewardsHub";

export default function Home() {
  return (
    <div className="relative isolate overflow-x-clip">
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <RewardsHub />
      </main>
      <Disclaimer />
    </div>
  );
}
