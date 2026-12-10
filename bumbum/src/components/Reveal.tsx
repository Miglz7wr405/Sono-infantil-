import { useEffect, useRef, useState, type PropsWithChildren } from "react";

export default function Reveal({ children }: PropsWithChildren) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver((e) => e.forEach(x => x.isIntersecting && (setOn(true), io.disconnect())), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`rev ${on ? "on" : ""}`}>{children}</div>;
}
