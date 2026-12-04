export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-base font-extrabold ${claro ? "text-white" : "text-noite"}`}>
      <span aria-hidden>🌙</span> Noites Tranquilas
    </span>
  );
}

const POS = [
  { top: "12%", left: "18%", d: "0s" },
  { top: "22%", left: "78%", d: ".4s" },
  { top: "70%", left: "14%", d: ".8s" },
  { top: "78%", left: "72%", d: "1.2s" },
  { top: "45%", left: "88%", d: ".6s" },
];

export function Estrelas() {
  return (
    <>
      {POS.map((p, i) => (
        <span
          key={i}
          aria-hidden
          className="anim-estrela pointer-events-none absolute text-sm text-lua/70"
          style={{ top: p.top, left: p.left, animationDelay: p.d }}
        >
          ✦
        </span>
      ))}
    </>
  );
}
