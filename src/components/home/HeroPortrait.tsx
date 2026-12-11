import { site } from "@/data/site";
import type { Portrait } from "@/lib/portrait";
import { Contours } from "../Contours";
import { PortraitStage } from "./PortraitStage";

/** Room above the head inside the arch, as a share of the frame height. */
const HEADROOM = 0.07;
/** Share of the photo's height shown, from the top; the rest fades out below the frame. */
const VISIBLE = 0.76;

const TREATMENT = {
  natural: "",
  duotone: "[filter:url(#portrait-duotone)]",
  mono: "grayscale transition-[filter] duration-700 hover:grayscale-0",
} as const;

/** Lime arch behind the photo, with faint contour lines and a touch of grain. */
function Arch() {
  return (
    <div aria-hidden="true" className="grain absolute inset-x-[7%] bottom-0 top-0 isolate overflow-hidden rounded-t-full bg-accent">
      <Contours variant="b" color="#b3d900" />
    </div>
  );
}

/**
 * The hero photo: a cut-out portrait (public/me.png) standing in a lime arch, with the
 * WebGL depth effect when its assets exist. Until the photo exists, a placeholder holds its spot.
 */
export function HeroPortrait({ portrait }: { portrait: Portrait | null }) {
  if (!portrait) {
    return (
      <div className="relative aspect-[4/5] w-[min(68vw,320px)] md:w-[clamp(200px,24vw,420px)]">
        <div
          role="img"
          aria-label="Portrait placeholder. Add public/me.png to show a photo here."
          className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden rounded-t-full rounded-b-[2rem] bg-linear-to-b from-accent to-surface-2"
        >
          <svg aria-hidden="true" viewBox="0 0 200 220" className="relative w-[78%] text-fg/85">
            <circle cx="100" cy="72" r="42" fill="currentColor" />
            <path d="M18 220c4-52 38-86 82-86s78 34 82 86Z" fill="currentColor" />
          </svg>
          <p className="type-caption absolute bottom-5 rounded-md bg-bg px-3 py-1.5 text-fg">Photo coming soon</p>
        </div>
      </div>
    );
  }

  // The frame shows the top of the photo plus headroom, so the arch's curve clears the hair.
  const frameRatio = portrait.width / ((portrait.height * VISIBLE) / (1 - HEADROOM));

  return (
    <div className="relative h-[min(46svh,400px)] md:h-[min(56svh,600px)]" style={{ aspectRatio: frameRatio }}>
      {site.portraitTreatment === "duotone" && (
        // Maps brightness onto the site's olive (shadows) and cream (highlights).
        <svg aria-hidden="true" width="0" height="0" className="absolute">
          <filter id="portrait-duotone" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.157 0.925" />
              <feFuncG type="table" tableValues="0.173 0.933" />
              <feFuncB type="table" tableValues="0.125 0.886" />
            </feComponentTransfer>
          </filter>
        </svg>
      )}
      <PortraitStage
        src={portrait.src}
        glSrc={portrait.glSrc}
        depthSrc={portrait.depthSrc}
        alt={`Portrait of ${site.name}`}
        visible={VISIBLE}
        headroom={HEADROOM}
        treatmentClass={TREATMENT[site.portraitTreatment]}
        backdrop={<Arch />}
      />
    </div>
  );
}
