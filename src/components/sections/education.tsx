
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { createBrowserClient } from "@supabase/ssr";
import { useLocale, useTranslations } from "next-intl";

import {
  GraduationCap,
  BookOpen,
  Sparkles,
  CalendarDays,
  Loader2,
} from "lucide-react";

type EducationTranslation = {
  degree: string;
  institution: string;
  description: string;
};

type EducationItem = {
  id: string;
  degree: string;
  institution: string;
  description: string | null;
  translations?: {
    en?: EducationTranslation;
    bn?: EducationTranslation;
    ar?: EducationTranslation;
  };
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  is_visible: boolean;
  sort_order: number;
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
      staggerChildren: 0.18,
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
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export default function Education() {
  const t = useTranslations("Education");
  const locale = useLocale();

  const [educations, setEducations] = useState<EducationItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Load Education from Supabase
  useEffect(() => {
    let isMounted = true;

    const loadEducation = async () => {
      const { data, error } = await supabase
        .from("portfolio_education")
        .select("*")
        .eq("is_visible", true)
        .order("sort_order", { ascending: true });

      if (!isMounted) return;

      if (error) {
        console.error("Homepage Education Error:", error.message);
      } else {
        setEducations((data || []) as EducationItem[]);
      }

      setLoading(false);
    };

    loadEducation();

    return () => {
      isMounted = false;
    };
  }, []);

  // Get Education Translation
  const getEducationTranslation = (item: EducationItem) => {
    const selectedTranslation = item.translations?.[
      locale as "en" | "bn" | "ar"
    ];

    const englishTranslation = item.translations?.en;

    return {
      degree:
        selectedTranslation?.degree?.trim() ||
        englishTranslation?.degree?.trim() ||
        item.degree,

      institution:
        selectedTranslation?.institution?.trim() ||
        englishTranslation?.institution?.trim() ||
        item.institution,

      description:
        selectedTranslation?.description?.trim() ||
        englishTranslation?.description?.trim() ||
        item.description ||
        "",
    };
  };

  // Education Label
  const getEducationLabel = (index: number) => {
    if (locale === "bn") {
      return index === 0
        ? "শিক্ষাগত যোগ্যতা"
        : index === 1
          ? "পেশাগত শিক্ষা"
          : "শিক্ষা";
    }

    if (locale === "ar") {
      return index === 0
        ? "التعليم الأكاديمي"
        : index === 1
          ? "التعليم المهني"
          : "التعليم";
    }

    return index === 0
      ? "Academic Education"
      : index === 1
        ? "Professional Education"
        : "Education";
  };

  // Format Date
  const formatDate = (date: string | null) => {
    if (!date) return "";

    const dateLocale =
      locale === "bn"
        ? "bn-BD"
        : locale === "ar"
          ? "ar"
          : "en";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      dateLocale,
      {
        month: "short",
        year: "numeric",
      }
    );
  };

  // Education Period
  const getPeriod = (item: EducationItem) => {
    const start = formatDate(item.start_date);

    const end = item.is_current
      ? locale === "bn"
        ? "বর্তমানে অধ্যয়নরত"
        : locale === "ar"
          ? "مستمر حالياً"
          : "Present"
      : formatDate(item.end_date);

    if (start && end) return `${start} — ${end}`;

    return start || end || "";
  };

  return (
    <section
      id="education"
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="relative overflow-hidden bg-transparent py-24"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-purple-600/10 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 bottom-10 h-80 w-80 rounded-full bg-blue-600/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">

        {/* Section Heading */}
        <motion.div
          className="mb-16 text-center"
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-400/20 bg-purple-500/10 px-4 py-2 text-xs font-bold tracking-[0.2em] text-purple-300">
            <Sparkles size={14} />
            {t("label")}
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
            {t("heading")}{" "}
            <span className="gradient-text">
              {t("headingHighlight")}
            </span>
          </h2>

          <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-fuchsia-500" />

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-400">
            {t("description")}
          </p>
        </motion.div>

        {/* Education Timeline */}
        <div className="relative mx-auto max-w-3xl">

          {/* Loading */}
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2
                size={32}
                className="animate-spin text-purple-400"
              />
            </div>
          ) : educations.length > 0 ? (
            <>
              {/* Timeline Line */}
              <div className="absolute bottom-10 left-6 top-10 w-px bg-gradient-to-b from-purple-500/60 via-blue-500/50 to-transparent sm:left-8" />

              <motion.div
                className="space-y-7"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{
                  once: false,
                  amount: 0.1,
                }}
              >
                {educations.map((item, index) => {
                  const Icon =
                    index === 0
                      ? GraduationCap
                      : index === 1
                        ? BookOpen
                        : Sparkles;

                  const translation = getEducationTranslation(item);
                  const period = getPeriod(item);

                  return (
                    <motion.div
                      key={item.id}
                      variants={itemVariants}
                      className="relative flex gap-5 sm:gap-7"
                    >
                      {/* Timeline Icon */}
                      <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-400/30 bg-[#171332] text-purple-300 shadow-lg shadow-purple-500/10 sm:h-16 sm:w-16">
                        <Icon size={25} />
                      </div>

                      {/* Education Card */}
                      <div className="glass-card group relative min-w-0 flex-1 overflow-hidden rounded-2xl p-5 sm:p-7">

                        {/* Card Glow */}
                        <div className="pointer-events-none absolute -right-16 -top-16 h-36 w-36 rounded-full bg-purple-500/10 blur-3xl transition duration-500 group-hover:bg-purple-500/20" />

                        <div className="relative">

                          {/* Card Header */}
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="text-[10px] font-bold tracking-[0.2em] text-purple-300">
                              {getEducationLabel(index)}
                            </span>

                            <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                          </div>

                          {/* Degree */}
                          <h3 className="mt-4 text-xl font-bold text-white sm:text-2xl">
                            {translation.degree}
                          </h3>

                          {/* Institution */}
                          <p className="mt-3 font-semibold text-purple-300">
                            {translation.institution}
                          </p>

                          {/* Period */}
                          {period && (
                            <div className="mt-3 inline-flex items-center gap-2 text-sm text-slate-400">
                              <CalendarDays size={15} />
                              {period}
                            </div>
                          )}

                          {/* Description */}
                          {translation.description && (
                            <p className="mt-4 text-sm leading-7 text-slate-400">
                              {translation.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </>
          ) : null}
        </div>

        {/* Bottom Note */}
        <motion.div
          className="mt-14 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <p className="text-sm text-slate-400">
            {t("bottomText")}{" "}
            <span className="font-semibold text-purple-300">
              {t("bottomHighlight")}
            </span>
          </p>
        </motion.div>

      </div>
    </section>
  );
}
