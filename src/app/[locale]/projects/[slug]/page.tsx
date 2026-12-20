
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import ProjectGallery from "@/components/projects/project-gallery";
import { createPublicClient } from "@/lib/supabase/public";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";

import {
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  Lightbulb,
  AlertCircle,
  Sparkles,
} from "lucide-react";

import { FaGithub } from "react-icons/fa";

type Props = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

type Locale = "en" | "bn" | "ar";

type Challenge = {
  problem: string;
  solution: string;
};

type ProjectTranslation = {
  title: string;
  description: string;
  overview: string;
  features: string[];
  challenges: Challenge[];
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

// Main Page
export default function ProjectDetails({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#070817] text-slate-300">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
        </main>
      }
    >
      <ProjectContent params={params} />
    </Suspense>
  );
}

// Project Content
async function ProjectContent({ params }: Props) {
  const { locale, slug } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const currentLocale = locale as Locale;

  const t = await getTranslations({
    locale,
    namespace: "ProjectDetails",
  });

  // Supabase Client
  const supabase = createPublicClient();

  // Fetch Project by slug
  const { data, error } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) {
    console.error("Project Details Error:", error.message);
    notFound();
  }

  if (!data) {
    notFound();
  }

  const project = data as Project;

  // Get translated content
  const content =
    project.translations?.[currentLocale] ??
    project.translations?.en;

  if (!content) {
    notFound();
  }

  const features = content.features ?? [];
  const challenges = content.challenges ?? [];
  const technologies = project.technologies ?? [];
  const images = project.images ?? [];

  return (
    <main className="relative min-h-screen overflow-hidden bg-transparent py-16 text-slate-200">

      {/* Background Glow */}
      <div className="pointer-events-none absolute left-0 top-20 -z-0 h-80 w-80 rounded-full bg-violet-600/15 blur-[120px]" />

      <div className="pointer-events-none absolute right-0 top-[35%] -z-0 h-96 w-96 rounded-full bg-blue-600/10 blur-[140px]" />

      <div className="pointer-events-none absolute bottom-0 left-1/2 -z-0 h-80 w-80 -translate-x-1/2 rounded-full bg-fuchsia-600/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-5xl px-5 lg:px-8">

        {/* Back Button */}
        <Link
          href="/#projects"
          className="mb-10 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-5 py-2.5 text-sm font-semibold text-slate-300 backdrop-blur-xl transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
        >
          <ArrowLeft size={18} />
          {t("backToProjects")}
        </Link>

        {/* Project Header */}
        <div className="mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-xs font-bold text-violet-300">
            <Sparkles size={14} />
            {project.category}
          </span>

          <h1 className="mt-6 text-3xl font-bold tracking-tight text-white md:text-5xl">
            {content.title}
          </h1>

          <p className="mt-5 max-w-3xl text-base leading-8 text-slate-400">
            {content.description}
          </p>
        </div>

        {/* Project Screenshot Gallery */}
        <ProjectGallery
          images={images}
          title={content.title}
        />

        {/* Project Overview */}
        <section className="glass-card mb-12 rounded-2xl p-7 md:p-10">
          <h2 className="text-2xl font-bold text-white">
            {t("overview")}
          </h2>

          <p className="mt-5 leading-8 text-slate-400">
            {content.overview}
          </p>
        </section>

        {/* Key Features */}
        <section className="glass-card mb-12 rounded-2xl p-7 md:p-10">
          <h2 className="text-2xl font-bold text-white">
            {t("keyFeatures")}
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {features.map((feature, index) => (
              <div
                key={`${feature}-${index}`}
                className="flex items-center gap-3 text-slate-300"
              >
                <CheckCircle2
                  size={20}
                  className="shrink-0 text-violet-400"
                />

                <span>{feature}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Technologies Used */}
        <section className="glass-card mb-12 rounded-2xl p-7 md:p-10">
          <h2 className="text-2xl font-bold text-white">
            {t("technologies")}
          </h2>

          <div className="mt-6 flex flex-wrap gap-3">
            {technologies.map((technology) => (
              <span
                key={technology}
                className="rounded-lg border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-300 transition hover:border-violet-400/50 hover:bg-violet-500/20"
              >
                {technology}
              </span>
            ))}
          </div>
        </section>

        {/* Challenges & Solutions */}
        <section className="glass-card mb-12 rounded-2xl p-7 md:p-10">
          <div className="mb-8">
            <p className="mb-2 text-sm font-bold tracking-widest text-violet-400">
              {t("developmentProcess")}
            </p>

            <h2 className="text-2xl font-bold text-white">
              {t("challengesSolutions")}
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-400">
              {t("challengesDescription")}
            </p>
          </div>

          <div className="space-y-6">
            {challenges.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-violet-400/30 hover:bg-white/[0.05]"
              >
                {/* Problem */}
                <div className="flex items-start gap-3">
                  <AlertCircle
                    size={21}
                    className="mt-0.5 shrink-0 text-orange-400"
                  />

                  <div>
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                      {t("challenge")} {index + 1}
                    </p>

                    <h3 className="font-bold text-slate-200">
                      {item.problem}
                    </h3>
                  </div>
                </div>

                {/* Solution */}
                <div className="mt-5 rounded-lg border border-blue-400/10 bg-blue-500/[0.07] p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Lightbulb
                      size={17}
                      className="text-blue-400"
                    />

                    <p className="text-xs font-bold uppercase tracking-wider text-blue-300">
                      {t("mySolution")}
                    </p>
                  </div>

                  <p className="text-sm leading-7 text-slate-400">
                    {item.solution}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Live Website Preview */}
        {project.live_url && (
          <section className="mb-12">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-2 text-sm font-bold tracking-widest text-violet-400">
                  {t("liveExperience")}
                </p>

                <h2 className="text-2xl font-bold text-white">
                  {t("livePreview")}
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  {t("liveDescription")}
                </p>
              </div>

              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="glow-button inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-blue-500"
              >
                {t("openWebsite")}
                <ExternalLink size={16} />
              </a>
            </div>

            {/* Browser Frame */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c0d22] shadow-2xl shadow-violet-950/20">
              {/* Browser Header */}
              <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.04] px-5 py-4">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-yellow-400" />
                <span className="h-3 w-3 rounded-full bg-green-400" />

                <div className="ml-3 flex-1 truncate rounded-md border border-white/10 bg-black/20 px-4 py-2 text-xs text-slate-400">
                  {project.live_url}
                </div>
              </div>

              {/* Website Preview */}
              <div className="relative h-[600px] w-full bg-[#08091c]">
                <iframe
                  src={project.live_url}
                  title={`${content.title} ${t("livePreview")}`}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          </section>
        )}

        {/* Project Links */}
        <section className="flex flex-wrap gap-4">
          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-7 py-3 font-semibold text-white backdrop-blur-xl transition hover:border-violet-400/40 hover:bg-violet-500/15"
            >
              <FaGithub size={19} />
              {t("githubRepository")}
            </a>
          )}

          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="glow-button inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-7 py-3 font-semibold text-white transition hover:from-violet-500 hover:to-blue-500"
            >
              <ExternalLink size={19} />
              {t("liveDemo")}
            </a>
          )}
        </section>
      </div>
    </main>
  );
}
