import { Suspense } from "react";
import { DayView } from "@/components/views/day-view";

export default function Page() {
  return (
    <Suspense>
      <DayView />
    </Suspense>
  );
}
