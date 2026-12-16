"use client";
import { useEffect, useRef, useState } from "react";

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const set = () => setMobile(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true;
    const p = el.play();
    if (p && p.catch) p.catch(() => {});
  }, [mobile]);
  return (
    <video key={mobile ? "m" : "w"} ref={ref} src={mobile ? "/media/zeon-ad-mobile.mp4" : "/media/zeon-ad-web.mp4"}
      poster={mobile ? "/media/zeon-ad-mobile-poster.jpg" : "/media/zeon-ad-web-poster.jpg"}
      autoPlay muted loop playsInline preload="auto" aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 50%" }} />
  );
}
