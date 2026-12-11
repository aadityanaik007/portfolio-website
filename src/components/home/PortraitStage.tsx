"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./portraitShaders";

type PortraitStageProps = {
  /** Cut-out photo shown by next/image (also the fallback when WebGL isn't available). */
  src: string;
  /** Compressed cut-out used as the WebGL colour texture. Without it (or the depth map), no effect. */
  glSrc?: string;
  /** Depth map, white = nearer. */
  depthSrc?: string;
  alt: string;
  /** Share of the photo's height shown, from the top. */
  visible: number;
  /** Space above the photo inside the frame, as a share of the frame height. */
  headroom: number;
  /** Colour treatment classes, applied to both the image and the canvas. */
  treatmentClass: string;
  /** The arch behind the photo. */
  backdrop: ReactNode;
};

const LIME: [number, number, number] = [210 / 255, 1, 0];
const INK: [number, number, number] = [40 / 255, 44 / 255, 32 / 255];

function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new window.Image();
  image.decoding = "async";
  image.src = src;
  return image.decode().then(() => image);
}

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not create shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(log ?? "Shader failed to compile");
  }
  return shader;
}

function texture(gl: WebGL2RenderingContext, image: HTMLImageElement, premultiply: boolean, single: boolean) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
  if (single) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
    // Mipmaps give the shader a smoothed depth for tracing clean contour lines.
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  } else {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

/**
 * The hero photo with a WebGL depth effect: the head turns toward the cursor, a lime rim
 * light follows it, and hovering (or tapping) opens a lens that shows the face as
 * topographic lines. The plain image stays underneath and is shown when WebGL isn't
 * available, before the textures load, or for visitors who prefer reduced motion.
 */
export function PortraitStage({ src, glSrc, depthSrc, alt, visible, headroom, treatmentClass, backdrop }: PortraitStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [hint, setHint] = useState<"hover" | "tap" | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !glSrc || !depthSrc) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;

    let disposed = false;
    let raf = 0;
    let onScreen = true;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // Motion state, eased every frame toward the targets.
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    const cursor = { x: 0.5, y: 0.35, tx: 0.5, ty: 0.35 };
    const reveal = { value: 0, target: 0 };
    let lastPointer = -Infinity;
    let tapTimer = 0;

    let program: WebGLProgram | null = null;
    let colorTex: WebGLTexture | null = null;
    let depthTex: WebGLTexture | null = null;
    let uniforms: Record<string, WebGLUniformLocation | null> = {};

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(canvas!.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas!.clientHeight * dpr));
      if (canvas!.width !== width || canvas!.height !== height) {
        canvas!.width = width;
        canvas!.height = height;
      }
    }

    function render(now: number) {
      raf = requestAnimationFrame(render);
      if (!program) return;
      const time = now / 1000;

      // With no recent mouse movement (or on touch screens), drift gently on its own.
      if (now - lastPointer > 3000) {
        look.tx = Math.sin(time * 0.55) * 0.35;
        look.ty = Math.sin(time * 0.4) * 0.15;
      }
      look.x += (look.tx - look.x) * 0.06;
      look.y += (look.ty - look.y) * 0.06;
      cursor.x += (cursor.tx - cursor.x) * 0.18;
      cursor.y += (cursor.ty - cursor.y) * 0.18;
      reveal.value += (reveal.target - reveal.value) * 0.09;

      resize();
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.useProgram(program);
      gl!.uniform2f(uniforms.uLook, look.x, look.y);
      gl!.uniform2f(uniforms.uCursor, cursor.x, cursor.y);
      gl!.uniform1f(uniforms.uReveal, reveal.value);
      gl!.uniform1f(uniforms.uTime, time);
      gl!.uniform1f(uniforms.uAspect, canvas!.width / canvas!.height);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    function start() {
      if (!raf && onScreen && !document.hidden && !disposed) raf = requestAnimationFrame(render);
    }

    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      lastPointer = performance.now();
      const rect = canvas!.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.3; // roughly eye level
      look.tx = Math.max(-1, Math.min(1, (event.clientX - cx) / (window.innerWidth / 2)));
      look.ty = Math.max(-1, Math.min(1, (event.clientY - cy) / (window.innerHeight / 2)));
      const u = (event.clientX - rect.left) / rect.width;
      const v = (event.clientY - rect.top) / rect.height;
      const inside = u >= 0 && u <= 1 && v >= 0 && v <= 1;
      if (inside) {
        cursor.tx = u;
        cursor.ty = v;
        if (reveal.target === 0) {
          cursor.x = u;
          cursor.y = v;
        }
        setHint(null);
      }
      reveal.target = inside ? 1 : 0;
    }

    // Touch: tap the photo to open the lens where you tapped, for a few seconds.
    function onPointerDown(event: PointerEvent) {
      if (event.pointerType === "mouse") return;
      const rect = canvas!.getBoundingClientRect();
      const u = (event.clientX - rect.left) / rect.width;
      const v = (event.clientY - rect.top) / rect.height;
      if (u < 0 || u > 1 || v < 0 || v > 1) return;
      cursor.x = cursor.tx = u;
      cursor.y = cursor.ty = v;
      reveal.target = 1;
      setHint(null);
      window.clearTimeout(tapTimer);
      tapTimer = window.setTimeout(() => (reveal.target = 0), 2600);
    }

    function onContextLost(event: Event) {
      event.preventDefault();
      stop();
      program = null;
      setReady(false);
    }

    Promise.all([loadImage(glSrc), loadImage(depthSrc)])
      .then(([colorImage, depthImage]) => {
        if (disposed) return;
        const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
        const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
        const linked = gl.createProgram();
        gl.attachShader(linked, vs);
        gl.attachShader(linked, fs);
        gl.linkProgram(linked);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(linked, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(linked) ?? "Link failed");
        program = linked;
        gl.useProgram(program);

        gl.activeTexture(gl.TEXTURE0);
        colorTex = texture(gl, colorImage, true, false);
        gl.activeTexture(gl.TEXTURE1);
        depthTex = texture(gl, depthImage, false, true);

        uniforms = Object.fromEntries(
          ["uColor", "uDepth", "uLook", "uCursor", "uReveal", "uTime", "uVisible", "uAspect", "uLime", "uInk"].map(
            (name) => [name, gl.getUniformLocation(linked, name)],
          ),
        );
        gl.uniform1i(uniforms.uColor, 0);
        gl.uniform1i(uniforms.uDepth, 1);
        gl.uniform1f(uniforms.uVisible, visible);
        gl.uniform3f(uniforms.uLime, ...LIME);
        gl.uniform3f(uniforms.uInk, ...INK);

        start();
        // Swap the image for the canvas once a frame has been drawn.
        requestAnimationFrame(() => {
          if (disposed) return;
          setReady(true);
          setHint(finePointer ? "hover" : "tap");
        });
      })
      .catch((error: unknown) => {
        if (process.env.NODE_ENV !== "production") console.warn("Portrait effect unavailable:", error);
      });

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else stop();
    });
    visibility.observe(canvas);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      disposed = true;
      stop();
      window.clearTimeout(tapTimer);
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (program) gl.deleteProgram(program);
      if (colorTex) gl.deleteTexture(colorTex);
      if (depthTex) gl.deleteTexture(depthTex);
    };
  }, [glSrc, depthSrc, visible]);

  return (
    <>
      {/* Arch and photo, with the bottom fading into the page */}
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black_80%,transparent)]">
        {backdrop}
        {/* The shadow sits on a wrapper so it follows the cut-out's edges and doesn't
            clash with the colour treatment filter. */}
        <div
          className="absolute inset-x-0 bottom-0 drop-shadow-[0_24px_32px_rgba(40,44,32,0.28)]"
          style={{ top: `${headroom * 100}%` }}
        >
          <Image
            src={src}
            alt={alt}
            fill
            preload
            sizes="(min-width: 768px) 380px, 260px"
            className={`object-cover object-top transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"} ${treatmentClass}`}
          />
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"} ${treatmentClass}`}
          />
        </div>
      </div>

      {hint && (
        <p
          aria-hidden="true"
          className="type-caption pointer-events-none absolute bottom-[9%] left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-md bg-bg/85 px-2.5 py-1.5 text-fg backdrop-blur-sm"
        >
          <span className="size-1.5 rounded-full bg-accent-ink motion-safe:animate-pulse" />
          {hint === "hover" ? "Hover to scan" : "Tap to scan"}
        </p>
      )}
    </>
  );
}
