import { useRef, useState } from "react";
import { CONFIG, IMAGENS } from "../config";

function idYouTube(src: string) {
  const m = src.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,})/);
  return m ? m[1] : src.trim();
}
function idVimeo(src: string) {
  const m = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? m[1] : src.trim();
}

type Video = { tipo: "youtube" | "vimeo" | "mp4"; src: string; capa?: string; vertical?: boolean };

function BotaoPlay({ onClick, texto }: { onClick?: () => void; texto: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={texto}
      className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-noite/35 text-white"
    >
      <span className="relative flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-lua/40" aria-hidden />
        <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-lua shadow-[0_8px_30px_rgba(245,196,81,.55)] transition group-active:scale-95">
          <svg viewBox="0 0 24 24" className="ml-1 h-9 w-9 fill-noite" aria-hidden>
            <path d="M8 5.5v13a1 1 0 0 0 1.53.85l10.2-6.5a1 1 0 0 0 0-1.7L9.53 4.65A1 1 0 0 0 8 5.5Z" />
          </svg>
        </span>
      </span>
      <span className="rounded-full bg-noite/70 px-4 py-1.5 text-sm font-extrabold tracking-wide">{texto}</span>
    </button>
  );
}

export default function VSL({ video = CONFIG.vsl }: { video?: Video }) {
  const { tipo, src } = video;
  const capa = video.capa || IMAGENS.vslPlaceholder;
  const [aTocar, setATocar] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const formato = video.vertical ? "mx-auto aspect-[9/16] max-w-[340px]" : "aspect-video";
  const moldura = `relative ${formato} w-full overflow-hidden rounded-2xl bg-black shadow-[0_20px_50px_-12px_rgba(0,0,0,.6)] ring-1 ring-white/15`;

  if (!src) {
    return (
      <div className={moldura}>
        <img src={capa} alt="" width={1280} height={720} className="h-full w-full object-cover opacity-80" />
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="rounded-full bg-noite/70 px-4 py-1.5 text-sm font-extrabold text-white">Vídeo em breve</p>
        </div>
      </div>
    );
  }

  if (tipo === "mp4") {
    return (
      <div className={moldura}>
        <video
          ref={videoRef}
          src={src}
          poster={capa}
          playsInline
          controls={aTocar}
          preload="metadata"
          onPause={(e) => {
            if (e.currentTarget.ended) setATocar(false);
          }}
          className="h-full w-full object-cover"
        />
        {!aTocar && (
          <BotaoPlay
            texto="▶ VER O VÍDEO"
            onClick={() => {
              setATocar(true);
              const v = videoRef.current;
              if (v) {
                v.muted = false;
                void v.play();
              }
            }}
          />
        )}
      </div>
    );
  }

  // YouTube / Vimeo: mostra a capa com o botão play; só carrega o vídeo ao clicar (com som).
  if (!aTocar) {
    return (
      <div className={moldura}>
        <img src={capa} alt="" width={1280} height={720} className="h-full w-full object-cover" />
        <BotaoPlay texto="▶ VER O VÍDEO" onClick={() => setATocar(true)} />
      </div>
    );
  }

  const url =
    tipo === "youtube"
      ? `https://www.youtube-nocookie.com/embed/${idYouTube(src)}?autoplay=1&playsinline=1&rel=0&modestbranding=1`
      : `https://player.vimeo.com/video/${idVimeo(src)}?autoplay=1&playsinline=1&title=0&byline=0&portrait=0`;

  return (
    <div className={moldura}>
      <iframe
        src={url}
        title="Vídeo Noites Tranquilas"
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        className="h-full w-full"
      />
    </div>
  );
}
