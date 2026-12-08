import { Suspense } from "react";
import { WeekView } from "@/components/views/week-view";

export default function Page() {
  return (
    <Suspense>
      <WeekView />
    </Suspense>
  );
}
