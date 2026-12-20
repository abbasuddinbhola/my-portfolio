
"use client";

import { useEffect, useState } from "react";
import {
  Globe,
  Search,
  Settings,
  Save,
  RefreshCw,
  Image as ImageIcon,
  ExternalLink,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Language = "en" | "bn" | "ar";

type SeoData = {
  title: string;
  description: string;
  keywords: string;
  og_title: string;
  og_description: string;
  og_image: string;
};

type SettingsData = {
  site_name: string;
  site_url: string;
  default_language: Language;
  search_indexing: boolean;
  maintenance_mode: boolean;
  favicon: string;
};

type SeoTranslations = Record<Language, SeoData> & {
  settings: SettingsData;
};

const DEFAULT_OG_IMAGE = "/images/abbasuddin.logo.png";

const languages: { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "bn", label: "বাংলা" },
  { value: "ar", label: "العربية" },
];

const emptySeo: SeoData = {
  title: "",
  description: "",
  keywords: "",
  og_title: "",
  og_description: "",
  og_image: DEFAULT_OG_IMAGE,
};

const emptySettings: SettingsData = {
  site_name: "",
  site_url: "",
  default_language: "en",
  search_indexing: true,
  maintenance_mode: false,
  favicon: "",
};

const initialData: SeoTranslations = {
  en: { ...emptySeo },
  bn: { ...emptySeo },
  ar: { ...emptySeo },
  settings: { ...emptySettings },
};

