"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { LayoutTemplateId, Page, PublicZine, Region } from "@/lib/zine/types";
import { MAX_PAGES } from "@/lib/zine/types";
import { LAYOUT_TEMPLATES, createPageFromTemplate, mergeTemplateIntoPage } from "@/lib/zine/templates";
import { normalizePageOrder } from "@/lib/zine/validation";
import { PageRenderer } from "@/components/zine/PageRenderer";
interface EditorClientProps {
  zineId: string;
}

type SaveState = "idle" | "saving" | "saved" | "error";

export function EditorClient({ zineId }: EditorClientProps) {
  const searchParams = useSearchParams();
  const editKey = searchParams.get("key") ?? "";
  const router = useRouter();

  const [zine, setZine] = useState<PublicZine | null>(null);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [showLayouts, setShowLayouts] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const zineRef = useRef<PublicZine | null>(null);

  const load = useCallback(async () => {
    if (!editKey) return;
    const res = await fetch(`/api/zines/${zineId}?key=${encodeURIComponent(editKey)}`);
    if (!res.ok) {
      setSaveState("error");
      return;
    }
    const data = await res.json();
    setZine(data.zine);
    zineRef.current = data.zine;
  }, [zineId, editKey]);

  useEffect(() => {
    load();
  }, [load]);

  const persist = useCallback(
    (next: PublicZine) => {
      setZine(next);
      zineRef.current = next;
      setSaveState("saving");
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        try {
          const res = await fetch(`/api/zines/${zineId}?key=${encodeURIComponent(editKey)}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(next),
          });
          if (!res.ok) throw new Error("save failed");
          setSaveState("saved");
        } catch {
          setSaveState("error");
        }
      }, 700);
    },
    [zineId, editKey],
  );

  const updatePage = (index: number, updater: (p: Page) => Page) => {
    if (!zine) return;
    const pages = [...zine.pages];
    pages[index] = updater(pages[index]);
    persist({ ...zine, pages: normalizePageOrder(pages) });
  };

  const activePage = zine?.pages[activePageIndex];

  const addPage = (templateId: LayoutTemplateId) => {
    if (!zine || zine.pages.length >= MAX_PAGES) return;
    const newPage = createPageFromTemplate(templateId, zine.pages.length);
    persist({ ...zine, pages: [...zine.pages, newPage] });
    setActivePageIndex(zine.pages.length);
    setShowLayouts(false);
  };

  const deletePage = (index: number) => {
    if (!zine || zine.pages.length <= 1) return;
    const pages = zine.pages.filter((_, i) => i !== index);
    persist({ ...zine, pages: normalizePageOrder(pages) });
    setActivePageIndex(Math.min(index, pages.length - 1));
  };

  const movePage = (from: number, to: number) => {
    if (!zine || to < 0 || to >= zine.pages.length) return;
    const pages = [...zine.pages];
    const [item] = pages.splice(from, 1);
    pages.splice(to, 0, item);
    persist({ ...zine, pages: normalizePageOrder(pages) });
    setActivePageIndex(to);
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(
      `/api/upload?zineId=${zineId}&key=${encodeURIComponent(editKey)}`,
      { method: "POST", body: form },
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.url as string;
  };

  const uploadFromUrl = async (url: string): Promise<string | null> => {
    const res = await fetch(
      `/api/upload?zineId=${zineId}&key=${encodeURIComponent(editKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      },
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.url as string;
  };

  const updateRegion = (regionId: string, patch: Partial<Region>) => {
    if (!activePage) return;
    updatePage(activePageIndex, (page) => ({
      ...page,
      regions: page.regions.map((r) =>
        r.id === regionId ? { ...r, ...patch } : r,
      ),
    }));
  };

  const selectedRegion = activePage?.regions.find((r) => r.id === selectedRegionId);

  if (!editKey) {
    return (
      <p className="p-6 text-center text-stone-600">
        Missing edit key. Use the secret edit link to modify this zine.
      </p>
    );
  }

  if (!zine || !activePage) {
    return <p className="p-6 text-center text-stone-500">Loading zine…</p>;
  }

  const appOrigin =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ?? window.location.origin;
  const viewLink = `${appOrigin}/z/${zineId}`;
  const editLink = `${appOrigin}/e/${zineId}?key=${encodeURIComponent(editKey)}`;

  return (
    <div className="flex min-h-full flex-col bg-[#e8e4dc]">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-stone-400/40 bg-[#e8e4dc]/95 px-3 py-2 backdrop-blur">
        <input
          className="min-w-0 flex-1 bg-transparent text-lg font-medium text-stone-900 outline-none"
          value={zine.title ?? ""}
          onChange={(e) => persist({ ...zine, title: e.target.value })}
          placeholder="Untitled zine"
        />
        <span className="text-xs text-stone-500">
          {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Error" : ""}
        </span>
        <button
          type="button"
          onClick={() => setShowShare(true)}
          className="rounded bg-stone-800 px-3 py-1.5 text-sm text-[#f4f0e8]"
        >
          Share
        </button>
      </header>

      <div className="flex gap-2 overflow-x-auto px-3 py-2">
        {zine.pages.map((p, i) => (
          <div key={p.id} className="flex shrink-0 flex-col items-center gap-1">
            <button
              type="button"
              onClick={() => setActivePageIndex(i)}
              className={`h-14 w-10 overflow-hidden rounded border-2 ${
                i === activePageIndex ? "border-amber-900" : "border-stone-400"
              }`}
            >
              <div className="scale-[0.15] origin-top-left" style={{ width: 667, height: 889 }}>
                <PageRenderer page={p} />
              </div>
            </button>
            <div className="flex gap-1">
              <button
                type="button"
                className="text-[10px] text-stone-600"
                disabled={i === 0}
                onClick={() => movePage(i, i - 1)}
              >
                ←
              </button>
              <button
                type="button"
                className="text-[10px] text-stone-600"
                disabled={i === zine.pages.length - 1}
                onClick={() => movePage(i, i + 1)}
              >
                →
              </button>
              {zine.pages.length > 1 && (
                <button
                  type="button"
                  className="text-[10px] text-red-800"
                  onClick={() => deletePage(i)}
                >
                  ×
                </button>
              )}
            </div>
          </div>
        ))}
        {zine.pages.length < MAX_PAGES && (
          <button
            type="button"
            onClick={() => setShowLayouts(true)}
            className="flex h-14 w-10 shrink-0 items-center justify-center rounded border-2 border-dashed border-stone-500 text-2xl text-stone-600"
          >
            +
          </button>
        )}
      </div>

      <main className="flex-1 px-3 pb-24">
        <PageRenderer
          page={activePage}
          interactive
          selectedRegionId={selectedRegionId}
          onSelectRegion={setSelectedRegionId}
        />

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded border border-stone-500 px-3 py-1 text-sm"
            onClick={() => setShowSettings(true)}
          >
            Page style
          </button>
          <button
            type="button"
            className="rounded border border-stone-500 px-3 py-1 text-sm"
            onClick={() => setShowLayouts(true)}
          >
            Change layout
          </button>
        </div>

        {selectedRegion && (
          <RegionEditorPanel
            region={selectedRegion}
            onUpdate={(patch) => updateRegion(selectedRegion.id, patch)}
            onUpload={uploadImage}
            onUploadUrl={uploadFromUrl}
            onNudge={(dx, dy, dw, dh) => {
              updateRegion(selectedRegion.id, {
                x: Math.max(0, Math.min(1 - selectedRegion.w, selectedRegion.x + dx)),
                y: Math.max(0, Math.min(1 - selectedRegion.h, selectedRegion.y + dy)),
                w: Math.max(0.1, Math.min(1, selectedRegion.w + dw)),
                h: Math.max(0.1, Math.min(1, selectedRegion.h + dh)),
              });
            }}
          />
        )}
      </main>

      {showLayouts && (
        <Sheet onClose={() => setShowLayouts(false)} title="Pick a layout">
          <div className="grid gap-2">
            {LAYOUT_TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                className="rounded border border-stone-400 bg-[#f4f0e8] px-3 py-2 text-left"
                onClick={() => {
                  updatePage(activePageIndex, (p) => mergeTemplateIntoPage(p, t.id));
                  setShowLayouts(false);
                }}
              >
                <span className="font-medium">{t.name}</span>
                <span className="block text-xs text-stone-600">{t.description}</span>
              </button>
            ))}
            {zine.pages.length < MAX_PAGES && (
              <p className="text-xs text-stone-500 pt-2">
                Or use + in the page strip to add a new page with a layout.
              </p>
            )}
          </div>
          {zine.pages.length < MAX_PAGES && (
            <div className="mt-4 border-t pt-3">
              <p className="mb-2 text-sm font-medium">Add new page</p>
              <div className="grid gap-2">
                {LAYOUT_TEMPLATES.map((t) => (
                  <button
                    key={`new-${t.id}`}
                    type="button"
                    className="rounded border border-dashed border-stone-500 px-3 py-2 text-left text-sm"
                    onClick={() => addPage(t.id)}
                  >
                    + {t.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Sheet>
      )}

      {showSettings && activePage && (
        <Sheet onClose={() => setShowSettings(false)} title="Page style">
          <label className="block text-sm">
            Background
            <input
              type="color"
              className="ml-2"
              value={activePage.background.color ?? "#f4f0e8"}
              onChange={(e) =>
                updatePage(activePageIndex, (p) => ({
                  ...p,
                  background: { ...p.background, color: e.target.value },
                }))
              }
            />
          </label>
          <label className="mt-3 block text-sm">
            Border width
            <input
              type="range"
              min={0}
              max={8}
              value={activePage.border.width}
              onChange={(e) =>
                updatePage(activePageIndex, (p) => ({
                  ...p,
                  border: { ...p.border, width: Number(e.target.value) },
                }))
              }
              className="ml-2 w-full"
            />
          </label>
          <label className="mt-3 block text-sm">
            Border color
            <input
              type="color"
              className="ml-2"
              value={activePage.border.color}
              onChange={(e) =>
                updatePage(activePageIndex, (p) => ({
                  ...p,
                  border: { ...p.border, color: e.target.value },
                }))
              }
            />
          </label>
          <label className="mt-3 block text-sm">
            Border style
            <select
              className="ml-2 rounded border px-2 py-1"
              value={activePage.border.style}
              onChange={(e) =>
                updatePage(activePageIndex, (p) => ({
                  ...p,
                  border: {
                    ...p.border,
                    style: e.target.value as Page["border"]["style"],
                  },
                }))
              }
            >
              <option value="solid">Solid</option>
              <option value="rough">Rough</option>
              <option value="torn">Torn</option>
            </select>
          </label>
        </Sheet>
      )}

      {showShare && (
        <Sheet onClose={() => setShowShare(false)} title="Share your zine">
          <p className="text-sm text-stone-600">View link (read-only)</p>
          <CopyField value={viewLink} />
          <p className="mt-4 text-sm text-stone-600">
            Edit link — anyone with this link can change your zine
          </p>
          <CopyField value={editLink} />
          <button
            type="button"
            className="mt-4 w-full rounded bg-stone-800 py-2 text-[#f4f0e8]"
            onClick={() => router.push(`/z/${zineId}`)}
          >
            Preview
          </button>
        </Sheet>
      )}
    </div>
  );
}

function Sheet({
  children,
  title,
  onClose,
}: {
  children: React.ReactNode;
  title: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-[#f4f0e8] p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-medium">{title}</h2>
          <button type="button" onClick={onClose} className="text-stone-600">
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CopyField({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-1 flex gap-2">
      <input readOnly className="min-w-0 flex-1 rounded border bg-white px-2 py-1 text-xs" value={value} />
      <button
        type="button"
        className="shrink-0 rounded bg-stone-700 px-2 py-1 text-xs text-white"
        onClick={() => {
          void navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function RegionEditorPanel({
  region,
  onUpdate,
  onUpload,
  onUploadUrl,
  onNudge,
}: {
  region: Region;
  onUpdate: (patch: Partial<Region>) => void;
  onUpload: (f: File) => Promise<string | null>;
  onUploadUrl: (url: string) => Promise<string | null>;
  onNudge: (dx: number, dy: number, dw: number, dh: number) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState("");

  return (
    <div className="mt-4 rounded-lg border border-stone-400 bg-[#f4f0e8] p-3">
      <p className="mb-2 text-sm font-medium capitalize">{region.type} region</p>

      <div className="mb-3 flex flex-wrap gap-1">
        <button type="button" className="rounded border px-2 py-0.5 text-xs" onClick={() => onNudge(-0.02, 0, 0, 0)}>
          ←
        </button>
        <button type="button" className="rounded border px-2 py-0.5 text-xs" onClick={() => onNudge(0.02, 0, 0, 0)}>
          →
        </button>
        <button type="button" className="rounded border px-2 py-0.5 text-xs" onClick={() => onNudge(0, -0.02, 0, 0)}>
          ↑
        </button>
        <button type="button" className="rounded border px-2 py-0.5 text-xs" onClick={() => onNudge(0, 0.02, 0, 0)}>
          ↓
        </button>
        <button type="button" className="rounded border px-2 py-0.5 text-xs" onClick={() => onNudge(0, 0, 0.03, 0)}>
          W+
        </button>
        <button type="button" className="rounded border px-2 py-0.5 text-xs" onClick={() => onNudge(0, 0, -0.03, 0)}>
          W−
        </button>
        <button type="button" className="rounded border px-2 py-0.5 text-xs" onClick={() => onNudge(0, 0, 0, 0.03)}>
          H+
        </button>
        <button type="button" className="rounded border px-2 py-0.5 text-xs" onClick={() => onNudge(0, 0, 0, -0.03)}>
          H−
        </button>
      </div>

      {region.type === "image" && (
        <>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const url = await onUpload(file);
              if (url) onUpdate({ image: { ...region.image!, url } });
            }}
          />
          <button
            type="button"
            className="mb-2 w-full rounded bg-stone-800 py-2 text-sm text-white"
            onClick={() => fileRef.current?.click()}
          >
            Upload image
          </button>
          <div className="flex gap-2">
            <input
              className="min-w-0 flex-1 rounded border px-2 py-1 text-sm"
              placeholder="Image URL"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
            />
            <button
              type="button"
              className="rounded bg-stone-700 px-2 text-sm text-white"
              onClick={async () => {
                const url = await onUploadUrl(urlInput);
                if (url) onUpdate({ image: { ...region.image!, url } });
              }}
            >
              Add
            </button>
          </div>
          <label className="mt-2 block text-sm">
            Filter
            <select
              className="ml-2 rounded border"
              value={region.image?.filter ?? "none"}
              onChange={(e) =>
                onUpdate({
                  image: {
                    ...region.image!,
                    url: region.image?.url ?? "",
                    filter: e.target.value as "none" | "halftone" | "grayscale",
                  },
                })
              }
            >
              <option value="none">None</option>
              <option value="halftone">Halftone</option>
              <option value="grayscale">Grayscale</option>
            </select>
          </label>
        </>
      )}

      {region.type === "text" && region.text && (
        <>
          <textarea
            className="w-full rounded border p-2 text-sm"
            rows={3}
            value={region.text.content}
            onChange={(e) =>
              onUpdate({ text: { ...region.text!, content: e.target.value } })
            }
          />
          <label className="mt-2 block text-sm">
            Font
            <select
              className="ml-2 rounded border"
              value={region.text.fontFamily}
              onChange={(e) =>
                onUpdate({
                  text: {
                    ...region.text!,
                    fontFamily: e.target.value as typeof region.text.fontFamily,
                  },
                })
              }
            >
              <option value="typewriter">Typewriter</option>
              <option value="condensed">Condensed</option>
              <option value="display">Display</option>
            </select>
          </label>
          <label className="mt-2 block text-sm">
            Size
            <input
              type="number"
              min={8}
              max={48}
              className="ml-2 w-16 rounded border"
              value={region.text.fontSize}
              onChange={(e) =>
                onUpdate({
                  text: { ...region.text!, fontSize: Number(e.target.value) },
                })
              }
            />
          </label>
          <label className="mt-2 block text-sm">
            Color
            <input
              type="color"
              className="ml-2"
              value={region.text.color}
              onChange={(e) =>
                onUpdate({ text: { ...region.text!, color: e.target.value } })
              }
            />
          </label>
          <label className="mt-2 block text-sm">
            Align
            <select
              className="ml-2 rounded border"
              value={region.text.align}
              onChange={(e) =>
                onUpdate({
                  text: {
                    ...region.text!,
                    align: e.target.value as "left" | "center" | "right",
                  },
                })
              }
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </label>
        </>
      )}
    </div>
  );
}
