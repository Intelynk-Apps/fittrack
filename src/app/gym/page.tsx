import { Suspense } from "react";
import { GymView } from "@/components/views/gym-view";

export default function Page() {
  return (
    <Suspense>
      <GymView />
    </Suspense>
  );
}
