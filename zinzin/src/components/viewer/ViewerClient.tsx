"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PublicZine } from "@/lib/zine/types";
import { PageRenderer } from "@/components/zine/PageRenderer";

interface ViewerClientProps {
  zine: PublicZine;
}

export function ViewerClient({ zine }: ViewerClientProps) {
  const router = useRouter();
  const [remixing, setRemixing] = useState(false);

  const handleRemix = async () => {
    setRemixing(true);
    try {
      const res = await fetch(`/api/zines/${zine.id}/remix`, { method: "POST" });
      if (!res.ok) throw new Error("remix failed");
      const data = await res.json();
      router.push(data.editUrl as string);
    } finally {
      setRemixing(false);
    }
  };

  return (
    <div className="min-h-full bg-[#1a1a1a]">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-[#1a1a1a]/90 px-4 py-3 backdrop-blur">
        <h1 className="text-lg text-[#f4f0e8]">{zine.title ?? "Untitled zine"}</h1>
        <button
          type="button"
          disabled={remixing}
          onClick={handleRemix}
          className="rounded border border-[#f4f0e8]/40 px-3 py-1.5 text-sm text-[#f4f0e8] disabled:opacity-50"
        >
          {remixing ? "Remixing…" : "Remix"}
        </button>
      </header>

      <div className="mx-auto max-w-md space-y-6 px-3 pb-12 pt-4">
        {zine.pages
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((page) => (
            <div key={page.id} className="scroll-mt-4">
              <PageRenderer page={page} />
            </div>
          ))}
      </div>

      <footer className="pb-8 text-center text-xs text-stone-500">
        made with Zinzin
      </footer>
    </div>
  );
}
