
"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Download, Sparkles } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";

// Animation Variants
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export default function Hero() {
  const t = useTranslations("Hero");

  return (
    <section
      id="home"
      className="relative mx-auto flex min-h-[calc(100vh-75px)] max-w-7xl items-center overflow-hidden px-5 py-20 lg:px-8"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-32 top-20 z-0 h-72 w-72 rounded-full bg-violet-600/15 blur-[100px]" />

      <div className="pointer-events-none absolute -right-20 bottom-10 z-0 h-80 w-80 rounded-full bg-blue-600/15 blur-[110px]" />

      <motion.div
        className="relative z-10 grid w-full items-center gap-16 md:grid-cols-2"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.15 }}
      >
        {/* Left Content */}
        <motion.div
          className="flex flex-col"
          variants={containerVariants}
        >
          {/* Badge */}
          <motion.div
            variants={itemVariants}
            className="mb-7 inline-flex items-center gap-2 self-start rounded-full border border-violet-400/25 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-200 shadow-[0_0_20px_rgba(139,92,246,0.12)] backdrop-blur-xl"
          >
            <Sparkles size={16} className="text-fuchsia-400" />

            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.5)]" />

            {t("badge")}
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl font-extrabold leading-[1.2] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            {t("heading")}

            <span className="mt-2 block bg-gradient-to-r from-blue-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              {t("headingHighlight")}
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="mt-7 max-w-xl text-base leading-8 text-slate-300 md:text-lg"
          >
            {t("description")}
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            variants={itemVariants}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-xl border border-violet-400/30 bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3.5 font-semibold text-white shadow-[0_0_25px_rgba(139,92,246,0.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_35px_rgba(139,92,246,0.45)]"
            >
              {t("viewProjects")}

              <ArrowUpRight
                size={19}
                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </a>

            <a
              href="/resume/my-cv.pdf"
              download
              className="group inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3.5 font-semibold text-slate-200 shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
            >
              <Download
                size={18}
                className="transition-transform duration-300 group-hover:translate-y-0.5"
              />

              {t("downloadCV")}
            </a>
          </motion.div>

          {/* Contact Link */}
          <motion.a
            variants={itemVariants}
            href="#contact"
            className="group mt-6 inline-flex items-center gap-2 self-start text-sm font-medium text-slate-400 transition hover:text-violet-300"
          >
            {t("contactText")}

            <ArrowUpRight
              size={15}
              className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </motion.a>

          {/* Social Links */}
          <motion.div
            variants={itemVariants}
            className="mt-11 flex flex-wrap items-center gap-4"
          >
            <span className="mr-1 text-sm font-medium text-slate-400">
              {t("findMe")}
            </span>

            <a
              href="https://github.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="group flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-slate-300 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/40 hover:bg-violet-500/20 hover:text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.2)]"
            >
              <FaGithub
                size={20}
                className="transition-transform group-hover:scale-110"
              />
            </a>

            <a
              href="https://linkedin.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="group flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-slate-300 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/40 hover:bg-blue-500/20 hover:text-white hover:shadow-[0_0_20px_rgba(37,99,235,0.2)]"
            >
              <FaLinkedinIn
                size={19}
                className="transition-transform group-hover:scale-110"
              />
            </a>
          </motion.div>
        </motion.div>

        {/* Right Profile Image */}
        <motion.div
          variants={itemVariants}
          className="relative flex justify-center py-8 md:justify-end"
        >
          <div className="absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/20 blur-[90px] sm:h-[420px] sm:w-[420px]" />

          {/* Floating Circles */}
          <div className="animate-float absolute left-1/2 top-1/2 h-[310px] w-[310px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/20 sm:h-[390px] sm:w-[390px]" />

          <div className="animate-float absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-400/10 sm:h-[440px] sm:w-[440px]" />

          {/* Profile Image */}
          <motion.div
            variants={itemVariants}
            className="relative h-[340px] w-[280px] overflow-hidden rounded-[2rem] border border-white/20 bg-gradient-to-br from-violet-500/20 to-blue-500/20 p-1 shadow-[0_0_50px_rgba(139,92,246,0.25)] sm:h-[420px] sm:w-[340px] lg:h-[480px] lg:w-[390px]"
          >
            {/* Image */}
            <div className="relative h-full w-full overflow-hidden rounded-[1.8rem]">
              <Image
                src="/images/profileImage.jpeg"
                alt={t("imageAlt")}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 640px) 280px, (max-width: 1024px) 340px, 390px"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#08091c]/50 via-transparent to-transparent" />
            </div>

            {/* Animated Gradient Border */}
            <motion.div
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[2rem]"
              style={{
                padding: "1.5px",
                WebkitMask:
                  "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                WebkitMaskComposite: "xor",
                maskComposite: "exclude",
                filter:
                  "drop-shadow(0 0 5px rgba(139,92,246,0.8))",
              }}
            >
              <motion.div
                className="absolute -inset-full"
                style={{
                  background:
                    "conic-gradient(from 0deg, #8b5cf6, #60a5fa, #c084fc, #3b82f6, #8b5cf6)",
                }}
                animate={{
                  rotate: 360,
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
            </motion.div>
          </motion.div>

          {/* Floating Glass Card */}
          <motion.div
            variants={itemVariants}
            className="absolute -bottom-1 left-0 rounded-2xl border border-white/15 bg-[#15112e]/70 px-5 py-4 shadow-[0_10px_40px_rgba(0,0,0,0.3)] backdrop-blur-2xl sm:left-5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-white shadow-lg">
                <Sparkles size={19} />
              </div>

              <div>
                <p className="text-sm font-bold text-white">
                  {t("floatingTitle")}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {t("floatingDescription")}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
