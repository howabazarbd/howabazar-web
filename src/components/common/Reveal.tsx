"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) { setInView(true); io.disconnect(); }
    }, { threshold: 0.08, rootMargin: "40px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`ek-reveal ${inView ? "is-in" : ""} ${className}`}>{children}</div>;
}