export default function SeoSettingsManagement() {
  const [activeTab, setActiveTab] = useState<"seo" | "settings">("seo");
  const [language, setLanguage] = useState<Language>("en");
  const [data, setData] = useState<SeoTranslations>(initialData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [imageError, setImageError] = useState(false);

  const [supabase] = useState(() => createClient());

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      const { data: result, error } = await supabase
        .from("portfolio_content")
        .select("translations")
        .eq("section_key", "seo")
        .maybeSingle();

      if (!isMounted) return;

      if (error) {
        setMessage(error.message);
      } else if (result?.translations) {
        const saved = result.translations as Partial<SeoTranslations>;

        setData({
          en: {
            ...emptySeo,
            ...saved.en,
            og_image: saved.en?.og_image || DEFAULT_OG_IMAGE,
          },
          bn: {
            ...emptySeo,
            ...saved.bn,
            og_image: saved.bn?.og_image || DEFAULT_OG_IMAGE,
          },
          ar: {
            ...emptySeo,
            ...saved.ar,
            og_image: saved.ar?.og_image || DEFAULT_OG_IMAGE,
          },
          settings: {
            ...emptySettings,
            ...saved.settings,
          },
        });
      }

      setLoading(false);
    }

    void loadData();

    return () => {
      isMounted = false;
    };
  }, [supabase]);

  const updateSeo = (field: keyof SeoData, value: string) => {
    setData((previous) => ({
      ...previous,
      [language]: {
        ...previous[language],
        [field]: value,
      },
    }));

    if (field === "og_image") {
      setImageError(false);
    }
  };

  const updateSettings = (
    field: keyof SettingsData,
    value: string | boolean,
  ) => {
    setData((previous) => ({
      ...previous,
      settings: {
        ...previous.settings,
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("portfolio_content")
      .upsert(
        {
          section_key: "seo",
          translations: data,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "section_key" },
      );

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Changes saved successfully!");
    }

    setSaving(false);
  };

  const handleRefresh = async () => {
    setLoading(true);
    setMessage("");

    const { data: result, error } = await supabase
      .from("portfolio_content")
      .select("translations")
      .eq("section_key", "seo")
      .maybeSingle();

    if (error) {
      setMessage(error.message);
    } else if (result?.translations) {
      const saved = result.translations as Partial<SeoTranslations>;

      setData({
        en: {
          ...emptySeo,
          ...saved.en,
          og_image: saved.en?.og_image || DEFAULT_OG_IMAGE,
        },
        bn: {
          ...emptySeo,
          ...saved.bn,
          og_image: saved.bn?.og_image || DEFAULT_OG_IMAGE,
        },
        ar: {
          ...emptySeo,
          ...saved.ar,
          og_image: saved.ar?.og_image || DEFAULT_OG_IMAGE,
        },
        settings: {
          ...emptySettings,
          ...saved.settings,
        },
      });
    }

    setLoading(false);
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500";

  const currentOgImage = data[language].og_image;

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center text-gray-400">
        Loading SEO Settings...
      </div>
    );
  }

  return (
    <div className="space-y-6 text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">SEO & Settings</h2>
          <p className="mt-1 text-sm text-gray-400">
            Manage your website SEO and general settings.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleRefresh}
            disabled={loading || saving}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm hover:bg-white/10"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 py-3 text-sm font-semibold disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-3 border-b border-white/10 pb-3">
        <button
          onClick={() => setActiveTab("seo")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm ${
            activeTab === "seo"
              ? "bg-purple-600 text-white"
              : "text-gray-400 hover:bg-white/5"
          }`}
        >
          <Search size={16} />
          SEO
        </button>

        <button
          onClick={() => setActiveTab("settings")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm ${
            activeTab === "settings"
              ? "bg-purple-600 text-white"
              : "text-gray-400 hover:bg-white/5"
          }`}
        >
          <Settings size={16} />
          General Settings
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-purple-500/20 bg-purple-500/10 p-4 text-sm text-purple-200">
          {message}
        </div>
      )}

      {/* SEO */}
      {activeTab === "seo" && (
        <div className="space-y-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          {/* Languages */}
          <div className="flex flex-wrap gap-2">
            {languages.map((item) => (
              <button
                key={item.value}
                onClick={() => setLanguage(item.value)}
                className={`rounded-lg px-4 py-2 text-sm ${
                  language === item.value
                    ? "bg-purple-600 text-white"
                    : "bg-white/5 text-gray-400"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Meta Title
              </label>
              <input
                className={inputClass}
                value={data[language].title}
                onChange={(e) => updateSeo("title", e.target.value)}
                placeholder="Enter website title"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Meta Description
              </label>
              <textarea
                rows={4}
                className={inputClass}
                value={data[language].description}
                onChange={(e) => updateSeo("description", e.target.value)}
                placeholder="Describe your website..."
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Meta Keywords
              </label>
              <input
                className={inputClass}
                value={data[language].keywords}
                onChange={(e) => updateSeo("keywords", e.target.value)}
                placeholder="frontend developer, portfolio, web developer"
              />
            </div>

            {/* Open Graph */}
            <div className="space-y-4 border-t border-white/10 pt-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <Globe size={18} className="text-purple-400" />
                Open Graph Settings
              </h3>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Open Graph Title
                </label>
                <input
                  className={inputClass}
                  value={data[language].og_title}
                  onChange={(e) => updateSeo("og_title", e.target.value)}
                  placeholder="Open Graph Title"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Open Graph Description
                </label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={data[language].og_description}
                  onChange={(e) =>
                    updateSeo("og_description", e.target.value)
                  }
                  placeholder="Open Graph Description"
                />
              </div>

              {/* OG Image URL */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
                  <ImageIcon size={16} />
                  Open Graph Image URL
                </label>

                <input
                  className={inputClass}
                  value={currentOgImage}
                  onChange={(e) => updateSeo("og_image", e.target.value)}
                  placeholder="/images/abbasuddin.logo.png"
                />

                <p className="mt-2 text-xs text-gray-500">
                  Recommended image size: 1200 × 630 pixels.
                </p>
              </div>

              {/* OG Image Preview */}
              <div className="overflow-hidden rounded-xl border border-white/10 bg-black/30">
                <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                  <ImageIcon size={16} className="text-purple-400" />
                  <span className="text-sm font-medium">
                    OG Image Preview
                  </span>
                </div>

                <div className="p-4">
                  {currentOgImage && !imageError ? (
                    <img
                      key={currentOgImage}
                      src={currentOgImage}
                      alt="Open Graph Preview"
                      onError={() => setImageError(true)}
                      onLoad={() => setImageError(false)}
                      className="mx-auto w-full max-w-xl rounded-lg object-contain"
                    />
                  ) : (
                    <div className="flex min-h-40 flex-col items-center justify-center gap-2 text-sm text-gray-400">
                      <ImageIcon size={30} />
                      Image could not be loaded.
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-3">
                  <span className="truncate text-xs text-gray-400">
                    {currentOgImage || "No image selected"}
                  </span>

                  {currentOgImage && (
                    <a
                      href={currentOgImage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300"
                    >
                      Open Image <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* General Settings */}
      {activeTab === "settings" && (
        <div className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Website Name
            </label>
            <input
              className={inputClass}
              value={data.settings.site_name}
              onChange={(e) => updateSettings("site_name", e.target.value)}
              placeholder="My Portfolio"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Website URL
            </label>
            <input
              className={inputClass}
              value={data.settings.site_url}
              onChange={(e) => updateSettings("site_url", e.target.value)}
              placeholder="https://example.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Default Language
            </label>
            <select
              className={inputClass}
              value={data.settings.default_language}
              onChange={(e) =>
                updateSettings(
                  "default_language",
                  e.target.value as Language,
                )
              }
            >
              {languages.map((item) => (
                <option
                  key={item.value}
                  value={item.value}
                  className="bg-slate-900"
                >
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Favicon URL
            </label>
            <input
              className={inputClass}
              value={data.settings.favicon}
              onChange={(e) => updateSettings("favicon", e.target.value)}
              placeholder="https://example.com/favicon.ico"
            />
            <p className="mt-2 text-xs text-gray-500">
              Your favicon is currently managed automatically by Next.js.
            </p>
          </div>

          <div className="space-y-4 border-t border-white/10 pt-5">
            <label className="flex items-center justify-between gap-4">
              <span>
                <span className="block text-sm font-medium">
                  Search Engine Indexing
                </span>
                <span className="text-xs text-gray-400">
                  Allow search engines to index your website.
                </span>
              </span>

              <input
                type="checkbox"
                checked={data.settings.search_indexing}
                onChange={(e) =>
                  updateSettings("search_indexing", e.target.checked)
                }
                className="size-5 accent-purple-600"
              />
            </label>

            <label className="flex items-center justify-between gap-4">
              <span>
                <span className="block text-sm font-medium">
                  Maintenance Mode
                </span>
                <span className="text-xs text-gray-400">
                  Enable maintenance mode for your website.
                </span>
              </span>

              <input
                type="checkbox"
                checked={data.settings.maintenance_mode}
                onChange={(e) =>
                  updateSettings("maintenance_mode", e.target.checked)
                }
                className="size-5 accent-purple-600"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
