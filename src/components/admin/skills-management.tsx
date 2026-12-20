
"use client";

import { useEffect, useMemo, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Code2,
  Database,
  Server,
  Wrench,
  X,
  Save,
  Loader2,
  Eye,
  EyeOff,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  SiReact,
  SiJavascript,
  SiTypescript,
  SiNextdotjs,
  SiHtml5,
  SiCss,
  SiTailwindcss,
  SiRedux,
  SiNodedotjs,
  SiExpress,
  SiSupabase,
  SiGit,
  SiGithub,
  SiMongodb,
  SiPostgresql,
  SiPrisma,
  SiVite,
  SiFigma,
  SiFramer,
  SiBootstrap,
  SiSass,
  SiPython,
  SiMysql,
  SiFirebase,
  SiDocker,
  SiVercel,
} from "react-icons/si";

import type { IconType } from "react-icons";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type SkillCategory =
  | "frontend"
  | "ui-styling"
  | "state-management"
  | "backend"
  | "version-control";

type SkillLevel =
  | "intermediate"
  | "learning"
  | "experienced";

type Skill = {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: number;
  level: SkillLevel;
  icon: string | null;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
};

type SkillForm = {
  name: string;
  category: SkillCategory;
  level: SkillLevel;
  icon: string;
  sort_order: number;
  is_visible: boolean;
};

const categories: {
  value: SkillCategory;
  label: string;
  icon: typeof Code2;
}[] = [
  { value: "frontend", label: "Frontend Development", icon: Code2 },
  { value: "ui-styling", label: "UI & Styling", icon: Layers },
  { value: "state-management", label: "State Management", icon: Database },
  { value: "backend", label: "Backend Development", icon: Server },
  { value: "version-control", label: "Version Control", icon: Wrench },
];

const skillIcons: Record<string, IconType> = {
  react: SiReact,
  javascript: SiJavascript,
  typescript: SiTypescript,
  nextjs: SiNextdotjs,
  html5: SiHtml5,
  css3: SiCss,
  tailwindcss: SiTailwindcss,
  redux: SiRedux,
  nodejs: SiNodedotjs,
  express: SiExpress,
  supabase: SiSupabase,
  git: SiGit,
  github: SiGithub,
  mongodb: SiMongodb,
  postgresql: SiPostgresql,
  prisma: SiPrisma,
  vite: SiVite,
  figma: SiFigma,
  framer: SiFramer,
  bootstrap: SiBootstrap,
  sass: SiSass,
  python: SiPython,
  mysql: SiMysql,
  firebase: SiFirebase,
  docker: SiDocker,
  vercel: SiVercel,
};

const skillAliases: Record<string, string> = {
  "react.js": "react",
  reactjs: "react",
  js: "javascript",
  ts: "typescript",
  "next.js": "nextjs",
  "next js": "nextjs",
  html: "html5",
  css: "css3",
  tailwind: "tailwindcss",
  "tailwind css": "tailwindcss",
  "redux toolkit": "redux",
  "node.js": "nodejs",
  node: "nodejs",
  "express.js": "express",
  expressjs: "express",
  "git & github": "github",
  github: "github",
  postgres: "postgresql",
  mongo: "mongodb",
  "framer motion": "framer",
  mysql: "mysql",
};

const initialForm: SkillForm = {
  name: "",
  category: "frontend",
  level: "learning",
  icon: "",
  sort_order: 0,
  is_visible: true,
};

// Skill Name থেকে Icon Key বের করবে
const getSkillIconKey = (name: string) => {
  const normalizedName = name.trim().toLowerCase();

  if (skillAliases[normalizedName]) {
    return skillAliases[normalizedName];
  }

  const compactName = normalizedName.replace(/[^a-z0-9]/g, "");

  if (skillIcons[compactName]) {
    return compactName;
  }

  return "";
};

const levelOptions: {
  value: SkillLevel;
  label: string;
}[] = [
  { value: "intermediate", label: "Intermediate" },
  { value: "learning", label: "Learning" },
  { value: "experienced", label: "Experienced" },
];

