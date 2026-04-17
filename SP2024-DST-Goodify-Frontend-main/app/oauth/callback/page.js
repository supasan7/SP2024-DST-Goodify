"use client";

export const dynamic = "force-dynamic";

import { Suspense } from "react";
import OAuthCallbackHandler from "./OAuthCallbackHandler";

export default function OAuthCallbackPage() {
  return (
    <Suspense fallback={<div>กำลังโหลด...</div>}>
      <OAuthCallbackHandler />
    </Suspense>
  );
}
