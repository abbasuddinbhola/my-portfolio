
"use client";

import { useEffect, useMemo, useState, type ComponentType } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { createBrowserClient } from "@supabase/ssr";

import {
  Code2,
  Database,
  GitBranch,
  Layers,
  Palette,
  Sparkles,
  Terminal,
  Loader2,
} from "lucide-react";

import {
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaReact,
  FaGitAlt,
  FaGithub,
  FaNodeJs,
} from "react-icons/fa";

import {
  SiTypescript,
  SiNextdotjs,
  SiTailwindcss,
  SiRedux,
  SiSupabase,
  SiExpress,
} from "react-icons/si";

// Supabase Client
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

// Types
type SkillCategory =
  | "frontend"
  | "ui-styling"
  | "state-management"
  | "backend"
  | "version-control";

type SkillLevel = "intermediate" | "learning" | "experienced";

type Skill = {
  id: string;
  name: string;
  category: SkillCategory;
  level: SkillLevel;
  icon: string | null;
  sort_order: number;
  is_visible: boolean;
};

type SkillIconComponent = ComponentType<{
  size?: number;
  className?: string;
}>;

type DisplaySkill = {
  name: string;
  icon: SkillIconComponent;
  level?: SkillLevel;
};

type SkillGroup = {
  id: SkillCategory;
  title: string;
  description?: string;
  icon: SkillIconComponent;
  skills: DisplaySkill[];
};

// Category Icons
const categoryIcons: Record<SkillCategory, SkillIconComponent> = {
  frontend: Code2,
  "ui-styling": Palette,
  "state-management": Layers,
  backend: Database,
  "version-control": GitBranch,
};

// Brand Icons
const skillIcons: Record<string, SkillIconComponent> = {
  html5: FaHtml5,
  css3: FaCss3Alt,
  javascript: FaJs,
  typescript: SiTypescript,
  react: FaReact,
  nextjs: SiNextdotjs,
  tailwindcss: SiTailwindcss,
  redux: SiRedux,
  nodejs: FaNodeJs,
  express: SiExpress,
  supabase: SiSupabase,
  git: FaGitAlt,
  github: FaGithub,
};

// Category order stays fixed
const categoryOrder: SkillCategory[] = [
  "frontend",
  "ui-styling",
  "state-management",
  "backend",
  "version-control",
];

