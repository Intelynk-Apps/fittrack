import { Suspense } from "react";
import { DocumentView } from "@/components/views/document-view";

export default function Page() {
  return (
    <Suspense>
      <DocumentView />
    </Suspense>
  );
}
