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

type Video = { tipo: "youtube" | "vimeo" | "mp4"; src: string };

export default function VSL({ video = CONFIG.vsl }: { video?: Video }) {
  const { tipo, src } = video;
  const [comSom, setComSom] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  if (!src) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-noite shadow-lg">
        <img src={IMAGENS.vslPlaceholder} alt="" width={1280} height={720} className="h-full w-full object-cover opacity-80" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
          <span className="text-4xl" aria-hidden>
            ▶︎
          </span>
          <p className="mt-2 text-lg font-extrabold">Vídeo em breve</p>
        </div>
      </div>
    );
  }

  const botaoSom = !comSom && (
    <button
      onClick={() => {
        setComSom(true);
        if (videoRef.current) {
          videoRef.current.muted = false;
          videoRef.current.currentTime = 0;
          void videoRef.current.play();
        }
      }}
      className="absolute inset-x-0 bottom-3 mx-auto flex min-h-[48px] w-max items-center gap-2 rounded-full bg-lua px-5 text-base font-extrabold text-noite shadow-lg"
    >
      🔊 Toque para ouvir
    </button>
  );

  if (tipo === "mp4") {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lg">
        <video
          ref={videoRef}
          src={src}
          poster={IMAGENS.vslPlaceholder}
          autoPlay
          muted
          playsInline
          controls={comSom}
          preload="metadata"
          className="h-full w-full object-contain"
        />
        {botaoSom}
      </div>
    );
  }

  const url =
    tipo === "youtube"
      ? `https://www.youtube-nocookie.com/embed/${idYouTube(src)}?autoplay=1&mute=${comSom ? 0 : 1}&playsinline=1&rel=0&modestbranding=1`
      : `https://player.vimeo.com/video/${idVimeo(src)}?autoplay=1&muted=${comSom ? 0 : 1}&playsinline=1&title=0&byline=0&portrait=0`;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lg">
      <iframe
        key={url}
        src={url}
        title="Vídeo Noites Tranquilas"
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        className="h-full w-full"
      />
      {botaoSom}
    </div>
  );
}
