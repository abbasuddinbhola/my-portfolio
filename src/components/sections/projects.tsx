
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ExternalLink,
  FolderGit2,
  Sparkles,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { useTranslations, useLocale } from "next-intl";
import { createBrowserClient } from "@supabase/ssr";
import { motion } from "framer-motion";

import { Link } from "@/i18n/navigation";

const filters = [
  { key: "all", value: "All" },
  { key: "react", value: "React" },
  { key: "nextjs", value: "Next.js" },
];

type Locale = "en" | "bn" | "ar";

type ProjectTranslation = {
  title: string;
  description: string;
  overview?: string;
  features?: string[];
  challenges?: {
    problem: string;
    solution: string;
  }[];
};

type Project = {
  id: string;
  slug: string;
  category: string;
  translations: Record<Locale, ProjectTranslation>;
  technologies: string[];
  images: string[];
  github_url: string | null;
  live_url: string | null;
  featured: boolean;
  published: boolean;
  sort_order: number;
};

const emptyTranslation: ProjectTranslation = {
  title: "",
  description: "",
};

// Animation Settings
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

// Validate Image URL
function isValidImageSrc(src: unknown): src is string {
  if (typeof src !== "string") {
    return false;
  }

  const value = src.trim();

  if (
    !value ||
    value === "undefined" ||
    value === "null"
  ) {
    return false;
  }

  if (value.startsWith("/") && !value.startsWith("//")) {
    return true;
  }

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    );
  } catch {
    return false;
  }
}

export default function Projects() {
  const t = useTranslations("Projects");
  const locale = useLocale() as Locale;

  const [activeFilter, setActiveFilter] = useState("All");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = useMemo(
    () =>
      createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
      ),
    []
  );

  // Load Published Projects
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data, error } = await supabase
          .from("portfolio_projects")
          .select("*")
          .eq("published", true)
          .order("sort_order", { ascending: true });

        if (error) {
          throw error;
        }

        const formattedProjects = (data ?? []).map((project) => ({
          ...project,

          translations: {
            en: {
              ...emptyTranslation,
              ...(project.translations?.en ?? {}),
            },
            bn: {
              ...emptyTranslation,
              ...(project.translations?.bn ?? {}),
            },
            ar: {
              ...emptyTranslation,
              ...(project.translations?.ar ?? {}),
            },
          },

          technologies: Array.isArray(project.technologies)
            ? project.technologies
            : [],

          images: Array.isArray(project.images)
            ? project.images
            : [],
        }));

        setProjects(formattedProjects as Project[]);
      } catch (error) {
        console.error("Projects Load Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [supabase]);

  // Filter Projects
  const filteredProjects = projects.filter((project) => {
    if (activeFilter === "All") {
      return true;
    }

    return project.category === activeFilter;
  });

  return (
    <section
      id="projects"
      className="relative overflow-hidden bg-transparent py-24"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-purple-600/10 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 bottom-20 h-80 w-80 rounded-full bg-blue-600/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">

        {/* Section Heading */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.15 }}
          className="mb-12 text-center"
        >
          <motion.div
            variants={itemVariants}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-400/20 bg-purple-500/10 px-4 py-2 text-xs font-bold tracking-[0.2em] text-purple-300"
          >
            <Sparkles size={14} />
            {t("label")}
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="text-3xl font-bold tracking-tight text-white md:text-5xl"
          >
            {t("heading")}{" "}
            <span className="gradient-text">
              {t("headingHighlight")}
            </span>
          </motion.h2>

          <motion.div
            variants={itemVariants}
            className="mx-auto mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-fuchsia-500"
          />

          <motion.p
            variants={itemVariants}
            className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-400"
          >
            {t("description")}
          </motion.p>
        </motion.div>

        {/* Project Filters */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-12 flex flex-wrap justify-center gap-3"
        >
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              aria-pressed={activeFilter === filter.value}
              className={`rounded-full border px-6 py-2.5 text-sm font-semibold transition duration-300 ${
                activeFilter === filter.value
                  ? "border-purple-400/40 bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20"
                  : "border-white/10 bg-white/[0.05] text-slate-400 hover:border-purple-400/30 hover:bg-purple-500/10 hover:text-purple-300"
              }`}
            >
              {t(`filters.${filter.key}`)}
            </button>
          ))}
        </motion.div>

        {/* Loading State */}
        {loading ? (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="glass-card animate-pulse overflow-hidden rounded-2xl"
              >
                <div className="h-52 bg-white/5" />

                <div className="space-y-4 p-6">
                  <div className="h-5 w-2/3 rounded bg-white/10" />
                  <div className="h-16 rounded bg-white/5" />
                  <div className="h-8 w-1/2 rounded bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProjects.length > 0 ? (
          /* Project Cards */
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.1 }}
            className="grid gap-7 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredProjects.map((project) => {
              const previewImage = project.images.find(isValidImageSrc);

              const content =
                project.translations[locale] ??
                project.translations.en;

              return (
                <motion.div
                  key={project.id}
                  variants={itemVariants}
                  className="glass-card group overflow-hidden rounded-2xl"
                >
                  {/* Project Image */}
                  <div className="relative flex h-52 items-center justify-center overflow-hidden bg-slate-900/70">

                    {previewImage ? (
                      <Image
                        src={previewImage}
                        alt={`${content.title} preview`}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition duration-700 group-hover:scale-110"
                        unoptimized
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-3 text-slate-500">
                        <FolderGit2 size={42} />

                        <span className="text-sm">
                          {t("projectPreview")}
                        </span>
                      </div>
                    )}

                    {/* Image Overlay */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08091c]/70 via-transparent to-transparent opacity-70" />

                    {/* Category Badge */}
                    <span className="absolute right-4 top-4 rounded-full border border-purple-300/30 bg-[#171332]/80 px-4 py-1.5 text-xs font-semibold text-purple-200 shadow-lg backdrop-blur-md">
                      {project.category}
                    </span>
                  </div>

                  {/* Project Information */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white transition group-hover:text-purple-300">
                      {content.title}
                    </h3>

                    <p className="mt-3 min-h-16 text-sm leading-7 text-slate-400">
                      {content.description}
                    </p>

                    {/* Technologies */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.technologies.map((technology) => (
                        <span
                          key={technology}
                          className="rounded-lg border border-blue-400/15 bg-blue-500/[0.08] px-3 py-1.5 text-xs font-medium text-blue-200 transition hover:border-purple-400/30 hover:bg-purple-500/10"
                        >
                          {technology}
                        </span>
                      ))}
                    </div>

                    {/* Buttons */}
                    <div className="mt-7 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-purple-300 transition hover:text-fuchsia-300"
                      >
                        {t("viewDetails")}

                        <ExternalLink
                          size={16}
                          className="transition group-hover:translate-x-1"
                        />
                      </Link>

                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-purple-400/30 hover:bg-purple-500/10 hover:text-white"
                        >
                          <FaGithub size={17} />
                          GitHub
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-2xl px-6 py-16 text-center"
          >
            <FolderGit2
              size={42}
              className="mx-auto text-purple-300"
            />

            <h3 className="mt-4 text-lg font-semibold text-white">
              {t("noProjects")}
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {t("noProjectsDescription")}
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}
