
"use client";

import { useState } from "react";
import Image from "next/image";
import {
  X,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type Props = {
  images: string[];
  title: string;
};

export default function ProjectGallery({ images, title }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  if (!images.length) return null;

  const activeImage = images[activeIndex];

  const showNext = () => {
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  const showPrevious = () => {
    setActiveIndex((prev) =>
      prev === 0 ? images.length - 1 : prev - 1
    );
  };

  return (
    <section className="relative mb-12">

      {/* Section Heading */}
      <h2 className="mb-6 text-2xl font-bold text-white">
        Project <span className="gradient-text">Screenshots</span>
      </h2>

      {/* Main Preview */}
      <button
        type="button"
        onClick={() => setIsPreviewOpen(true)}
        className="glass-card group relative block aspect-video w-full overflow-hidden rounded-2xl"
      >
        <Image
          src={activeImage}
          alt={`${title} screenshot ${activeIndex + 1}`}
          fill
          sizes="(max-width: 768px) 100vw, 900px"
          className="object-cover transition duration-700 group-hover:scale-105"
        />

        {/* Image Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#08091c]/60 via-transparent to-transparent" />

        {/* View Full Image */}
        <span className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full border border-white/15 bg-[#171332]/85 px-4 py-2 text-sm font-semibold text-white opacity-100 shadow-lg backdrop-blur-xl transition sm:opacity-0 sm:group-hover:opacity-100">
          <ZoomIn size={17} className="text-purple-300" />
          View Full Image
        </span>

        {/* Screenshot Number */}
        <span className="absolute left-4 top-4 rounded-full border border-purple-400/20 bg-[#171332]/85 px-4 py-2 text-xs font-semibold text-purple-200 backdrop-blur-xl">
          Screenshot {activeIndex + 1}
        </span>
      </button>

      {/* Thumbnails */}
      <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-5">
        {images.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`View screenshot ${index + 1}`}
            aria-pressed={activeIndex === index}
            className={`group relative aspect-video overflow-hidden rounded-xl border-2 transition duration-300 ${
              activeIndex === index
                ? "border-purple-400 shadow-lg shadow-purple-500/20"
                : "border-white/10 hover:border-purple-400/50"
            }`}
          >
            <Image
              src={image}
              alt={`${title} thumbnail ${index + 1}`}
              fill
              sizes="(max-width: 640px) 33vw, 250px"
              className="object-cover transition duration-500 group-hover:scale-110"
            />

            {activeIndex === index && (
              <div className="absolute inset-0 flex items-center justify-center bg-purple-500/10">
                <span className="rounded-full bg-purple-600/80 px-3 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                  ACTIVE
                </span>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Full-Screen Preview */}
      {isPreviewOpen && (
        <div
          onClick={() => setIsPreviewOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050510]/95 p-4 backdrop-blur-xl"
        >
          {/* Background Glow */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/10 blur-[120px]" />

          {/* Close Button */}
          <button
            type="button"
            onClick={() => setIsPreviewOpen(false)}
            aria-label="Close image preview"
            className="absolute right-5 top-5 z-20 rounded-full border border-white/10 bg-white/10 p-3 text-white backdrop-blur-xl transition hover:border-purple-400/40 hover:bg-purple-500/20"
          >
            <X size={25} />
          </button>

          {/* Previous Button */}
          {images.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              aria-label="Previous image"
              className="absolute left-3 z-20 rounded-full border border-white/10 bg-white/10 p-3 text-white backdrop-blur-xl transition hover:border-purple-400/40 hover:bg-purple-500/20 md:left-8"
            >
              <ChevronLeft size={28} />
            </button>
          )}

          {/* Large Image */}
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative z-10 h-[75vh] w-full max-w-6xl overflow-hidden rounded-xl border border-white/10 shadow-2xl shadow-purple-900/20"
          >
            <Image
              src={activeImage}
              alt={`${title} full preview`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {/* Next Button */}
          {images.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              aria-label="Next image"
              className="absolute right-3 z-20 rounded-full border border-white/10 bg-white/10 p-3 text-white backdrop-blur-xl transition hover:border-purple-400/40 hover:bg-purple-500/20 md:right-8"
            >
              <ChevronRight size={28} />
            </button>
          )}

          {/* Image Counter */}
          <p className="absolute bottom-5 z-20 rounded-full border border-white/10 bg-white/[0.08] px-5 py-2 text-sm font-medium text-white backdrop-blur-xl">
            <span className="text-purple-300">
              {activeIndex + 1}
            </span>
            {" / "}
            {images.length}
          </p>
        </div>
      )}
    </section>
  );
}
