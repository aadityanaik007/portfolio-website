import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site, siteUrl } from "@/data/site";

/** Standard link-preview size (LinkedIn, Slack, X, iMessage). */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

// Mona Sans (SIL Open Font License, see assets/fonts/OFL.txt). ImageResponse needs TTF, OTF
// or WOFF, so these are local copies of the site's display font rather than next/font files.
const fontDir = join(process.cwd(), "assets/fonts");
const heavyFont = readFile(join(fontDir, "MonaSans-ExtraBoldSemiCondensed.ttf"));
const textFont = readFile(join(fontDir, "MonaSans-SemiBold.ttf"));

// The site's olive dark tone, cream text and lime accent.
const BG = "#282c20";
const FG = "#eceee2";
const MUTED = "#b4b8a5";
const ACCENT = "#d2ff00";

type OgImageInput = {
  /** Small label above the title, e.g. "Project". */
  eyebrow: string;
  /** The page title, set large in heavy capitals. */
  title: string;
  /** Optional short line under the title, e.g. the tech stack. */
  subtitle?: string;
};

function titleSize(title: string) {
  if (title.length <= 16) return 132;
  if (title.length <= 24) return 108;
  if (title.length <= 34) return 88;
  return 72;
}

/** A link-preview image: page title and accent colour on the site's dark background. */
export async function renderOgImage({ eyebrow, title, subtitle }: OgImageInput) {
  const host = new URL(siteUrl).host;

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 76px",
          background: BG,
          color: FG,
          fontFamily: "Mona Sans",
        }}
      >
        {/* Contour rings, a nod to the site's topographic lines */}
        {[220, 360, 500, 640, 780].map((size, i) => (
          <div
            key={size}
            style={{
              position: "absolute",
              right: -size / 2 + 120,
              top: -size / 2 + 90,
              width: size,
              height: size,
              borderRadius: 9999,
              border: `2px solid ${ACCENT}`,
              opacity: 0.22 - i * 0.035,
            }}
          />
        ))}

        <div style={{ display: "flex", alignItems: "center", fontSize: 24, fontWeight: 600, letterSpacing: 1 }}>
          <div style={{ width: 16, height: 16, borderRadius: 9999, background: ACCENT, marginRight: 18 }} />
          <span style={{ textTransform: "uppercase", color: MUTED }}>{site.name}</span>
          <span style={{ color: MUTED, opacity: 0.5, margin: "0 14px" }}>/</span>
          <span style={{ textTransform: "uppercase", color: ACCENT }}>{eyebrow}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              maxWidth: 1040,
              fontSize: titleSize(title),
              fontWeight: 800,
              lineHeight: 0.92,
              letterSpacing: -2,
              textTransform: "uppercase",
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div style={{ display: "flex", marginTop: 30, fontSize: 30, fontWeight: 600, color: MUTED, maxWidth: 1000 }}>
              {subtitle}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: 1,
            color: MUTED,
            textTransform: "uppercase",
          }}
        >
          <span>{host}</span>
          <div style={{ width: 180, height: 12, borderRadius: 9999, background: ACCENT }} />
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Mona Sans", data: await heavyFont, weight: 800, style: "normal" },
        { name: "Mona Sans", data: await textFont, weight: 600, style: "normal" },
      ],
    },
  );
}
