"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const createZine = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/zines", { method: "POST" });
      if (!res.ok) throw new Error("create failed");
      const data = await res.json();
      router.push(data.editUrl as string);
    } catch {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-full flex-col items-center justify-center bg-[#e8e4dc] px-6 text-center">
      <div
        className="mb-8 max-w-sm rotate-[-0.5deg] border-2 border-stone-800 bg-[#f4f0e8] p-8 shadow-[6px_6px_0_#2a2a2a]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.15'/%3E%3C/svg%3E")`,
        }}
      >
        <h1 className="font-[family-name:var(--font-display)] text-5xl tracking-wide text-stone-900">
          ZINZIN
        </h1>
        <p className="mt-3 text-sm text-stone-600">
          Make gritty photocopied zines on your phone. Up to five pages. Share by link. Remix
          anyone&apos;s work.
        </p>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={createZine}
        className="rounded bg-stone-900 px-8 py-3 text-lg text-[#f4f0e8] shadow-md disabled:opacity-60"
      >
        {loading ? "Creating…" : "Create a zine"}
      </button>

      <p className="mt-8 max-w-xs text-xs text-stone-500">
        No account needed. You get a secret edit link — keep it safe if you want to keep editing.
      </p>
    </main>
  );
}
