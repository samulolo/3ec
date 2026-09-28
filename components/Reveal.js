"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Aparece em fade (com um ligeiro deslizar para cima) quando entra no ecrã.
 * - `as`: elemento a renderizar (div, li, article, figure...)
 * - `delay`: atraso em ms (útil para escalonar cartões)
 * Quem tem "reduzir movimento" ativo no sistema vê o conteúdo sem animação.
 */
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...props }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`motion-safe:transition-[opacity,transform] motion-safe:duration-700 motion-safe:ease-out ${
        visible ? "opacity-100 translate-y-0" : "motion-safe:translate-y-6 motion-safe:opacity-0"
      } ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
