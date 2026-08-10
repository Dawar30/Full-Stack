import { Suspense } from "react";
import GradientBlob from "@/components/GradientBlob";
import RegisterForm from "./RegisterForm";

// Server component - renders a Suspense-wrapped client component
export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background-light">
      {/* Background Gradients */}
      <GradientBlob variant="pink-purple" size={400} position={{ top: "-10%", right: "-10%" }} />
      <GradientBlob variant="yellow-green" size={350} position={{ bottom: "-10%", left: "-10%" }} />

      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
        {/* Client component below will use client-only hooks like useSearchParams */}
        <RegisterForm />
      </Suspense>
    </div>
  );
}



