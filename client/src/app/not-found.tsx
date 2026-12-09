import Link from "next/link";
import { ArrowLeft, FileWarning } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0D12] px-4 text-[#E6E8EE]">
      <div className="w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#151922] p-8 text-center shadow-glass">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8B878]/15 text-[#E8B878]">
          <FileWarning className="h-6 w-6" />
        </div>
        <div className="font-mono text-xs text-[#E8B878]">HTTP 404</div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Portfolio Not Available
        </h1>
        <p className="mt-2 text-sm text-[#8E95A5]">
          This portfolio either does not exist, is still in DRAFT mode, or has been removed.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#E8B878] px-5 py-2.5 text-sm font-semibold text-[#07090E] shadow-gold hover:bg-[#F3D3A3] transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to GitFolio Studio
        </Link>
      </div>
    </div>
  );
}
