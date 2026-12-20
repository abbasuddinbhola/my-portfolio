
"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Info, Save, Loader2, Languages } from "lucide-react";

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
  en: AboutContent;
  bn: AboutContent;
  ar: AboutContent;
};

const emptyContent: AboutContent = {
  label: "",
  heading: "",
  headingHighlight: "",
  description: "",
  introTitle: "",
  introHighlight: "",
  introDescription: "",
  introDetails: "",
  bottomText: "",

  focusResponsiveTitle: "",
  focusResponsiveDescription: "",
  focusUserExperienceTitle: "",
  focusUserExperienceDescription: "",
  focusProblemSolvingTitle: "",
  focusProblemSolvingDescription: "",

  highlightCleanDevelopmentTitle: "",
  highlightCleanDevelopmentDescription: "",
  highlightContinuousLearningTitle: "",
  highlightContinuousLearningDescription: "",
  highlightCareerFocusTitle: "",
  highlightCareerFocusDescription: "",
};

const initialTranslations: Translations = {
  en: { ...emptyContent },
  bn: { ...emptyContent },
  ar: { ...emptyContent },
};

type FieldKey = keyof AboutContent;

const fieldGroups: {
  title: string;
  fields: {
    key: FieldKey;
    label: string;
    placeholder: string;
    multiline?: boolean;
  }[];
}[] = [
  {
    title: "Section Heading",
    fields: [
      {
        key: "label",
        label: "Section Label",
        placeholder: "Example: ABOUT ME",
      },
      {
        key: "heading",
        label: "Main Heading",
        placeholder: "Example: My Development",
      },
      {
        key: "headingHighlight",
        label: "Heading Highlight",
        placeholder: "Example: Journey",
      },
      {
        key: "description",
        label: "Main Description",
        placeholder: "Write the main About description...",
        multiline: true,
      },
    ],
  },
  {
    title: "Introduction Card",
    fields: [
      {
        key: "introTitle",
        label: "Introduction Title",
        placeholder: "Example: Building Digital",
      },
      {
        key: "introHighlight",
        label: "Introduction Highlight",
        placeholder: "Example: Experiences",
      },
      {
        key: "introDescription",
        label: "Introduction Description",
        placeholder: "Write introduction...",
        multiline: true,
      },
      {
        key: "introDetails",
        label: "Introduction Details",
        placeholder: "Write additional details...",
        multiline: true,
      },
      {
        key: "bottomText",
        label: "Bottom Text",
        placeholder: "Example: Always learning and growing",
      },
    ],
  },
  {
    title: "Focus Area 01 — Responsive Design",
    fields: [
      {
        key: "focusResponsiveTitle",
        label: "Title",
        placeholder: "Responsive Design",
      },
      {
        key: "focusResponsiveDescription",
        label: "Description",
        placeholder: "Describe this focus area...",
        multiline: true,
      },
    ],
  },
  {
    title: "Focus Area 02 — User Experience",
    fields: [
      {
        key: "focusUserExperienceTitle",
        label: "Title",
        placeholder: "User Experience",
      },
      {
        key: "focusUserExperienceDescription",
        label: "Description",
        placeholder: "Describe this focus area...",
        multiline: true,
      },
    ],
  },
  {
    title: "Focus Area 03 — Problem Solving",
    fields: [
      {
        key: "focusProblemSolvingTitle",
        label: "Title",
        placeholder: "Problem Solving",
      },
      {
        key: "focusProblemSolvingDescription",
        label: "Description",
        placeholder: "Describe this focus area...",
        multiline: true,
      },
    ],
  },
  {
    title: "Highlight Card 01 — Clean Development",
    fields: [
      {
        key: "highlightCleanDevelopmentTitle",
        label: "Title",
        placeholder: "Clean Development",
      },
      {
        key: "highlightCleanDevelopmentDescription",
        label: "Description",
        placeholder: "Describe this highlight...",
        multiline: true,
      },
    ],
  },
  {
    title: "Highlight Card 02 — Continuous Learning",
    fields: [
      {
        key: "highlightContinuousLearningTitle",
        label: "Title",
        placeholder: "Continuous Learning",
      },
      {
        key: "highlightContinuousLearningDescription",
        label: "Description",
        placeholder: "Describe this highlight...",
        multiline: true,
      },
    ],
  },
  {
    title: "Highlight Card 03 — Career Focus",
    fields: [
      {
        key: "highlightCareerFocusTitle",
        label: "Title",
        placeholder: "Career Focus",
      },
      {
        key: "highlightCareerFocusDescription",
        label: "Description",
        placeholder: "Describe this highlight...",
        multiline: true,
      },
    ],
  },
];

