import { Suspense } from "react";
import type { Metadata } from "next";
import "../auth.css";
import AuthPortal from "../components/AuthPortal";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Masuk",
  description:
    "Masuk ke portal Hall of Legacy Program Studi Teknik Informatika.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#141414]" aria-hidden="true" />
      }
    >
      <AuthPortal mode="login" />
    </Suspense>
  );
}
