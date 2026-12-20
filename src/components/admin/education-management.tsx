
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createBrowserClient } from "@supabase/ssr";

import {
  GraduationCap,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  Save,
  Loader2,
  CalendarDays,
  Building2,
  BookOpen,
  AlertCircle,
} from "lucide-react";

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

type Language = "en" | "bn" | "ar";

type EducationTranslation = {
  degree: string;
  institution: string;
  description: string;
};

type EducationTranslations = {
  en: EducationTranslation;
  bn: EducationTranslation;
  ar: EducationTranslation;
};

type Education = {
  id: string;
  degree: string;
  institution: string;
  description: string | null;
  translations: EducationTranslations;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  is_visible: boolean;
  sort_order: number;
};

type EducationForm = {
  translations: EducationTranslations;
  start_date: string;
  end_date: string;
  is_current: boolean;
  is_visible: boolean;
  sort_order: number;
};

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

const emptyTranslation: EducationTranslation = {
  degree: "",
  institution: "",
  description: "",
};

const initialForm: EducationForm = {
  translations: {
    en: { ...emptyTranslation },
    bn: { ...emptyTranslation },
    ar: { ...emptyTranslation },
  },
  start_date: "",
  end_date: "",
  is_current: false,
  is_visible: true,
  sort_order: 0,
};

const languageLabels: Record<Language, string> = {
  en: "English",
  bn: "বাংলা",
  ar: "العربية",
};

const normalizeTranslations = (
  translations: Partial<EducationTranslations> | null,
  education?: Education
): EducationTranslations => ({
  en: {
    degree: translations?.en?.degree || education?.degree || "",
    institution:
      translations?.en?.institution || education?.institution || "",
    description:
      translations?.en?.description || education?.description || "",
  },
  bn: {
    degree: translations?.bn?.degree || "",
    institution: translations?.bn?.institution || "",
    description: translations?.bn?.description || "",
  },
  ar: {
    degree: translations?.ar?.degree || "",
    institution: translations?.ar?.institution || "",
    description: translations?.ar?.description || "",
  },
});