export default function Skills() {
  const t = useTranslations("Skills");

  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch Dynamic Skills
  useEffect(() => {
    let isActive = true;

    const fetchSkills = async () => {
      const { data, error } = await supabase
        .from("portfolio_skills")
        .select(
          "id, name, category, level, icon, sort_order, is_visible"
        )
        .eq("is_visible", true)
        .order("sort_order", { ascending: true });

      if (!isActive) return;

      if (error) {
        console.error("Skills Fetch Error:", error.message);
        setSkills([]);
      } else {
        setSkills(
          (data || []).map((skill) => ({
            ...skill,
            level: skill.level || "learning",
          })) as Skill[]
        );
      }

      setLoading(false);
    };

    void fetchSkills();

    return () => {
      isActive = false;
    };
  }, []);

  // Old Skills (Fallback)
  const oldSkillGroups: SkillGroup[] = [
    {
      id: "frontend",
      title: t("categories.frontend.title"),
      description: t("categories.frontend.description"),
      icon: Code2,
      skills: [
        { name: "HTML5", level: "experienced", icon: FaHtml5 },
        { name: "CSS3", level: "experienced", icon: FaCss3Alt },
        { name: "JavaScript", level: "intermediate", icon: FaJs },
        { name: "TypeScript", level: "intermediate", icon: SiTypescript },
        { name: "React.js", level: "intermediate", icon: FaReact },
        { name: "Next.js", level: "learning", icon: SiNextdotjs },
      ],
    },
    {
      id: "ui-styling",
      title: t("categories.uiStyling.title"),
      description: t("categories.uiStyling.description"),
      icon: Palette,
      skills: [
        {
          name: "Tailwind CSS",
          level: "intermediate",
          icon: SiTailwindcss,
        },
      ],
    },
    {
      id: "state-management",
      title: t("categories.stateManagement.title"),
      description: t("categories.stateManagement.description"),
      icon: Layers,
      skills: [
        {
          name: "Redux Toolkit",
          level: "learning",
          icon: SiRedux,
        },
      ],
    },
    {
      id: "backend",
      title: t("categories.backend.title"),
      description: t("categories.backend.description"),
      icon: Database,
      skills: [
        { name: "Node.js", level: "learning", icon: FaNodeJs },
        { name: "Express.js", level: "learning", icon: SiExpress },
        { name: "Supabase", level: "learning", icon: SiSupabase },
      ],
    },
    {
      id: "version-control",
      title: t("categories.versionControl.title"),
      description: t("categories.versionControl.description"),
      icon: GitBranch,
      skills: [
        { name: "Git", level: "learning", icon: FaGitAlt },
        { name: "GitHub", level: "learning", icon: FaGithub },
      ],
    },
  ];

  // Merge Old Skills with Dashboard Skills
  const skillGroups = useMemo(() => {
    return oldSkillGroups
      .sort(
        (a, b) =>
          categoryOrder.indexOf(a.id) -
          categoryOrder.indexOf(b.id)
      )
      .map((group) => {
        const dynamicSkills = skills.filter(
          (skill) => skill.category === group.id
        );

        const mergedSkills = [...group.skills];

        dynamicSkills.forEach((dynamicSkill) => {
          const existingIndex = mergedSkills.findIndex(
            (oldSkill) =>
              oldSkill.name.trim().toLowerCase() ===
              dynamicSkill.name.trim().toLowerCase()
          );

          const iconKey = dynamicSkill.icon
            ?.trim()
            .toLowerCase();

          const newSkill: DisplaySkill = {
            name: dynamicSkill.name,
            icon:
              skillIcons[iconKey || ""] ||
              categoryIcons[group.id],
            level: dynamicSkill.level || "learning",
          };

          if (existingIndex !== -1) {
            // Update existing skill
            mergedSkills[existingIndex] = newSkill;
          } else {
            // Add new skill inside existing category
            mergedSkills.push(newSkill);
          }
        });

        return {
          ...group,
          skills: mergedSkills,
        };
      });
  }, [skills, t]);

  return (
    <section
      id="skills"
      className="relative overflow-hidden bg-transparent py-24"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-purple-600/10 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 bottom-20 h-80 w-80 rounded-full bg-blue-600/10 blur-[120px]" />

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

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-10 text-purple-300">
            <Loader2 className="animate-spin" size={22} />
            <span className="text-sm">Loading skills...</span>
          </div>
        ) : (
          /* Skill Categories */
          <motion.div
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: false,
              amount: 0.1,
            }}
          >
            {skillGroups.map((group, index) => {
              const GroupIcon = group.icon;

              return (
                <motion.div
                  key={group.id}
                  variants={itemVariants}
                  className="glass-card group relative overflow-hidden rounded-2xl p-6 sm:p-7"
                >
                  {/* Card Glow */}
                  <div className="pointer-events-none absolute -right-16 -top-16 h-36 w-36 rounded-full bg-purple-500/10 blur-3xl transition duration-500 group-hover:bg-purple-500/20" />

                  {/* Category Heading */}
                  <div className="relative mb-7 flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-400/20 bg-gradient-to-br from-purple-500/20 to-blue-500/20 text-purple-300 shadow-lg shadow-purple-500/10">
                      <GroupIcon size={23} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-bold text-white">
                        {group.title}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        {group.description}
                      </p>
                    </div>
                  </div>

                  {/* Skills List */}
                  <div className="relative space-y-3">
                    {group.skills.map((skill) => {
                      const SkillIcon = skill.icon;

                      return (
                        <div
                          key={skill.name}
                          className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.035] px-4 py-3 transition duration-300 hover:border-purple-400/30 hover:bg-purple-500/[0.08]"
                        >
                          {/* Skill Icon and Name */}
                          <div className="flex min-w-0 items-center gap-3">
                            <SkillIcon
                              size={21}
                              className="shrink-0 text-purple-300"
                            />

                            <span className="min-w-0 break-words text-sm font-semibold text-slate-200">
                              {skill.name}
                            </span>
                          </div>

                          {/* Skill Level */}
                          {skill.level && (
                            <span className="shrink-0 rounded-full border border-blue-400/20 bg-blue-500/10 px-2.5 py-1 text-[10px] font-semibold text-blue-300">
                              {t(`levels.${skill.level}`)}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom Card Number */}
                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-slate-500">
                      {t("categoryLabel")}
                    </span>

                    <span className="font-mono text-xs text-purple-300/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Bottom Note */}
        <motion.div
          className="mt-12 flex flex-wrap items-center justify-center gap-3 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-500/10 text-purple-300">
            <Terminal size={19} />
          </div>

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
