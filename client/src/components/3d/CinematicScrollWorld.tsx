"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowRight, Compass, Sparkles } from "lucide-react";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { parseGitHubInput } from "@/lib/parseGitHubInput";
import { cn } from "@/lib/utils";

const CinematicScrollCanvas = dynamic(
  () => import("./CinematicScrollCanvas"),
  {
    ssr: false,
    loading: () => <AerieFallbackBackdrop progress={0} />,
  }
);

function AerieFallbackBackdrop({ progress }: { progress: number }) {
  const isHorizon = progress < 0.22;
  return (
    <div
      className={cn(
        "pointer-events-none relative h-full w-full overflow-hidden transition-colors duration-700",
        isHorizon
          ? "bg-gradient-to-b from-[#EAD0B8] via-[#F6E6D6] to-[#1A171C]"
          : "bg-[#07090E]"
      )}
    >
      <svg
        viewBox="0 0 1200 600"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[55%] w-full opacity-35"
      >
        <path
          d="M0,420 Q280,220 600,320 T1200,260"
          fill="none"
          stroke="#E8B878"
          strokeWidth="1.5"
        />
        <path
          d="M0,470 Q320,280 620,370 T1200,320"
          fill="none"
          stroke="#E8B878"
          strokeWidth="1.2"
          opacity="0.7"
        />
        <path
          d="M0,520 Q360,340 640,420 T1200,380"
          fill="none"
          stroke="#2DD4BF"
          strokeWidth="1"
          opacity="0.5"
        />
      </svg>

      <div
        className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl opacity-35"
        style={{
          background:
            progress > 0.8
              ? "radial-gradient(circle, rgba(74,222,128,0.45), rgba(232,184,120,0.4), transparent 70%)"
              : "radial-gradient(circle, rgba(232,184,120,0.65), transparent 70%)",
        }}
      />
    </div>
  );
}

const CHAPTERS = [
  { id: 1, label: "Horizon", targetPct: 0.02 },
  { id: 2, label: "Starfield", targetPct: 0.3 },
  { id: 3, label: "AST Beam", targetPct: 0.54 },
  { id: 4, label: "Contours", targetPct: 0.74 },
  { id: 5, label: "Aperture", targetPct: 0.94 },
];

const REAL_EXAMPLES = [
  { label: "torvalds", url: "https://github.com/torvalds" },
  { label: "gaearon", url: "https://github.com/gaearon" },
  { label: "tj", url: "https://github.com/tj" },
];

