import { Suspense } from "react";
import { ProfileView } from "@/components/views/profile-view";

export default function Page() {
  return (
    <Suspense>
      <ProfileView />
    </Suspense>
  );
}
