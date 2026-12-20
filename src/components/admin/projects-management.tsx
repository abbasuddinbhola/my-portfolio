
"use client";

import { useEffect, useMemo, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  Eye,
  EyeOff,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertCircle,
  FolderKanban,
  Star,
  Globe,
} from "lucide-react";

import { FaGithub } from "react-icons/fa";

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

// Supabase Client
const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

// Types
type Locale = "en" | "bn" | "ar";

type ProjectChallenge = {
  problem: string;
  solution: string;
};

type ProjectTranslation = {
  title: string;
  description: string;
  overview: string;
  features: string[];
  challenges: ProjectChallenge[];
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
  created_at: string;
};

type ProjectForm = {
  slug: string;
  category: string;
  translations: Record<Locale, ProjectTranslation>;
  technologies: string;
  images: string;
  github_url: string;
  live_url: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
};

// Create Slug From English Title
const createSlug = (value: string) => {
  return value
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// Empty Translation
const emptyTranslation: ProjectTranslation = {
  title: "",
  description: "",
  overview: "",
  features: [],
  challenges: [],
};

// Initial Form
const initialForm: ProjectForm = {
  slug: "",
  category: "React",
  translations: {
    en: { ...emptyTranslation },
    bn: { ...emptyTranslation },
    ar: { ...emptyTranslation },
  },
  technologies: "",
  images: "",
  github_url: "",
  live_url: "",
  featured: false,
  published: false,
  sort_order: 0,
};

// Language Options
const languages: {
  value: Locale;
  label: string;
}[] = [
  { value: "en", label: "English" },
  { value: "bn", label: "বাংলা" },
  { value: "ar", label: "العربية" },
];

// Categories
const categories = ["React", "Next.js"];

// Normalize Database Data
const normalizeProject = (project: Project): Project => ({
  ...project,
  translations: {
    en: {
      ...emptyTranslation,
      ...(project.translations?.en || {}),
    },
    bn: {
      ...emptyTranslation,
      ...(project.translations?.bn || {}),
    },
    ar: {
      ...emptyTranslation,
      ...(project.translations?.ar || {}),
    },
  },
  technologies: project.technologies || [],
  images: project.images || [],
});

// Sort Projects
const sortProjects = (projects: Project[]) => {
  return [...projects].sort((a, b) => {
    if (a.sort_order !== b.sort_order) {
      return a.sort_order - b.sort_order;
    }

    return (
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
    );
  });
};

// Component
export default function ProjectsManagement() {
  const [projects, setProjects] = useState<Project[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] =
    useState<Project | null>(null);

  const [activeLanguage, setActiveLanguage] =
    useState<Locale>("en");

  const [form, setForm] = useState<ProjectForm>(initialForm);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch Projects
  const fetchProjects = async () => {
    const { data, error } = await supabase
      .from("portfolio_projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setProjects([]);
    } else {
      setError("");
      setProjects(
        sortProjects(
          ((data || []) as Project[]).map(normalizeProject)
        )
      );
    }

    setLoading(false);
  };

  // Initial Loading
  useEffect(() => {
    let isActive = true;

    const loadProjects = async () => {
      const { data, error } = await supabase
        .from("portfolio_projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (!isActive) return;

      if (error) {
        setError(error.message);
        setProjects([]);
      } else {
        setError("");
        setProjects(
          sortProjects(
            ((data || []) as Project[]).map(normalizeProject)
          )
        );
      }

      setLoading(false);
    };

    void loadProjects();

    return () => {
      isActive = false;
    };
  }, []);

  // Filter Projects
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const title = project.translations.en.title || "";

      const matchesSearch =
        title.toLowerCase().includes(search.toLowerCase()) ||
        project.slug.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === "all" ||
        project.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [projects, search, activeCategory]);

  // Statistics
  const totalProjects = projects.length;

  const publishedProjects = projects.filter(
    (project) => project.published
  ).length;

  const draftProjects = totalProjects - publishedProjects;

  const featuredProjects = projects.filter(
    (project) => project.featured
  ).length;

  // Open Add Modal
  const openAddModal = () => {
    setEditingProject(null);

    setForm({
      ...initialForm,
      translations: {
        en: { ...emptyTranslation },
        bn: { ...emptyTranslation },
        ar: { ...emptyTranslation },
      },
      sort_order: projects.length + 1,
    });

    setActiveLanguage("en");
    setMessage("");
    setError("");
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (project: Project) => {
    setEditingProject(project);

    setForm({
      slug: project.slug,
      category: project.category,
      translations: {
        en: { ...project.translations.en },
        bn: { ...project.translations.bn },
        ar: { ...project.translations.ar },
      },
      technologies: project.technologies.join("\n"),
      images: project.images.join("\n"),
      github_url: project.github_url || "",
      live_url: project.live_url || "",
      featured: project.featured,
      published: project.published,
      sort_order: project.sort_order,
    });

    setActiveLanguage("en");
    setMessage("");
    setError("");
    setIsModalOpen(true);
  };

  // Close Modal
  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingProject(null);
    setForm(initialForm);
    setError("");
  };

  // Update Basic Form
  const updateForm = <K extends keyof ProjectForm>(
    key: K,
    value: ProjectForm[K]
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Update Translation
  const updateTranslation = (
    key: keyof ProjectTranslation,
    value: string | string[] | ProjectChallenge[]
  ) => {
    setForm((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [activeLanguage]: {
          ...prev.translations[activeLanguage],
          [key]: value,
        },
      },
    }));
  };

  // Add / Update Project
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (saving) return;

    const projectSlug = form.slug.trim().toLowerCase();

    // Validate Slug
    if (!projectSlug) {
      setError("Please enter a project slug.");
      return;
    }

    const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

    if (!slugPattern.test(projectSlug)) {
      setError(
        "Invalid slug! Use only English letters, numbers and hyphens. Do not enter a website URL."
      );
      return;
    }

    // Validate Titles
    const hasTitles = languages.every((language) =>
      form.translations[language.value].title.trim()
    );

    if (!hasTitles) {
      setError("Please enter project titles in all languages.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const translations = {
        en: {
          ...form.translations.en,
          features: form.translations.en.features.filter(
            (item) => item.trim()
          ),
          challenges: form.translations.en.challenges.filter(
            (item) => item.problem.trim() || item.solution.trim()
          ),
        },
        bn: {
          ...form.translations.bn,
          features: form.translations.bn.features.filter(
            (item) => item.trim()
          ),
          challenges: form.translations.bn.challenges.filter(
            (item) => item.problem.trim() || item.solution.trim()
          ),
        },
        ar: {
          ...form.translations.ar,
          features: form.translations.ar.features.filter(
            (item) => item.trim()
          ),
          challenges: form.translations.ar.challenges.filter(
            (item) => item.problem.trim() || item.solution.trim()
          ),
        },
      };

      const projectData = {
        slug: projectSlug,
        category: form.category,
        translations,
        technologies: form.technologies
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        images: form.images
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        github_url: form.github_url.trim() || null,
        live_url: form.live_url.trim() || null,
        featured: form.featured,
        published: form.published,
        sort_order: Number(form.sort_order),
        updated_at: new Date().toISOString(),
      };

      // Save Project and Return Database Row
      const result = editingProject
        ? await supabase
            .from("portfolio_projects")
            .update(projectData)
            .eq("id", editingProject.id)
            .select("*")
            .single()
        : await supabase
            .from("portfolio_projects")
            .insert(projectData)
            .select("*")
            .single();

      if (result.error) {
        throw result.error;
      }

      if (!result.data) {
        throw new Error(
          "Project data was not returned from the database."
        );
      }

      // Normalize Saved Project
      const savedProject = normalizeProject(
        result.data as Project
      );

      // Update Dashboard List Immediately
      setProjects((prev) => {
        const updatedProjects = editingProject
          ? prev.map((project) =>
              project.id === savedProject.id
                ? savedProject
                : project
            )
          : [...prev, savedProject];

        return sortProjects(updatedProjects);
      });

      // Reset Search and Category Filter
      setSearch("");
      setActiveCategory("all");

      // Success Message
      setMessage(
        editingProject
          ? "Project updated successfully!"
          : "Project added successfully!"
      );

      // Close Modal
      setIsModalOpen(false);
      setEditingProject(null);
      setForm(initialForm);
      setActiveLanguage("en");
    } catch (err) {
      console.error("Project save error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Project
  const handleDelete = async (id: string) => {
    if (deletingId) return;

    setDeletingId(id);
    setError("");
    setMessage("");

    try {
      const { error } = await supabase
        .from("portfolio_projects")
        .delete()
        .eq("id", id);

      if (error) {
        throw error;
      }

      setProjects((prev) =>
        prev.filter((project) => project.id !== id)
      );

      setMessage("Project deleted successfully!");
    } catch (err) {
      console.error("Project delete error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete project. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Toggle Published / Featured
  const toggleProjectStatus = async (
    project: Project,
    field: "published" | "featured"
  ) => {
    const newValue = !project[field];

    setError("");
    setMessage("");

    const { error } = await supabase
      .from("portfolio_projects")
      .update({
        [field]: newValue,
        updated_at: new Date().toISOString(),
      })
      .eq("id", project.id);

    if (error) {
      setError(error.message);
      return;
    }

    setProjects((prev) =>
      prev.map((item) =>
        item.id === project.id
          ? { ...item, [field]: newValue }
          : item
      )
    );

    setMessage(
      field === "published"
        ? newValue
          ? "Project published successfully."
          : "Project moved to draft."
        : newValue
          ? "Project marked as featured."
          : "Featured status removed."
    );
  };

  // Active Translation
  const translation = form.translations[activeLanguage];

  return (
    <div className="space-y-7 text-white">

      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-purple-300">
            <Sparkles size={16} />
            Portfolio Management
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Projects Management
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Manage your portfolio projects and showcase your work.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 py-3 text-sm font-semibold shadow-lg shadow-purple-900/30 transition hover:scale-[1.02] hover:opacity-90"
        >
          <Plus size={18} />
          Add New Project
        </button>
      </div>

      {/* Success Message */}
      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-300">
          <CheckCircle2 size={17} />
          {message}

          <button
            onClick={() => setMessage("")}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && !isModalOpen && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <AlertCircle size={17} />
          <span className="break-all">{error}</span>

          <button
            onClick={() => setError("")}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Projects",
            value: totalProjects,
            icon: Layers,
            color: "from-purple-500 to-indigo-500",
          },
          {
            label: "Published Projects",
            value: publishedProjects,
            icon: Eye,
            color: "from-blue-500 to-cyan-500",
          },
          {
            label: "Draft Projects",
            value: draftProjects,
            icon: EyeOff,
            color: "from-pink-500 to-purple-500",
          },
          {
            label: "Featured Projects",
            value: featuredProjects,
            icon: Star,
            color: "from-amber-500 to-orange-500",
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
                  <p className="text-sm text-gray-400">
                    {stat.label}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold">
                    {stat.value}
                  </h2>
                </div>

                <div
                  className={`rounded-xl bg-gradient-to-br ${stat.color} p-3`}
                >
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Category Summary */}
      <div className="grid grid-cols-2 gap-3">
        {categories.map((category) => {
          const count = projects.filter(
            (project) => project.category === category
          ).length;

          return (
            <button
              key={category}
              onClick={() =>
                setActiveCategory(
                  activeCategory === category ? "all" : category
                )
              }
              className={`rounded-xl border p-4 text-left transition ${
                activeCategory === category
                  ? "border-purple-500/50 bg-purple-500/10"
                  : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
              }`}
            >
              <div className="flex items-center justify-between">
                <FolderKanban
                  size={20}
                  className="text-purple-300"
                />

                <span className="text-xl font-bold">
                  {count}
                </span>
              </div>

              <p className="mt-3 text-xs text-gray-400">
                {category}
              </p>
            </button>
          );
        })}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-gray-500 focus:border-purple-500/50"
          />
        </div>

        <select
          value={activeCategory}
          onChange={(e) => setActiveCategory(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#17142b] px-4 py-3 text-sm text-white outline-none focus:border-purple-500/50"
        >
          <option value="all">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Projects List */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">

        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-semibold">All Projects</h2>

            <p className="mt-1 text-xs text-gray-500">
              {filteredProjects.length} projects found
            </p>
          </div>

          <span className="rounded-lg bg-purple-500/10 px-3 py-1.5 text-xs text-purple-300">
            {activeCategory === "all"
              ? "All Categories"
              : activeCategory}
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-gray-400">
            <Loader2 className="animate-spin" size={20} />
            Loading projects...
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-purple-500/10 p-4">
              <FolderKanban
                size={30}
                className="text-purple-300"
              />
            </div>

            <h3 className="mt-4 font-semibold">
              No Projects Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Add a new project or change your search filter.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07]">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="flex flex-col gap-4 p-5 transition hover:bg-white/[0.025] sm:flex-row sm:items-center"
              >
                {/* Project Information */}
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  {project.images[0] ? (
                    <img
                      src={project.images[0]}
                      alt={project.translations.en.title}
                      className="h-16 w-20 shrink-0 rounded-xl border border-white/10 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-purple-500/10">
                      <FolderKanban
                        size={25}
                        className="text-purple-300"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">
                        {project.translations.en.title ||
                          project.slug}
                      </h3>

                      {project.featured && (
                        <span className="flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-1 text-[10px] text-amber-300">
                          <Star size={11} />
                          Featured
                        </span>
                      )}

                      {!project.published && (
                        <span className="rounded-md bg-yellow-500/10 px-2 py-1 text-[10px] text-yellow-300">
                          Draft
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-gray-500">
                      {project.category} · /{project.slug}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {project.technologies
                        .slice(0, 4)
                        .map((technology) => (
                          <span
                            key={technology}
                            className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] text-gray-400"
                          >
                            {technology}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <span className="mr-2 text-xs text-gray-500">
                    Order: {project.sort_order}
                  </span>

                  <button
                    onClick={() =>
                      toggleProjectStatus(project, "published")
                    }
                    title={
                      project.published
                        ? "Unpublish project"
                        : "Publish project"
                    }
                    className="rounded-lg border border-white/10 p-2.5 text-gray-400 transition hover:border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300"
                  >
                    {project.published ? (
                      <Eye size={17} />
                    ) : (
                      <EyeOff size={17} />
                    )}
                  </button>

                  <button
                    onClick={() =>
                      toggleProjectStatus(project, "featured")
                    }
                    title={
                      project.featured
                        ? "Remove featured"
                        : "Mark as featured"
                    }
                    className="rounded-lg border border-white/10 p-2.5 text-gray-400 transition hover:border-amber-500/30 hover:bg-amber-500/10 hover:text-amber-300"
                  >
                    <Star
                      size={17}
                      className={
                        project.featured
                          ? "fill-amber-400 text-amber-400"
                          : ""
                      }
                    />
                  </button>

                  <button
                    onClick={() => openEditModal(project)}
                    title="Edit project"
                    className="rounded-lg border border-white/10 p-2.5 text-gray-400 transition hover:border-purple-500/30 hover:bg-purple-500/10 hover:text-purple-300"
                  >
                    <Pencil size={17} />
                  </button>

                  {/* Delete Confirmation */}
                  <AlertDialog>
                    <AlertDialogTrigger
                      render={
                        <button
                          type="button"
                          disabled={deletingId !== null}
                          title="Delete project"
                          className="rounded-lg border border-white/10 p-2.5 text-gray-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === project.id ? (
                            <Loader2
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      }
                    />

                    <AlertDialogContent size="sm">
                      <AlertDialogHeader>
                        <AlertDialogMedia>
                          <Trash2 className="text-red-500" />
                        </AlertDialogMedia>

                        <AlertDialogTitle>
                          Delete Project?
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                          Are you sure you want to delete{" "}
                          <span className="font-semibold text-white">
                            {project.translations.en.title ||
                              project.slug}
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
                          onClick={() => handleDelete(project.id)}
                        >
                          Delete Project
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-[#17142b] shadow-2xl shadow-black/50">

            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#17142b] px-6 py-5">
              <div>
                <h2 className="text-lg font-bold">
                  {editingProject
                    ? "Edit Project"
                    : "Add New Project"}
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  Enter your project information below.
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
            <form
              onSubmit={handleSubmit}
              className="space-y-6 p-6"
            >
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0"
                  />
                  <span className="break-all">{error}</span>
                </div>
              )}

              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 font-semibold text-purple-300">
                  <FolderKanban size={18} />
                  Basic Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Project Slug *
                    </label>

                    <input
                      value={form.slug}
                      onChange={(e) =>
                        updateForm("slug", e.target.value)
                      }
                      placeholder="example: e-commerce"
                      required
                      pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      title="Use only lowercase English letters, numbers and hyphens."
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                    />

                    <p className="mt-1 text-xs text-gray-500">
                      Auto-generated from English title. You can also edit it manually.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Category *
                    </label>

                    <select
                      value={form.category}
                      onChange={(e) =>
                        updateForm("category", e.target.value)
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#211d3b] px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Sort Order
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={form.sort_order}
                    onChange={(e) =>
                      updateForm(
                        "sort_order",
                        Number(e.target.value)
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                  />
                </div>
              </div>

              {/* Translation Section */}
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-purple-300">
                    Project Translations
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Add project content in all three languages.
                  </p>
                </div>

                {/* Language Tabs */}
                <div className="flex flex-wrap gap-2">
                  {languages.map((language) => (
                    <button
                      key={language.value}
                      type="button"
                      onClick={() =>
                        setActiveLanguage(language.value)
                      }
                      className={`rounded-xl border px-4 py-2.5 text-sm transition ${
                        activeLanguage === language.value
                          ? "border-purple-500/50 bg-purple-500/20 text-purple-200"
                          : "border-white/10 bg-white/[0.03] text-gray-400 hover:bg-white/[0.06]"
                      }`}
                    >
                      {language.label}
                    </button>
                  ))}
                </div>

                {/* Active Language Fields */}
                <div className="space-y-4 rounded-xl border border-white/10 bg-white/[0.025] p-4">
                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Project Title *
                    </label>

                    <input
                      value={translation.title}
                      onChange={(e) => {
                        const title = e.target.value;

                        updateTranslation("title", title);

                        if (
                          activeLanguage === "en" &&
                          !editingProject
                        ) {
                          updateForm("slug", createSlug(title));
                        }
                      }}
                      placeholder="Project title"
                      required
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Short Description
                    </label>

                    <textarea
                      rows={3}
                      value={translation.description}
                      onChange={(e) =>
                        updateTranslation(
                          "description",
                          e.target.value
                        )
                      }
                      placeholder="Short project description..."
                      className="w-full resize-y rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Project Overview
                    </label>

                    <textarea
                      rows={4}
                      value={translation.overview}
                      onChange={(e) =>
                        updateTranslation(
                          "overview",
                          e.target.value
                        )
                      }
                      placeholder="Write project overview..."
                      className="w-full resize-y rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                    />
                  </div>

                  {/* Features */}
                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Project Features
                    </label>

                    <textarea
                      rows={4}
                      value={translation.features.join("\n")}
                      onChange={(e) =>
                        updateTranslation(
                          "features",
                          e.target.value.split("\n")
                        )
                      }
                      placeholder={"Responsive Design\nUser Authentication\nShopping Cart"}
                      className="w-full resize-y rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                    />

                    <p className="mt-1 text-xs text-gray-500">
                      Write one feature per line.
                    </p>
                  </div>

                  {/* Challenges */}
                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Project Challenges & Solutions
                    </label>

                    <div className="space-y-3">
                      {translation.challenges.map(
                        (challenge, index) => (
                          <div
                            key={index}
                            className="space-y-3 rounded-xl border border-white/10 bg-white/[0.025] p-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-purple-300">
                                Challenge {index + 1}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  updateTranslation(
                                    "challenges",
                                    translation.challenges.filter(
                                      (_, i) => i !== index
                                    )
                                  )
                                }
                                className="rounded-lg p-1.5 text-gray-500 hover:bg-red-500/10 hover:text-red-300"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>

                            <input
                              value={challenge.problem}
                              onChange={(e) => {
                                const updated = [
                                  ...translation.challenges,
                                ];

                                updated[index] = {
                                  ...updated[index],
                                  problem: e.target.value,
                                };

                                updateTranslation(
                                  "challenges",
                                  updated
                                );
                              }}
                              placeholder="Problem / Challenge"
                              className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm outline-none focus:border-purple-500/50"
                            />

                            <textarea
                              rows={2}
                              value={challenge.solution}
                              onChange={(e) => {
                                const updated = [
                                  ...translation.challenges,
                                ];

                                updated[index] = {
                                  ...updated[index],
                                  solution: e.target.value,
                                };

                                updateTranslation(
                                  "challenges",
                                  updated
                                );
                              }}
                              placeholder="How did you solve it?"
                              className="w-full resize-y rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm outline-none focus:border-purple-500/50"
                            />
                          </div>
                        )
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          updateTranslation("challenges", [
                            ...translation.challenges,
                            { problem: "", solution: "" },
                          ])
                        }
                        className="flex items-center gap-2 rounded-lg border border-dashed border-purple-500/30 px-4 py-2.5 text-sm text-purple-300 transition hover:bg-purple-500/10"
                      >
                        <Plus size={16} />
                        Add Challenge
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Technologies & Images */}
              <div className="space-y-4">
                <h3 className="font-semibold text-purple-300">
                  Technologies & Images
                </h3>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Technologies
                  </label>

                  <textarea
                    rows={4}
                    value={form.technologies}
                    onChange={(e) =>
                      updateForm("technologies", e.target.value)
                    }
                    placeholder={"Next.js\nTypeScript\nTailwind CSS\nSupabase"}
                    className="w-full resize-y rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    Write one technology per line.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Project Image URLs
                  </label>

                  <textarea
                    rows={4}
                    value={form.images}
                    onChange={(e) =>
                      updateForm("images", e.target.value)
                    }
                    placeholder={"https://example.com/home.png\nhttps://example.com/details.png"}
                    className="w-full resize-y rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    Write one image URL per line.
                  </p>
                </div>
              </div>

              {/* Links */}
              <div className="space-y-4">
                <h3 className="font-semibold text-purple-300">
                  Project Links
                </h3>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
                    <FaGithub size={17} />
                    GitHub URL
                  </label>

                  <input
                    type="url"
                    value={form.github_url}
                    onChange={(e) =>
                      updateForm("github_url", e.target.value)
                    }
                    placeholder="https://github.com/username/project"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
                    <Globe size={16} />
                    Live Website URL
                  </label>

                  <input
                    type="url"
                    value={form.live_url}
                    onChange={(e) =>
                      updateForm("live_url", e.target.value)
                    }
                    placeholder="https://example.com"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                  />
                </div>
              </div>

              {/* Project Settings */}
              <div className="space-y-3">
                <h3 className="font-semibold text-purple-300">
                  Project Settings
                </h3>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div>
                    <p className="text-sm font-medium">
                      Featured Project
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Mark this project as featured.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      updateForm("featured", e.target.checked)
                    }
                    className="h-5 w-5 accent-purple-500"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div>
                    <p className="text-sm font-medium">
                      Publish Project
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Show this project on your public portfolio.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) =>
                      updateForm("published", e.target.checked)
                    }
                    className="h-5 w-5 accent-purple-500"
                  />
                </label>
              </div>

              {/* Form Buttons */}
              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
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
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      {editingProject
                        ? "Update Project"
                        : "Save Project"}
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