export default function EducationManagement() {
  const [educations, setEducations] = useState<Education[]>([]);
  const [form, setForm] = useState<EducationForm>(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [activeLanguage, setActiveLanguage] =
    useState<Language>("en");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load Education
  const fetchEducations = async () => {
    const { data, error: fetchError } = await supabase
      .from("portfolio_education")
      .select("*")
      .order("sort_order", { ascending: true });

    if (fetchError) {
      console.error("Education Load Error:", fetchError.message);
      setError(fetchError.message);
    } else {
      setError("");

      setEducations(
        (data || []).map((item) => ({
          ...item,
          translations: normalizeTranslations(
            item.translations,
            item as Education
          ),
        })) as Education[]
      );
    }

    setLoading(false);
  };

  // Initial Loading
  useEffect(() => {
    let isMounted = true;

    const loadEducations = async () => {
      const { data, error: fetchError } = await supabase
        .from("portfolio_education")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!isMounted) return;

      if (fetchError) {
        console.error("Education Load Error:", fetchError.message);
        setError(fetchError.message);
      } else {
        setError("");

        setEducations(
          (data || []).map((item) => ({
            ...item,
            translations: normalizeTranslations(
              item.translations,
              item as Education
            ),
          })) as Education[]
        );
      }

      setLoading(false);
    };

    void loadEducations();

    return () => {
      isMounted = false;
    };
  }, []);

  // Update Translation
  const updateTranslation = (
    field: keyof EducationTranslation,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      translations: {
        ...previous.translations,
        [activeLanguage]: {
          ...previous.translations[activeLanguage],
          [field]: value,
        },
      },
    }));
  };

  // Open Add Form
  const handleAdd = () => {
    setEditingId(null);
    setForm({
      ...initialForm,
      translations: {
        en: { ...emptyTranslation },
        bn: { ...emptyTranslation },
        ar: { ...emptyTranslation },
      },
      sort_order: educations.length + 1,
    });

    setActiveLanguage("en");
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Open Edit Form
  const handleEdit = (education: Education) => {
    setEditingId(education.id);

    setForm({
      translations: normalizeTranslations(
        education.translations,
        education
      ),
      start_date: education.start_date || "",
      end_date: education.end_date || "",
      is_current: education.is_current,
      is_visible: education.is_visible,
      sort_order: education.sort_order,
    });

    setActiveLanguage("en");
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Save Education
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (saving) return;

    const english = form.translations.en;

    if (!english.degree.trim() || !english.institution.trim()) {
      setActiveLanguage("en");
      setError("English Degree and Institution are required.");
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    const translations = {
      en: {
        degree: form.translations.en.degree.trim(),
        institution: form.translations.en.institution.trim(),
        description: form.translations.en.description.trim(),
      },
      bn: {
        degree: form.translations.bn.degree.trim(),
        institution: form.translations.bn.institution.trim(),
        description: form.translations.bn.description.trim(),
      },
      ar: {
        degree: form.translations.ar.degree.trim(),
        institution: form.translations.ar.institution.trim(),
        description: form.translations.ar.description.trim(),
      },
    };

    const payload = {
      degree: translations.en.degree,
      institution: translations.en.institution,
      description: translations.en.description || null,
      translations,
      start_date: form.start_date || null,
      end_date: form.is_current ? null : form.end_date || null,
      is_current: form.is_current,
      is_visible: form.is_visible,
      sort_order: Number(form.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    try {
      const result = editingId
        ? await supabase
            .from("portfolio_education")
            .update(payload)
            .eq("id", editingId)
            .select("*")
            .single()
        : await supabase
            .from("portfolio_education")
            .insert(payload)
            .select("*")
            .single();

      if (result.error) {
        throw result.error;
      }

      if (!result.data) {
        throw new Error("Education data was not returned.");
      }

      const savedEducation = {
        ...result.data,
        translations: normalizeTranslations(
          result.data.translations,
          result.data as Education
        ),
      } as Education;

      // Update List Immediately
      setEducations((previous) => {
        const updated = editingId
          ? previous.map((item) =>
              item.id === savedEducation.id
                ? savedEducation
                : item
            )
          : [...previous, savedEducation];

        return updated.sort(
          (a, b) => a.sort_order - b.sort_order
        );
      });

      setMessage(
        editingId
          ? "Education updated successfully!"
          : "Education added successfully!"
      );

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);
      setActiveLanguage("en");
      setSearch("");
    } catch (err) {
      console.error("Education Save Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Education
  const handleDelete = async (id: string) => {
    if (deletingId) return;

    setDeletingId(id);
    setMessage("");
    setError("");

    try {
      const { error: deleteError } = await supabase
        .from("portfolio_education")
        .delete()
        .eq("id", id);

      if (deleteError) {
        throw deleteError;
      }

      // Remove From List Immediately
      setEducations((previous) =>
        previous.filter((item) => item.id !== id)
      );

      setMessage("Education deleted successfully!");
    } catch (err) {
      console.error("Education Delete Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete education."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Toggle Visibility
  const handleVisibility = async (
    id: string,
    currentVisibility: boolean
  ) => {
    setError("");
    setMessage("");

    const newVisibility = !currentVisibility;

    const { error: updateError } = await supabase
      .from("portfolio_education")
      .update({
        is_visible: newVisibility,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setEducations((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, is_visible: newVisibility }
          : item
      )
    );

    setMessage(
      newVisibility
        ? "Education is now visible on Homepage."
        : "Education is now hidden from Homepage."
    );
  };

  // Search All Languages
  const filteredEducations = educations.filter((education) => {
    const searchText = search.toLowerCase();

    const allTranslations = Object.values(
      education.translations
    );

    return allTranslations.some(
      (translation) =>
        translation.degree.toLowerCase().includes(searchText) ||
        translation.institution.toLowerCase().includes(searchText)
    );
  });

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500";

  const currentTranslation = form.translations[activeLanguage];

  return (
    <div className="space-y-6 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <GraduationCap className="text-purple-400" size={26} />
            Education Management
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Manage your educational background in multiple languages.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 py-3 text-sm font-semibold transition hover:opacity-90"
        >
          <Plus size={18} />
          Add Education
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Total Education</p>
            <GraduationCap className="text-purple-400" />
          </div>

          <h3 className="mt-3 text-3xl font-bold">
            {educations.length}
          </h3>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Visible</p>
            <Eye className="text-green-400" />
          </div>

          <h3 className="mt-3 text-3xl font-bold">
            {educations.filter((item) => item.is_visible).length}
          </h3>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">
              Currently Studying
            </p>
            <BookOpen className="text-blue-400" />
          </div>

          <h3 className="mt-3 text-3xl font-bold">
            {educations.filter((item) => item.is_current).length}
          </h3>
        </div>
      </div>

      {/* Success Message */}
      {message && (
        <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-300">
          {message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span className="break-all">{error}</span>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          size={18}
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search degree or institution..."
          className={`${inputClass} pl-11`}
        />
      </div>

      {/* Education List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2
            className="animate-spin text-purple-400"
            size={32}
          />
        </div>
      ) : filteredEducations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 py-16 text-center">
          <GraduationCap
            className="mx-auto mb-3 text-gray-500"
            size={40}
          />

          <h3 className="font-semibold text-gray-300">
            No Education Found
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Add your educational background to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredEducations.map((education) => {
            const english = education.translations.en;

            return (
              <div
                key={education.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-purple-500/30"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-500/10">
                      <GraduationCap
                        className="text-purple-400"
                        size={25}
                      />
                    </div>

                    <div>
                      <h3 className="font-semibold text-white">
                        {english.degree || education.degree}
                      </h3>

                      <p className="mt-1 flex items-center gap-2 text-sm text-gray-400">
                        <Building2 size={15} />
                        {english.institution || education.institution}
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                        <CalendarDays size={14} />
                        {education.start_date || "Not specified"}
                        {" — "}
                        {education.is_current
                          ? "Currently Studying"
                          : education.end_date || "Not specified"}
                      </p>

                      {english.description && (
                        <p className="mt-3 text-sm leading-6 text-gray-400">
                          {english.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            education.is_visible
                              ? "bg-green-500/10 text-green-400"
                              : "bg-gray-500/10 text-gray-400"
                          }`}
                        >
                          {education.is_visible ? "Visible" : "Hidden"}
                        </span>

                        {education.is_current && (
                          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                            Currently Studying
                          </span>
                        )}

                        {(["en", "bn", "ar"] as Language[]).map(
                          (lang) => {
                            const translated =
                              education.translations[lang];

                            const completed =
                              translated.degree.trim() &&
                              translated.institution.trim();

                            return (
                              <span
                                key={lang}
                                className={`rounded-full px-3 py-1 text-xs ${
                                  completed
                                    ? "bg-purple-500/10 text-purple-300"
                                    : "bg-white/5 text-gray-500"
                                }`}
                              >
                                {lang.toUpperCase()}{" "}
                                {completed ? "✓" : "Incomplete"}
                              </span>
                            );
                          }
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 sm:self-start">
                    <button
                      type="button"
                      onClick={() =>
                        handleVisibility(
                          education.id,
                          education.is_visible
                        )
                      }
                      title="Toggle Visibility"
                      className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
                    >
                      {education.is_visible ? (
                        <Eye size={17} />
                      ) : (
                        <EyeOff size={17} />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(education)}
                      title="Edit"
                      className="rounded-lg border border-white/10 p-2 text-blue-400 transition hover:bg-blue-500/10"
                    >
                      <Pencil size={17} />
                    </button>

                    {/* Delete Confirmation */}
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <button
                            type="button"
                            disabled={deletingId === education.id}
                            title="Delete"
                            className="rounded-lg border border-white/10 p-2 text-red-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingId === education.id ? (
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
                            Delete Education?
                          </AlertDialogTitle>

                          <AlertDialogDescription>
                            Are you sure you want to delete{" "}
                            <span className="font-semibold text-white">
                              {education.translations.en.degree ||
                                education.degree}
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
                            disabled={deletingId === education.id}
                            onClick={() =>
                              void handleDelete(education.id)
                            }
                          >
                            {deletingId === education.id
                              ? "Deleting..."
                              : "Delete"}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#111225] p-6 shadow-2xl">
            {/* Form Header */}
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold">
                  {editingId ? "Edit Education" : "Add Education"}
                </h3>

                <p className="mt-1 text-sm text-gray-400">
                  Add information in English, Bengali and Arabic.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Language Tabs */}
              <div>
                <label className="mb-3 block text-sm font-medium text-gray-300">
                  Select Language
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {(["en", "bn", "ar"] as Language[]).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setActiveLanguage(lang)}
                      className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                        activeLanguage === lang
                          ? "border-purple-500 bg-purple-500/15 text-purple-300"
                          : "border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
                      }`}
                    >
                      {languageLabels[lang]}
                    </button>
                  ))}
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  English Degree and Institution are required. Other
                  languages are optional.
                </p>
              </div>

              {/* Degree */}
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Degree / Qualification
                  {activeLanguage === "en" && " *"}
                </label>

                <input
                  type="text"
                  required={activeLanguage === "en"}
                  dir={activeLanguage === "ar" ? "rtl" : "ltr"}
                  value={currentTranslation.degree}
                  onChange={(e) =>
                    updateTranslation("degree", e.target.value)
                  }
                  placeholder={
                    activeLanguage === "en"
                      ? "e.g. Bachelor of Science"
                      : activeLanguage === "bn"
                        ? "যেমন: বিজ্ঞানে স্নাতক"
                        : "مثال: بكالوريوس العلوم"
                  }
                  className={inputClass}
                />
              </div>

              {/* Institution */}
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Institution
                  {activeLanguage === "en" && " *"}
                </label>

                <input
                  type="text"
                  required={activeLanguage === "en"}
                  dir={activeLanguage === "ar" ? "rtl" : "ltr"}
                  value={currentTranslation.institution}
                  onChange={(e) =>
                    updateTranslation("institution", e.target.value)
                  }
                  placeholder={
                    activeLanguage === "en"
                      ? "e.g. University Name"
                      : activeLanguage === "bn"
                        ? "যেমন: বিশ্ববিদ্যালয়ের নাম"
                        : "مثال: اسم الجامعة"
                  }
                  className={inputClass}
                />
              </div>

              {/* Dates */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Start Date
                  </label>

                  <input
                    type="date"
                    value={form.start_date}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        start_date: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    End Date
                  </label>

                  <input
                    type="date"
                    disabled={form.is_current}
                    value={form.end_date}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        end_date: e.target.value,
                      })
                    }
                    className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-40`}
                  />
                </div>
              </div>

              {/* Currently Studying */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
                <input
                  type="checkbox"
                  checked={form.is_current}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      is_current: e.target.checked,
                      end_date: "",
                    })
                  }
                  className="h-4 w-4 accent-purple-500"
                />

                <span className="text-sm text-gray-300">
                  I am currently studying here
                </span>
              </label>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Description
                </label>

                <textarea
                  rows={4}
                  dir={activeLanguage === "ar" ? "rtl" : "ltr"}
                  value={currentTranslation.description}
                  onChange={(e) =>
                    updateTranslation("description", e.target.value)
                  }
                  placeholder={
                    activeLanguage === "en"
                      ? "Write a short description..."
                      : activeLanguage === "bn"
                        ? "সংক্ষিপ্ত বিবরণ লিখুন..."
                        : "اكتب وصفاً مختصراً..."
                  }
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* Sort Order */}
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Sort Order
                </label>

                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sort_order: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />

                <p className="mt-1 text-xs text-gray-500">
                  Lower numbers appear first.
                </p>
              </div>

              {/* Visibility */}
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={form.is_visible}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      is_visible: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-purple-500"
                />

                <span className="text-sm text-gray-300">
                  Show this education on Homepage
                </span>
              </label>

              {/* Buttons */}
              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-sm font-semibold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2
                      className="animate-spin"
                      size={17}
                    />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Education"
                      : "Save Education"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
