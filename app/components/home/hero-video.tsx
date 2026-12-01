"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IoVolumeHigh, IoVolumeMute } from "react-icons/io5";

const HeroVideo = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  // Browsers only allow autoplay when muted, so it always starts muted
  const [isMuted, setIsMuted] = useState(true);

  // Belt and braces: make sure it's muted and playing even if the server HTML dropped the `muted` attribute
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => {});
  }, []);

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    if (!video.muted) video.play().catch(() => {});
  };

  return (
    <section className="relative w-full h-[72vh] overflow-hidden bg-primary">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/videos/hero-poster.jpg"
      >
        {/* Browser picks the first source whose media query matches: phones get the 8MB 720p cut */}
        <source src="/videos/hero-720.mp4" type="video/mp4" media="(max-width: 767px)" />
        <source src="/videos/hero-1080.mp4" type="video/mp4" />
      </video>

      <Link
        href="#new-arrivals"
        className="absolute bottom-4 left-4 md:bottom-6 md:left-8 font-primary text-white text-xs md:text-base tracking-widest border-b-2 border-secondary pb-0.5 hover:opacity-80 transition-opacity"
      >
        SHOP ALL
      </Link>

      <button
        type="button"
        onClick={toggleMute}
        aria-label={isMuted ? "Unmute video" : "Mute video"}
        aria-pressed={!isMuted}
        className="absolute bottom-3 right-4 md:bottom-5 md:right-8 p-1.5 text-white hover:opacity-80 transition-opacity cursor-pointer"
      >
        {isMuted ? (
          <IoVolumeMute className="w-5 h-5 md:w-6 md:h-6" />
        ) : (
          <IoVolumeHigh className="w-5 h-5 md:w-6 md:h-6" />
        )}
      </button>
    </section>
  );
};

export default HeroVideo;
