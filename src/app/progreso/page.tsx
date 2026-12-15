import { Suspense } from "react";
import { ProgressView } from "@/components/views/progress-view";

export default function Page() {
  return (
    <Suspense>
      <ProgressView />
    </Suspense>
  );
}