export default function SkillsManagement() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<
    SkillCategory | "all"
  >("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [form, setForm] = useState<SkillForm>(initialForm);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load Skills
  useEffect(() => {
    let isActive = true;

    const loadSkills = async () => {
      const { data, error } = await supabase
        .from("portfolio_skills")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (!isActive) return;

      if (error) {
        setError(error.message);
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

    void loadSkills();

    return () => {
      isActive = false;
    };
  }, []);

  // Search & Category Filter
  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      const matchesSearch = skill.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === "all" ||
        skill.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [skills, search, activeCategory]);

  const totalSkills = skills.length;
  const visibleSkills = skills.filter((skill) => skill.is_visible).length;
  const hiddenSkills = totalSkills - visibleSkills;

  // Add Modal
  const openAddModal = () => {
    setEditingSkill(null);
    setForm({
      ...initialForm,
      sort_order: skills.length + 1,
    });
    setMessage("");
    setError("");
    setIsModalOpen(true);
  };

  // Edit Modal
  const openEditModal = (skill: Skill) => {
    setEditingSkill(skill);

    setForm({
      name: skill.name,
      category: skill.category,
      level: skill.level || "learning",
      icon: getSkillIconKey(skill.name),
      sort_order: skill.sort_order,
      is_visible: skill.is_visible,
    });

    setMessage("");
    setError("");
    setIsModalOpen(true);
  };

  // Close Modal
  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingSkill(null);
    setForm(initialForm);
    setError("");
  };

  // Update Form
  const updateForm = <K extends keyof SkillForm>(
    key: K,
    value: SkillForm[K]
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Add / Update Skill
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a skill name.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const skillData = {
      name: form.name.trim(),
      category: form.category,
      level: form.level,
      proficiency: editingSkill?.proficiency ?? 0,
      icon: getSkillIconKey(form.name) || null,
      sort_order: Number(form.sort_order),
      is_visible: form.is_visible,
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingSkill) {
        const { data, error } = await supabase
          .from("portfolio_skills")
          .update(skillData)
          .eq("id", editingSkill.id)
          .select()
          .single();

        if (error) throw error;

        setSkills((prev) =>
          prev
            .map((skill) =>
              skill.id === editingSkill.id
                ? (data as Skill)
                : skill
            )
            .sort((a, b) => a.sort_order - b.sort_order)
        );

        setMessage("Skill updated successfully!");
      } else {
        const { data, error } = await supabase
          .from("portfolio_skills")
          .insert(skillData)
          .select()
          .single();

        if (error) throw error;

        setSkills((prev) =>
          [...prev, data as Skill].sort(
            (a, b) => a.sort_order - b.sort_order
          )
        );

        setSearch("");
        setActiveCategory("all");
        setMessage("Skill added successfully!");
      }

      setIsModalOpen(false);
      setEditingSkill(null);
      setForm(initialForm);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Skill
  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError("");
    setMessage("");

    try {
      const { error } = await supabase
        .from("portfolio_skills")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setSkills((prev) =>
        prev.filter((skill) => skill.id !== id)
      );

      setMessage("Skill deleted successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete skill. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Toggle Visibility
  const toggleVisibility = async (skill: Skill) => {
    setError("");
    setMessage("");

    const newVisibility = !skill.is_visible;

    const { error } = await supabase
      .from("portfolio_skills")
      .update({
        is_visible: newVisibility,
        updated_at: new Date().toISOString(),
      })
      .eq("id", skill.id);

    if (error) {
      setError(error.message);
      return;
    }

    setSkills((prev) =>
      prev.map((item) =>
        item.id === skill.id
          ? { ...item, is_visible: newVisibility }
          : item
      )
    );

    setMessage(
      newVisibility
        ? "Skill is now visible."
        : "Skill is now hidden."
    );
  };

  const getCategoryLabel = (category: SkillCategory) =>
    categories.find((item) => item.value === category)?.label || category;

  const getCategoryIcon = (category: SkillCategory) =>
    categories.find((item) => item.value === category)?.icon || Code2;

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-gray-400">
        <div className="rounded-2xl border border-purple-500/20 bg-purple-500/10 p-5">
          <Loader2 size={32} className="animate-spin text-purple-300" />
        </div>
        <p className="text-sm">Loading Skills Management...</p>
      </div>
    );
  }

  const PreviewIcon = skillIcons[form.icon] || Code2;

  return (
    <div className="min-w-0 space-y-7 overflow-hidden text-white">
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-sm text-purple-300">
            <Sparkles size={16} />
            Portfolio Management
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Skills Management
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Manage your technical skills and display them on your portfolio.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 py-3 text-sm font-semibold shadow-lg shadow-purple-900/30 transition hover:scale-[1.02] hover:opacity-90"
        >
          <Plus size={18} />
          Add New Skill
        </button>
      </div>

      {/* Success Message */}
      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-300">
          <CheckCircle2 size={17} className="shrink-0" />
          <span className="min-w-0 break-words">{message}</span>
          <button onClick={() => setMessage("")} className="ml-auto shrink-0">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && !isModalOpen && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <AlertCircle size={17} className="shrink-0" />
          <span className="min-w-0 break-all">{error}</span>
          <button onClick={() => setError("")} className="ml-auto shrink-0">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Skills",
            value: totalSkills,
            icon: Layers,
            color: "from-purple-500 to-indigo-500",
          },
          {
            label: "Visible Skills",
            value: visibleSkills,
            icon: Eye,
            color: "from-blue-500 to-cyan-500",
          },
          {
            label: "Hidden Skills",
            value: hiddenSkills,
            icon: EyeOff,
            color: "from-pink-500 to-purple-500",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">{stat.label}</p>
                  <h2 className="mt-2 text-3xl font-bold">{stat.value}</h2>
                </div>

                <div className={`rounded-xl bg-gradient-to-br ${stat.color} p-3`}>
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Category Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {categories.map((category) => {
          const Icon = category.icon;
          const count = skills.filter(
            (skill) => skill.category === category.value
          ).length;

          return (
            <button
              key={category.value}
              onClick={() => setActiveCategory(category.value)}
              className={`min-w-0 rounded-xl border p-4 text-left transition ${
                activeCategory === category.value
                  ? "border-purple-500/50 bg-purple-500/10"
                  : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Icon size={20} className="shrink-0 text-purple-300" />
                <span className="text-xl font-bold">{count}</span>
              </div>
              <p className="mt-3 break-words text-xs text-gray-400">
                {category.label}
              </p>
            </button>
          );
        })}
      </div>

      {/* Search & Filter */}
      <div className="flex min-w-0 flex-col gap-3 lg:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills..."
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500/50"
          />
        </div>

        <select
          value={activeCategory}
          onChange={(e) =>
            setActiveCategory(e.target.value as SkillCategory | "all")
          }
          className="min-w-0 rounded-xl border border-white/10 bg-[#17142b] px-4 py-3 text-sm text-white outline-none focus:border-purple-500/50"
        >
          <option value="all">All Categories</option>
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
      </div>

      {/* Skills List */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-semibold">All Skills</h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredSkills.length} skills found
            </p>
          </div>

          <span className="max-w-full break-words rounded-lg bg-purple-500/10 px-3 py-1.5 text-xs text-purple-300">
            {activeCategory === "all"
              ? "All Categories"
              : getCategoryLabel(activeCategory)}
          </span>
        </div>

        {filteredSkills.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-purple-500/10 p-4">
              <Code2 size={30} className="text-purple-300" />
            </div>
            <h3 className="mt-4 font-semibold">No Skills Found</h3>
            <p className="mt-2 text-sm text-gray-500">
              Add a new skill or change your search filter.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07]">
            {filteredSkills.map((skill) => {
              const Icon =
                skillIcons[getSkillIconKey(skill.name)] ||
                getCategoryIcon(skill.category);

              return (
                <div
                  key={skill.id}
                  className="flex min-w-0 flex-col gap-4 overflow-hidden p-5 transition hover:bg-white/[0.025] sm:flex-row sm:items-center"
                >
                  <div className="flex w-full min-w-0 flex-1 items-center gap-4">
                    {/* Automatic Brand Icon */}
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-purple-500/20 bg-gradient-to-br from-purple-500/20 to-blue-500/20 text-purple-200">
                      <Icon size={25} />
                    </div>

                    <div className="min-w-0 flex-1 overflow-hidden">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <h3 className="min-w-0 break-words font-semibold">
                          {skill.name}
                        </h3>

                        {!skill.is_visible && (
                          <span className="shrink-0 rounded-md bg-yellow-500/10 px-2 py-1 text-[10px] text-yellow-300">
                            Hidden
                          </span>
                        )}
                      </div>

                      <p className="mt-1 break-words text-xs text-gray-500">
                        {getCategoryLabel(skill.category)}
                      </p>

                      <span
                        className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                          skill.level === "experienced"
                            ? "border-green-400/20 bg-green-500/10 text-green-300"
                            : skill.level === "intermediate"
                              ? "border-blue-400/20 bg-blue-500/10 text-blue-300"
                              : "border-yellow-400/20 bg-yellow-500/10 text-yellow-300"
                        }`}
                      >
                        {levelOptions.find(
                          (item) => item.value === skill.level
                        )?.label || "Learning"}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-3 sm:w-auto sm:justify-end">
                    <span className="shrink-0 text-xs text-gray-500">
                      Order: {skill.sort_order}
                    </span>

                    <button
                      onClick={() => toggleVisibility(skill)}
                      title={skill.is_visible ? "Hide skill" : "Show skill"}
                      className="shrink-0 rounded-lg border border-white/10 p-2.5 text-gray-400 transition hover:border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                    >
                      {skill.is_visible ? <Eye size={17} /> : <EyeOff size={17} />}
                    </button>

                    <button
                      onClick={() => openEditModal(skill)}
                      title="Edit skill"
                      className="shrink-0 rounded-lg border border-white/10 p-2.5 text-gray-400 transition hover:border-purple-500/30 hover:bg-purple-500/10 hover:text-purple-300"
                    >
                      <Pencil size={17} />
                    </button>

                    {/* Shadcn Delete Confirmation */}
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <button
                            type="button"
                            disabled={deletingId === skill.id}
                            title="Delete skill"
                            className="shrink-0 rounded-lg border border-white/10 p-2.5 text-gray-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
                          >
                            {deletingId === skill.id ? (
                              <Loader2 size={17} className="animate-spin" />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        }
                      />

                      <AlertDialogContent size="sm">
                        <AlertDialogHeader>
                          <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
                            <Trash2 />
                          </AlertDialogMedia>

                          <AlertDialogTitle>
                            Delete Skill?
                          </AlertDialogTitle>

                          <AlertDialogDescription>
                            Are you sure you want to delete{" "}
                            <span className="font-semibold text-foreground">
                              {skill.name}
                            </span>
                            ? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>

                        <AlertDialogFooter>
                          <AlertDialogCancel variant="outline">
                            Cancel
                          </AlertDialogCancel>

                          <AlertDialogAction
                            variant="destructive"
                            disabled={deletingId === skill.id}
                            onClick={() => handleDelete(skill.id)}
                          >
                            {deletingId === skill.id ? (
                              <>
                                <Loader2
                                  size={16}
                                  className="mr-2 animate-spin"
                                />
                                Deleting...
                              </>
                            ) : (
                              "Delete"
                            )}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#17142b] shadow-2xl shadow-black/50">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold">
                  {editingSkill ? "Edit Skill" : "Add New Skill"}
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Enter your skill information below.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <span className="break-all">{error}</span>
                </div>
              )}

              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Skill Name *
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value;

                    setForm((prev) => ({
                      ...prev,
                      name,
                      icon: getSkillIconKey(name),
                    }));
                  }}
                  placeholder="Example: React.js"
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500/50"
                />
              </div>

              {/* Automatic Icon Preview */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Automatic Skill Icon
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-purple-300">
                    <PreviewIcon size={27} />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      {form.icon
                        ? `${form.icon} Icon`
                        : "Default Category Icon"}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {form.icon
                        ? "Icon detected automatically from skill name."
                        : "No matching brand icon found. A category icon will be used."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Category *
                </label>

                <select
                  value={form.category}
                  onChange={(e) =>
                    updateForm("category", e.target.value as SkillCategory)
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#211d3b] px-4 py-3 text-sm text-white outline-none focus:border-purple-500/50"
                >
                  {categories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Skill Level */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Skill Level *
                </label>

                <select
                  value={form.level}
                  onChange={(e) =>
                    updateForm("level", e.target.value as SkillLevel)
                  }
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#211d3b] px-4 py-3 text-sm text-white outline-none focus:border-purple-500/50"
                >
                  {levelOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort Order */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Sort Order
                </label>

                <input
                  type="number"
                  min="0"
                  value={form.sort_order}
                  onChange={(e) =>
                    updateForm("sort_order", Number(e.target.value))
                  }
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-purple-500/50"
                />
              </div>

              {/* Visibility */}
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div>
                  <p className="text-sm font-medium">Show on Portfolio</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Make this skill visible on your public website.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={form.is_visible}
                  onChange={(e) =>
                    updateForm("is_visible", e.target.checked)
                  }
                  className="h-5 w-5 accent-purple-500"
                />
              </label>

              {/* Buttons */}
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-sm font-semibold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      {editingSkill ? "Update Skill" : "Save Skill"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
