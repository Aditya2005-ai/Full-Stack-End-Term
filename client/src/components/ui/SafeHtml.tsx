"use client";

import { useEffect, useRef } from "react";

interface SafeHtmlProps {
  html: string;
  className?: string;
}

let domPurifyPromise: Promise<typeof import("dompurify").default> | null = null;

function loadDOMPurify() {
  domPurifyPromise ??= import("dompurify").then((mod) => mod.default);
  return domPurifyPromise;
}

const ALLOWED_TAGS = ["p", "b", "i", "strong", "em", "code", "br", "ul", "li", "span"];
const ALLOWED_ATTR = ["class"];

/**
 * Inserts sanitized HTML via native Element.setHTML() when available,
 * falling back to code-split DOMPurify with strict tag/attribute allowlists.
 */
export function SafeHtml({ html, className }: SafeHtmlProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    const el = containerRef.current;
    if (!el) return;

    async function renderSafe() {
      if (!el) return;
      if ("setHTML" in Element.prototype) {
        (el as unknown as { setHTML: (input: string, opts?: unknown) => void }).setHTML(html, {
          sanitizer: { elements: ALLOWED_TAGS, attributes: ALLOWED_ATTR },
        });
      } else {
        const DOMPurify = await loadDOMPurify();
        if (!active || !containerRef.current) return;
        containerRef.current.innerHTML = DOMPurify.sanitize(html, {
          ALLOWED_TAGS: [...ALLOWED_TAGS, "#text"],
          ALLOWED_ATTR,
          ALLOW_ARIA_ATTR: false,
          ALLOW_DATA_ATTR: false,
          KEEP_CONTENT: false,
        });
      }
    }

    renderSafe();
    return () => {
      active = false;
    };
  }, [html]);

  return <div ref={containerRef} className={className} />;
}