export function CinematicScrollWorld() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [canRenderWebGL, setCanRenderWebGL] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [isLaunching, setIsLaunching] = useState(false);
  const [activeChapter, setActiveChapter] = useState(1);
  const [numericProgress, setNumericProgress] = useState(0);

  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 24,
    restDelta: 0.0005,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    progressRef.current = latest;
    setNumericProgress(latest);

    if (typeof window !== "undefined") {
      const pastHero = window.scrollY > window.innerHeight * 4.5;
      if (pastHero && isInView) setIsInView(false);
    }

    if (latest < 0.2) setActiveChapter(1);
    else if (latest < 0.45) setActiveChapter(2);
    else if (latest < 0.65) setActiveChapter(3);
    else if (latest < 0.85) setActiveChapter(4);
    else setActiveChapter(5);
  });

  // Pause Three.js useFrame automatically when scrolled past hero canvas (> 4.5x viewport height)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateVisibility = (intersecting: boolean) => {
      const pastHero = window.scrollY > window.innerHeight * 4.5;
      setIsInView(intersecting && !pastHero);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          updateVisibility(entry.isIntersecting);
        }
      },
      { threshold: 0 }
    );
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 4.5) {
        setIsInView(false);
      } else {
        setIsInView(true);
      }
    };
    observer.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const lowCores =
      typeof navigator !== "undefined" &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 2;

    if (prefersReducedMotion || lowCores) {
      setCanRenderWebGL(false);
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      setCanRenderWebGL(Boolean(gl));
    } catch {
      setCanRenderWebGL(false);
    }
  }, [prefersReducedMotion]);

  // Chapter Opacities & Transforms
  const ch1Opacity = useTransform(smoothProgress, [0, 0.14, 0.22], [1, 1, 0]);
  const ch1WordShift = useTransform(smoothProgress, [0, 0.09], [1, 0]);
  const ch1SubReveal = useTransform(smoothProgress, [0.06, 0.14], [0, 1]);

  const ch2Opacity = useTransform(smoothProgress, [0.19, 0.27, 0.4, 0.47], [0, 1, 1, 0]);
  const ch2Y = useTransform(smoothProgress, [0.19, 0.32, 0.47], [28, 0, -24]);

  const ch3Opacity = useTransform(smoothProgress, [0.44, 0.51, 0.61, 0.67], [0, 1, 1, 0]);
  const ch4Opacity = useTransform(smoothProgress, [0.64, 0.71, 0.82, 0.87], [0, 1, 1, 0]);
  const ch5Opacity = useTransform(smoothProgress, [0.85, 0.92, 1], [0, 1, 1]);
  const ch5Scale = useTransform(smoothProgress, [0.85, 0.96], [0.94, 1]);

  const isGoldenHorizon = numericProgress < 0.16;

  function handleLaunch(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseGitHubInput(input);
    if (!parsed.ok) {
      setInputError(parsed.error);
      return;
    }
    setInputError(null);
    setIsLaunching(true);
    router.push(`/preview/${encodeURIComponent(parsed.username)}`);
  }

  function jumpToChapter(pct: number) {
    if (!containerRef.current) return;
    const top = containerRef.current.offsetTop;
    const totalScrollable = containerRef.current.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + totalScrollable * pct,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <section
      ref={containerRef}
      aria-label="Cinematic GitHub to Portfolio Scroll Experience"
      onPointerMove={(e) => {
        pointerRef.current = {
          x: (e.clientX / window.innerWidth - 0.5) * 2,
          y: (e.clientY / window.innerHeight - 0.5) * 2,
        };
      }}
      className="relative h-[500vh] w-full"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* WebGL Canvas / Fallback Layer — strictly pointer-events-none */}
        <div className="pointer-events-none absolute inset-0 z-0">
          {canRenderWebGL ? (
            <Suspense fallback={<AerieFallbackBackdrop progress={numericProgress} />}>
              <CinematicScrollCanvas
                progressRef={progressRef}
                pointerRef={pointerRef}
                isInView={isInView}
              />
            </Suspense>
          ) : (
            <AerieFallbackBackdrop progress={numericProgress} />
          )}
        </div>

        {/* Soft Vignette & Asymmetric Frosted Scrim — strictly pointer-events-none */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-10 transition-opacity duration-500",
            isGoldenHorizon
              ? "bg-[radial-gradient(ellipse_62%_78%_at_26%_52%,rgba(234,208,184,0.88)_0%,rgba(234,208,184,0.42)_55%,transparent_100%)]"
              : "bg-gradient-to-b from-black/30 via-transparent to-[#07090E]/80"
          )}
        />

        {/* CHAPTER 1 — Golden Hour Horizon (0% -> 20%) */}
        <motion.div
          style={prefersReducedMotion ? undefined : { opacity: ch1Opacity }}
          className={cn(
            "absolute inset-0 z-20 mx-auto flex max-w-7xl flex-col justify-center px-4 pt-20 pb-10 sm:px-6 lg:px-8",
            activeChapter !== 1 ? "pointer-events-none" : "pointer-events-auto"
          )}
        >
          <div className="max-w-2xl space-y-6 text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(11,13,18,0.18)] bg-[rgba(11,13,18,0.84)] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F3D3A3]">
              <Compass className="h-3.5 w-3.5 text-[#E8B878]" />
              <span>Chapter 01 · Live GitHub Synthesis</span>
            </div>

            <div className="relative space-y-2">
              <motion.h1
                style={prefersReducedMotion ? undefined : { opacity: ch1WordShift }}
                className={cn(
                  "font-serif text-6xl leading-[0.96] tracking-tight sm:text-8xl lg:text-[7.5rem] transition-colors",
                  isGoldenHorizon ? "text-[#0B0D12]" : "text-[#F6EFE6]"
                )}
              >
                Precision.
              </motion.h1>

              <motion.p
                style={prefersReducedMotion ? undefined : { opacity: ch1SubReveal }}
                className={cn(
                  "font-serif italic text-3xl sm:text-5xl lg:text-6xl",
                  isGoldenHorizon ? "text-[#1E1915]" : "text-[#F6EFE6]"
                )}
              >
                Your GitHub, Elevated.
              </motion.p>
            </div>

            <p
              className={cn(
                "max-w-xl text-sm sm:text-base font-medium leading-relaxed",
                isGoldenHorizon ? "text-[#1E1915]/90" : "text-[#F6EFE6]/85"
              )}
            >
              Paste any GitHub profile URL or handle. We fetch live repositories, compute a real 0–100 ATS score, and build a 1-page PDF + portfolio.
            </p>

            {/* Floating Glassmorphic GitHub Profile URL Command Bar */}
            <div className="w-full max-w-xl space-y-3 pt-2">
              <form
                onSubmit={handleLaunch}
                noValidate
                className="rounded-2xl border border-[rgba(232,184,120,0.42)] bg-[rgba(11,13,18,0.9)] p-2 shadow-gold"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="flex flex-1 items-center gap-3 px-3">
                    <GitHubIcon className="h-5 w-5 shrink-0 text-[#E8B878]" />
                    <label htmlFor="aerie-github-input" className="visually-hidden">
                      GitHub Profile URL or Username
                    </label>
                    <input
                      id="aerie-github-input"
                      type="text"
                      value={input}
                      onChange={(e) => {
                        setInput(e.target.value);
                        if (inputError) setInputError(null);
                      }}
                      placeholder="Paste GitHub URL, e.g. https://github.com/torvalds"
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      aria-invalid={Boolean(inputError)}
                      className="min-h-[46px] w-full bg-transparent font-mono text-sm text-[#F6EFE6] placeholder:text-[#9C968E] focus:outline-none"
                    />
                  </div>
                  <MagneticButton
                    type="submit"
                    variant="primary"
                    isLoading={isLaunching}
                    className="w-full sm:w-auto shrink-0"
                  >
                    <span>{isLaunching ? "Fetching..." : "Generate Resume & Portfolio"}</span>
                    {!isLaunching && <ArrowRight className="h-4 w-4" />}
                  </MagneticButton>
                </div>
              </form>

              {inputError ? (
                <p role="alert" className="font-mono text-xs text-[#EF4444]">
                  {inputError}
                </p>
              ) : (
                <p
                  className={cn(
                    "font-mono text-[11px]",
                    isGoldenHorizon ? "text-[#1E1915]/75" : "text-[#9C968E]"
                  )}
                >
                  Supports https://github.com/username, github.com/username?tab=repositories, @username, or username
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[rgba(11,13,18,0.8)] px-3 py-1 font-mono text-[11px] text-[#F6EFE6]/90">
                  Real GitHub profiles:
                </span>
                {REAL_EXAMPLES.map((ex) => (
                  <Link
                    key={ex.label}
                    href={`/preview/${ex.label}`}
                    prefetch={true}
                    className="rounded-full border border-[rgba(232,184,120,0.34)] bg-[rgba(14,17,24,0.88)] px-3 py-1 font-mono text-[11px] text-[#E8B878] transition-all duration-150 hover:bg-[#E8B878] hover:text-[#07090E] active:scale-95"
                  >
                    @{ex.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => jumpToChapter(0.3)}
                  className="inline-flex items-center gap-1 rounded-full bg-[rgba(11,13,18,0.8)] px-3 py-1 font-mono text-[11px] text-[#F6EFE6]/90 hover:text-[#E8B878] cursor-pointer"
                >
                  <span>Scroll Film</span>
                  <ArrowDown className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* CHAPTER 2 — Obsidian Starfield Dive (20% -> 45%) */}
        <motion.div
          style={
            prefersReducedMotion
              ? { opacity: activeChapter === 2 ? 1 : 0 }
              : { opacity: ch2Opacity, y: ch2Y }
          }
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6"
        >
          <div className="max-w-4xl text-center">
            <div className="font-mono text-xs uppercase tracking-[0.26em] text-[#E8B878]">
              Chapter 02 · Obsidian Starfield
            </div>
            <h2 className="mt-4 font-serif text-4xl leading-[1.1] text-[#F6EFE6] sm:text-6xl lg:text-7xl">
              The best repositories don&apos;t hide.
              <br />
              They <span className="italic text-[#E8B878]">analyze.</span> They{" "}
              <span className="italic text-[#4ADE80]">rank.</span> And get you hired.
            </h2>
          </div>
        </motion.div>

        {/* CHAPTER 3 — Golden Light Shaft & Particle Stream (45% -> 65%) */}
        <motion.div
          style={
            prefersReducedMotion
              ? { opacity: activeChapter === 3 ? 1 : 0 }
              : { opacity: ch3Opacity }
          }
          className="pointer-events-none absolute inset-0 z-20 mx-auto flex max-w-7xl items-center justify-between px-6 sm:px-10"
        >
          <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-12 items-center">
            <div className="md:col-span-5 rounded-2xl border border-[rgba(232,184,120,0.22)] bg-[rgba(14,17,24,0.82)] p-6">
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E8B878]">
                Chapter 03 · AST Light Shaft
              </div>
              <h2 className="mt-2 font-serif text-3xl text-[#F6EFE6] sm:text-4xl">
                Rise above messy READMEs.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9C968E]">
                Our backend parses real commit velocity, README highlights, and dependency graphs directly into verified engineering proof.
              </p>
            </div>

            <div className="hidden md:block md:col-span-2" />

            <div className="md:col-span-5 rounded-2xl border border-[rgba(74,222,128,0.24)] bg-[rgba(14,17,24,0.82)] p-6">
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#4ADE80]">
                Repo-Calculated ATS Score
              </div>
              <p className="mt-2 font-mono text-xs leading-relaxed text-[#F6EFE6]">
                Action Verbs &amp; Impact (30 pts) · Tech Keyword Match (25 pts) · Live Demo Links (25 pts) · Commit Recency (20 pts)
              </p>
              <div className="mt-3 flex items-center gap-2 font-mono text-[11px] text-[#E8B878]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>100% Real GitHub Telemetry</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* CHAPTER 4 — 3D Topographic Contour Mountains (65% -> 85%) */}
        <motion.div
          style={
            prefersReducedMotion
              ? { opacity: activeChapter === 4 ? 1 : 0 }
              : { opacity: ch4Opacity }
          }
          className="pointer-events-none absolute inset-0 z-20 mx-auto flex max-w-7xl flex-col justify-between px-6 py-24 sm:px-10"
        >
          <div className="text-center">
            <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#E8B878]">
              Chapter 04 · Topographic Elevation
            </span>
            <h2 className="mt-2 font-serif text-4xl text-[#F6EFE6] sm:text-5xl">
              Engineered on three bedrock pillars.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                pin: "01 · ETAG CACHE",
                title: "Zero Rate-Limit Waste",
                desc: "304 Conditional Sync with 24h MongoDB Snapshot TTL keeps live stars and commits fresh.",
              },
              {
                pin: "02 · ATS PDF ENGINE",
                title: "1-Page Selectable PDF",
                desc: "Single-column, zero-table React-PDF resume generated from real repo bullets and skills.",
              },
              {
                pin: "03 · 6 TEMPLATES",
                title: "Instant Theme Switcher",
                desc: "Minimal Editorial, Bento Grid, Developer Terminal, Executive Gold, Swiss Grid & Cyber Dark.",
              },
            ].map((item) => (
              <div
                key={item.pin}
                className="rounded-2xl border border-[rgba(232,184,120,0.28)] bg-[rgba(14,17,24,0.84)] p-5"
              >
                <div className="font-mono text-[11px] tracking-widest text-[#E8B878]">
                  ▲ {item.pin}
                </div>
                <h3 className="mt-2 text-base font-semibold text-[#F6EFE6]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9C968E]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* CHAPTER 5 — Aurora Borealis & Core Iris Zoom (85% -> 100%) */}
        <motion.div
          style={
            prefersReducedMotion
              ? { opacity: activeChapter === 5 ? 1 : 0 }
              : { opacity: ch5Opacity, scale: ch5Scale }
          }
          className={cn(
            "absolute inset-0 z-20 flex items-center justify-center px-6",
            activeChapter !== 5 ? "pointer-events-none" : "pointer-events-auto"
          )}
        >
          <div className="max-w-3xl rounded-3xl border border-[rgba(232,184,120,0.32)] bg-[rgba(7,9,14,0.84)] p-8 sm:p-12 text-center shadow-gold">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#4ADE80]/35 bg-[#4ADE80]/10 px-3.5 py-1 font-mono text-xs text-[#4ADE80]">
              <span>Chapter 05 · Core Aperture</span>
            </div>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-[#F6EFE6] sm:text-6xl">
              Let your code speak before you say a word.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-[#9C968E]">
              Try any live GitHub profile right now or sign in to customize and publish your resume &amp; portfolio.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link href="/preview/torvalds" prefetch={true}>
                <MagneticButton variant="primary">
                  <span>Preview @torvalds Live</span>
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
              </Link>
              <Link href="/app/editor" prefetch={true}>
                <MagneticButton variant="secondary">
                  <span>Open Dual Studio</span>
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Floating Chapter Scrubber Pill */}
        <nav
          aria-label="Scroll film chapters"
          className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-2 rounded-2xl border border-[rgba(232,184,120,0.2)] bg-[rgba(14,17,24,0.78)] p-2 lg:flex"
        >
          {CHAPTERS.map((ch) => {
            const active = activeChapter === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToChapter(ch.targetPct)}
                title={`Chapter 0${ch.id}: ${ch.label}`}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-2.5 py-1.5 font-mono text-[10px] transition-colors cursor-pointer",
                  active
                    ? "bg-[#E8B878] text-[#07090E] font-bold"
                    : "text-[#9C968E] hover:text-[#F6EFE6]"
                )}
              >
                <span>0{ch.id}</span>
                <span className="hidden xl:inline">{ch.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