const languages: {
  key: keyof Translations;
  label: string;
}[] = [
  { key: "en", label: "English" },
  { key: "bn", label: "বাংলা" },
  { key: "ar", label: "العربية" },
];

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export default function AboutManagement() {
  const [translations, setTranslations] =
    useState<Translations>(initialTranslations);

  const [activeLanguage, setActiveLanguage] =
    useState<keyof Translations>("en");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const getAboutContent = async () => {
      const { data, error } = await supabase
        .from("portfolio_content")
        .select("translations")
        .eq("section_key", "about")
        .maybeSingle();

      if (error) {
        console.error("About Load Error:", error.message);
        setMessage("Failed to load About content.");
        setIsError(true);
      } else if (data?.translations) {
        const saved = data.translations as Partial<Translations>;

        setTranslations({
          en: { ...emptyContent, ...saved.en },
          bn: { ...emptyContent, ...saved.bn },
          ar: { ...emptyContent, ...saved.ar },
        });
      }

      setLoading(false);
    };

    getAboutContent();
  }, []);

  const handleChange = (
    field: FieldKey,
    value: string
  ) => {
    setTranslations((previous) => ({
      ...previous,
      [activeLanguage]: {
        ...previous[activeLanguage],
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    setIsError(false);

    const { error } = await supabase
      .from("portfolio_content")
      .upsert(
        {
          section_key: "about",
          translations,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "section_key" }
      );

    if (error) {
      console.error("About Save Error:", error.message);
      setMessage(error.message);
      setIsError(true);
    } else {
      setMessage("About content saved successfully!");
    }

    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center text-gray-400">
        <Loader2 className="mr-2 animate-spin" size={20} />
        Loading About content...
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-purple-400/20 bg-purple-500/10 p-3 text-purple-300">
            <Info size={23} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white">
              About Management
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Manage your complete About section content.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Languages size={17} />
          <span>3 Languages</span>
        </div>
      </div>

      {/* Language Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-2">
        {languages.map((language) => (
          <button
            key={language.key}
            type="button"
            onClick={() => setActiveLanguage(language.key)}
            className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
              activeLanguage === language.key
                ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            {language.label}
          </button>
        ))}
      </div>

      {/* Content Fields */}
      <div className="space-y-6">
        {fieldGroups.map((group, groupIndex) => (
          <div
            key={group.title}
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl md:p-7"
          >
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/15 text-sm font-bold text-purple-300">
                {String(groupIndex + 1).padStart(2, "0")}
              </span>

              <h3 className="text-lg font-semibold text-purple-300">
                {group.title}
              </h3>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {group.fields.map((field) => (
                <div
                  key={field.key}
                  className={
                    field.multiline ? "md:col-span-2" : ""
                  }
                >
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    {field.label}
                  </label>

                  {field.multiline ? (
                    <textarea
                      value={translations[activeLanguage][field.key]}
                      onChange={(event) =>
                        handleChange(field.key, event.target.value)
                      }
                      rows={4}
                      placeholder={field.placeholder}
                      dir={activeLanguage === "ar" ? "rtl" : "ltr"}
                      className="w-full resize-y rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/50"
                    />
                  ) : (
                    <input
                      value={translations[activeLanguage][field.key]}
                      onChange={(event) =>
                        handleChange(field.key, event.target.value)
                      }
                      placeholder={field.placeholder}
                      dir={activeLanguage === "ar" ? "rtl" : "ltr"}
                      className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/50"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Save Message */}
      {message && (
        <p
          className={`rounded-xl border px-4 py-3 text-sm ${
            isError
              ? "border-red-400/20 bg-red-500/10 text-red-300"
              : "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          {message}
        </p>
      )}

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-7 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}

          {saving ? "Saving..." : "Save About Content"}
        </button>
      </div>
    </div>
  );
}
