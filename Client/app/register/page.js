import { Suspense } from "react";
import Link from "next/link";
import { BookOpen, Loader2 } from "lucide-react";
import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-10">
      <Link href="/" className="flex items-center gap-2.5 mb-8 group">
        <span className="w-10 h-10 rounded-xl neu-surface-sm flex items-center justify-center text-accent group-hover:scale-[1.03] transition-transform">
          <BookOpen className="w-5 h-5" />
        </span>
        <span className="text-xl font-bold tracking-tight text-foreground">
          Note<span className="text-accent">Share</span>
        </span>
      </Link>

      <Suspense
        fallback={
          <div className="neu-surface-sm p-6 rounded-2xl flex items-center gap-3 text-foreground-muted">
            <Loader2 className="w-5 h-5 animate-spin text-accent" />
            <span className="text-sm font-medium">Loading...</span>
          </div>
        }
      >
        <RegisterForm />
      </Suspense>
    </div>
  );
}
