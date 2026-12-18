import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center space-y-5">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#172033] border border-[#22D3EE]/30 text-[#22D3EE]">
        <Compass className="h-7 w-7" />
      </div>
      <h1 className="font-display text-3xl font-extrabold text-[#F8FAFC]">
        Page Not Found
      </h1>
      <p className="text-sm text-[#94A3B8]">
        The Texas institution or page you requested could not be found in our
        verified directory.
      </p>
      <div className="flex gap-3">
        <Button asChild variant="primary">
          <Link href="/universities">Explore Texas Universities</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
        </Button>
      </div>
    </div>
  );
}
