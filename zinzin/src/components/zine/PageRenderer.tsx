"use client";

import type { Page } from "@/lib/zine/types";
import { fontFamilyStyle } from "@/lib/fonts";

interface PageRendererProps {
  page: Page;
  className?: string;
  interactive?: boolean;
  selectedRegionId?: string | null;
  onSelectRegion?: (id: string) => void;
}

export function PageRenderer({
  page,
  className = "",
  interactive = false,
  selectedRegionId,
  onSelectRegion,
}: PageRendererProps) {
  const bg = page.background.color ?? "#f4f0e8";
  const borderStyle = page.border.style;
  const isPolaroid = page.layoutTemplateId === "polaroid";

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden ${className}`}
      style={{
        backgroundColor: bg,
        borderWidth: page.border.width,
        borderStyle: borderStyle === "solid" ? "solid" : "solid",
        borderColor: page.border.color,
        boxShadow:
          borderStyle === "rough" || borderStyle === "torn"
            ? "inset 0 0 0 1px rgba(0,0,0,0.08), 4px 4px 0 rgba(0,0,0,0.15)"
            : undefined,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-multiply"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`,
        }}
      />
      {[...page.regions]
        .sort((a, b) => a.zIndex - b.zIndex)
        .map((region) => {
          const selected = selectedRegionId === region.id;
          const polaroidTilt = isPolaroid && region.type === "image" ? -1.2 : 0;

          return (
            <div
              key={region.id}
              className={`absolute ${interactive ? "cursor-pointer" : ""} ${
                selected ? "ring-2 ring-amber-800 ring-offset-1" : ""
              }`}
              style={{
                left: `${region.x * 100}%`,
                top: `${region.y * 100}%`,
                width: `${region.w * 100}%`,
                height: `${region.h * 100}%`,
                zIndex: region.zIndex,
                transform: polaroidTilt ? `rotate(${polaroidTilt}deg)` : undefined,
              }}
              onClick={
                interactive && onSelectRegion
                  ? (e) => {
                      e.stopPropagation();
                      onSelectRegion(region.id);
                    }
                  : undefined
              }
              role={interactive ? "button" : undefined}
            >
              {region.type === "image" && (
                <div
                  className={`h-full w-full overflow-hidden ${
                    isPolaroid ? "bg-white p-1 shadow-md" : ""
                  }`}
                >
                  {region.image?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={region.image.url}
                      alt=""
                      className="h-full w-full object-cover"
                      style={{
                        filter:
                          region.image.filter === "halftone"
                            ? "contrast(1.2) grayscale(1) contrast(1.4)"
                            : region.image.filter === "grayscale"
                              ? "grayscale(1) contrast(1.1)"
                              : "contrast(1.05) saturate(0.85)",
                      }}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center border border-dashed border-stone-400/60 bg-stone-200/30 text-xs text-stone-500">
                      {interactive ? "Tap to add image" : ""}
                    </div>
                  )}
                </div>
              )}
              {region.type === "text" && region.text && (
                <div
                  className="h-full w-full overflow-hidden p-1"
                  style={{
                    fontFamily: fontFamilyStyle(region.text.fontFamily),
                    fontSize: region.text.fontSize,
                    color: region.text.color,
                    textAlign: region.text.align,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {region.text.content || (interactive ? "Tap to edit text" : "")}
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
}
