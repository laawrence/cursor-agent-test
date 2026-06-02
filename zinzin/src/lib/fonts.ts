import { Special_Elite, Oswald, Bebas_Neue } from "next/font/google";
import type { FontFamilyId } from "@/lib/zine/types";

export const fontTypewriter = Special_Elite({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-typewriter",
});

export const fontCondensed = Oswald({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-condensed",
});

export const fontDisplay = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

export const fontClassMap: Record<FontFamilyId, string> = {
  typewriter: "font-[family-name:var(--font-typewriter)]",
  condensed: "font-[family-name:var(--font-condensed)]",
  display: "font-[family-name:var(--font-display)]",
};

export function fontFamilyStyle(id: FontFamilyId): string {
  switch (id) {
    case "typewriter":
      return "var(--font-typewriter), monospace";
    case "condensed":
      return "var(--font-condensed), sans-serif";
    case "display":
      return "var(--font-display), sans-serif";
  }
}
