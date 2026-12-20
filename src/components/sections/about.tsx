
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { createBrowserClient } from "@supabase/ssr";

import {
  Code2,
  GraduationCap,
  Target,
  Layout,
  Smartphone,
  Lightbulb,
  Sparkles,
} from "lucide-react";

type AboutContent = {
  label: string;
  heading: string;
  headingHighlight: string;
  description: string;
  introTitle: string;
  introHighlight: string;
  introDescription: string;
  introDetails: string;
  bottomText: string;

  focusResponsiveTitle: string;
  focusResponsiveDescription: string;
  focusUserExperienceTitle: string;
  focusUserExperienceDescription: string;
  focusProblemSolvingTitle: string;
  focusProblemSolvingDescription: string;

  highlightCleanDevelopmentTitle: string;
  highlightCleanDevelopmentDescription: string;
  highlightContinuousLearningTitle: string;
  highlightContinuousLearningDescription: string;
  highlightCareerFocusTitle: string;
  highlightCareerFocusDescription: string;
};

type Translations = {
  en?: AboutContent;
  bn?: AboutContent;
  ar?: AboutContent;
};

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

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
    y: 45,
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

export default function About() {
  const t = useTranslations("About");
  const locale = useLocale();

  const [aboutContent, setAboutContent] =
    useState<AboutContent | null>(null);

  useEffect(() => {
    let isMounted = true;

    const getAboutContent = async () => {
      const { data, error } = await supabase
        .from("portfolio_content")
        .select("translations")
        .eq("section_key", "about")
        .maybeSingle();

      if (error) {
        console.error("Public About Load Error:", error.message);
        return;
      }

      if (data?.translations && isMounted) {
        const translations = data.translations as Translations;

        const selectedContent =
          translations[locale as keyof Translations];

        setAboutContent(selectedContent || null);
      }
    };

    getAboutContent();

    return () => {
      isMounted = false;
    };
  }, [locale]);

  const content = aboutContent;

  const highlights = [
    {
      icon: Code2,
      title:
        content?.highlightCleanDevelopmentTitle ||
        t("highlights.cleanDevelopment.title"),
      description:
        content?.highlightCleanDevelopmentDescription ||
        t("highlights.cleanDevelopment.description"),
    },
    {
      icon: GraduationCap,
      title:
        content?.highlightContinuousLearningTitle ||
        t("highlights.continuousLearning.title"),
      description:
        content?.highlightContinuousLearningDescription ||
        t("highlights.continuousLearning.description"),
    },
    {
      icon: Target,
      title:
        content?.highlightCareerFocusTitle ||
        t("highlights.careerFocus.title"),
      description:
        content?.highlightCareerFocusDescription ||
        t("highlights.careerFocus.description"),
    },
  ];

  const focusAreas = [
    {
      icon: Layout,
      title:
        content?.focusResponsiveTitle ||
        t("focusAreas.responsiveDesign.title"),
      description:
        content?.focusResponsiveDescription ||
        t("focusAreas.responsiveDesign.description"),
    },
    {
      icon: Smartphone,
      title:
        content?.focusUserExperienceTitle ||
        t("focusAreas.userExperience.title"),
      description:
        content?.focusUserExperienceDescription ||
        t("focusAreas.userExperience.description"),
    },
    {
      icon: Lightbulb,
      title:
        content?.focusProblemSolvingTitle ||
        t("focusAreas.problemSolving.title"),
      description:
        content?.focusProblemSolvingDescription ||
        t("focusAreas.problemSolving.description"),
    },
  ];

  return (
    <section
      id="about"
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="relative overflow-hidden py-24 md:py-28"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-violet-600/10 blur-[110px]" />

      <div className="pointer-events-none absolute -right-40 bottom-10 h-80 w-80 rounded-full bg-blue-600/10 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">

        {/* Section Heading */}
        <motion.div
          className="mb-20 text-center"
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm font-bold tracking-[0.15em] text-violet-300 backdrop-blur-xl">
            <Sparkles size={15} />
            {content?.label || t("label")}
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            {content?.heading || t("heading")}{" "}
            <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              {content?.headingHighlight || t("headingHighlight")}
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-400 md:text-lg">
            {content?.description || t("description")}
          </p>

          <div className="mx-auto mt-8 h-1 w-24 rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-fuchsia-500 shadow-[0_0_15px_rgba(139,92,246,0.5)]" />
        </motion.div>

        {/* Introduction */}
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-20">

          {/* About Text */}
          <motion.div
            className="glass-card rounded-3xl p-7 sm:p-9"
            variants={itemVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.2 }}
          >
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-violet-300">
              <Code2 size={24} />
            </div>

            <h3 className="text-2xl font-bold leading-snug text-white md:text-3xl">
              {content?.introTitle || t("introTitle")}

              <span className="mt-1 block bg-gradient-to-r from-blue-400 to-fuchsia-400 bg-clip-text text-transparent">
                {content?.introHighlight || t("introHighlight")}
              </span>
            </h3>

            <p className="mt-6 text-base leading-8 text-slate-300">
              {content?.introDescription || t("introDescription")}
            </p>

            <p className="mt-4 text-base leading-8 text-slate-400">
              {content?.introDetails || t("introDetails")}
            </p>

            {/* Bottom Decoration */}
            <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.5)]" />

              <span className="text-sm font-medium text-slate-400">
                {content?.bottomText || t("bottomText")}
              </span>
            </div>
          </motion.div>

          {/* Focus Areas */}
          <motion.div
            className="grid gap-5"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.15 }}
          >
            {focusAreas.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.title}
                  variants={itemVariants}
                  className="glass-card group flex items-start gap-5 rounded-2xl p-5 sm:p-6"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-blue-500/20 text-violet-300 transition duration-300 group-hover:scale-110 group-hover:border-violet-400/40 group-hover:text-white">
                    <Icon size={23} />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-bold text-white transition group-hover:text-violet-300">
                        {item.title}
                      </h4>

                      <span className="text-xs font-semibold text-violet-400/70">
                        0{index + 1}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-7 text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Highlight Cards */}
        <motion.div
          className="mt-20 grid gap-6 md:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.1 }}
        >
          {highlights.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                variants={itemVariants}
                className="glass-card group relative overflow-hidden rounded-2xl p-7"
              >
                {/* Card Glow */}
                <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-500/10 blur-3xl transition duration-500 group-hover:bg-violet-500/25" />

                <div className="relative">
                  <div className="mb-7 flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-blue-500/20 text-violet-300 transition duration-300 group-hover:scale-110 group-hover:border-violet-400/40 group-hover:shadow-[0_0_20px_rgba(139,92,246,0.2)]">
                      <Icon size={26} />
                    </div>

                    <span className="text-3xl font-extrabold text-white/10 transition group-hover:text-violet-400/30">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mb-3 text-xl font-bold text-white transition group-hover:text-violet-300">
                    {item.title}
                  </h3>

                  <p className="leading-7 text-slate-400">
                    {item.description}
                  </p>

                  <div className="mt-7 h-1 w-10 rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-300 group-hover:w-20" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
