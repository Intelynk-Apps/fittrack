import { Suspense } from "react";
import { Redirect } from "@/components/redirect";

export default function Page() {
  return (
    <Suspense>
      <Redirect to="/progreso/?vista=mes" />
    </Suspense>
  );
}
