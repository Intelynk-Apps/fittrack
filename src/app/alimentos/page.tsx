import { Suspense } from "react";
import { FoodsView } from "@/components/views/foods-view";

export default function Page() {
  return (
    <Suspense>
      <FoodsView />
    </Suspense>
  );
}
