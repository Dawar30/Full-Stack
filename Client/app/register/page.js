import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return (
    <main id="main-content" className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-10">
      <div className="mb-8">
        <BrandLogo href="/" size="lg" />
      </div>

      <Suspense
        fallback={
          <div className="neu-surface-sm p-6 rounded-2xl flex items-center gap-3 text-foreground-muted">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span className="text-sm font-medium">Loading...</span>
          </div>
        }
      >
        <RegisterForm />
      </Suspense>
    </main>
  );
}
