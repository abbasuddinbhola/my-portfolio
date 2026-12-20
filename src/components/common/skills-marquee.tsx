
"use client";

import { motion } from "framer-motion";

import {
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaReact,
  FaNodeJs,
  FaGitAlt,
  FaGithub,
} from "react-icons/fa";

import {
  SiTypescript,
  SiNextdotjs,
  SiTailwindcss,
  SiFramer,
  SiVercel,
} from "react-icons/si";

const skills = [
  { name: "HTML5", icon: FaHtml5, color: "#E34F26" },
  { name: "CSS3", icon: FaCss3Alt, color: "#1572B6" },
  { name: "JavaScript", icon: FaJs, color: "#F7DF1E" },
  { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
  { name: "React", icon: FaReact, color: "#61DAFB" },
  { name: "Next.js", icon: SiNextdotjs, color: "#FFFFFF" },
  { name: "Tailwind CSS", icon: SiTailwindcss, color: "#06B6D4" },
  { name: "Framer Motion", icon: SiFramer, color: "#BB4BFF" },
  { name: "Node.js", icon: FaNodeJs, color: "#339933" },
  { name: "Git", icon: FaGitAlt, color: "#F05032" },
  { name: "GitHub", icon: FaGithub, color: "#FFFFFF" },
  { name: "Vercel", icon: SiVercel, color: "#FFFFFF" },
];

export default function SkillsMarquee() {
  return (
    <section className="relative overflow-hidden border-y border-white/10 bg-white/[0.02] py-7">

      {/* Left Gradient */}
      <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-20 bg-gradient-to-r from-[#08091c] to-transparent sm:w-32" />

      {/* Right Gradient */}
      <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-20 bg-gradient-to-l from-[#08091c] to-transparent sm:w-32" />

      {/* Moving Skills */}
      <motion.div
        className="flex w-max items-center gap-5"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {[...skills, ...skills].map((skill, index) => {
          const Icon = skill.icon;

          return (
            <div
              key={`${skill.name}-${index}`}
              className="group flex shrink-0 items-center gap-3 rounded-xl border border-violet-400/15 bg-white/[0.04] px-5 py-4 backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:border-violet-400/40 hover:bg-violet-500/10 hover:shadow-[0_0_20px_rgba(139,92,246,0.15)]"
            >
              <Icon
                className="shrink-0 text-2xl transition-transform duration-300 group-hover:scale-110 sm:text-3xl"
                style={{ color: skill.color }}
              />

              <span className="whitespace-nowrap text-sm font-semibold tracking-wide text-slate-300 transition-colors duration-300 group-hover:text-white sm:text-base">
                {skill.name}
              </span>
            </div>
          );
        })}
      </motion.div>
    </section>
  );
}
