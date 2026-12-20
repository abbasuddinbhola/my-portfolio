
"use client";

import { useCallback, useEffect, useState } from "react";
import { Save, RefreshCw, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Locale = "en" | "bn" | "ar";

type NavigationLink = {
  key: string;
  label: string;
  href: string;
};

type NavigationData = {
  brandName: string;
  brandRole: string;
  talk: string;
  talkHref: string;
  links: NavigationLink[];
};

type AllTranslations = Record<Locale, NavigationData>;

const defaultTranslations: AllTranslations = {
  en: {
    brandName: "",
    brandRole: "",
    talk: "Let's Talk",
    talkHref: "#contact",
    links: [
      { key: "home", label: "Home", href: "#home" },
      { key: "about", label: "About", href: "#about" },
      { key: "skills", label: "Skills", href: "#skills" },
      { key: "projects", label: "Projects", href: "#projects" },
      { key: "education", label: "Education", href: "#education" },
      { key: "contact", label: "Contact", href: "#contact" },
    ],
  },
  bn: {
    brandName: "",
    brandRole: "",
    talk: "যোগাযোগ করুন",
    talkHref: "#contact",
    links: [
      { key: "home", label: "হোম", href: "#home" },
      { key: "about", label: "আমার সম্পর্কে", href: "#about" },
      { key: "skills", label: "দক্ষতা", href: "#skills" },
      { key: "projects", label: "প্রজেক্ট", href: "#projects" },
      { key: "education", label: "শিক্ষা", href: "#education" },
      { key: "contact", label: "যোগাযোগ", href: "#contact" },
    ],
  },
  ar: {
    brandName: "",
    brandRole: "",
    talk: "تواصل معي",
    talkHref: "#contact",
    links: [
      { key: "home", label: "الرئيسية", href: "#home" },
      { key: "about", label: "عني", href: "#about" },
      { key: "skills", label: "المهارات", href: "#skills" },
      { key: "projects", label: "المشاريع", href: "#projects" },
      { key: "education", label: "التعليم", href: "#education" },
      { key: "contact", label: "اتصل بي", href: "#contact" },
    ],
  },
};

const languageTabs: { code: Locale; label: string }[] = [
  { code: "en", label: "English" },
  { code: "bn", label: "বাংলা" },
  { code: "ar", label: "العربية" },
];

export default function NavigationManagement() {
  const [supabase] = useState(() => createClient());

  const [activeLanguage, setActiveLanguage] = useState<Locale>("en");

  const [translations, setTranslations] =
    useState<AllTranslations>(defaultTranslations);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch Navigation Data
  const fetchNavigation = useCallback(async () => {
    const { data, error } = await supabase
      .from("portfolio_content")
      .select("translations")
      .eq("section_key", "navigation")
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (data?.translations) {
      const savedData = data.translations as Partial<AllTranslations>;

      setTranslations({
        en: {
          ...defaultTranslations.en,
          ...savedData.en,
          links:
            savedData.en?.links ?? defaultTranslations.en.links,
        },
        bn: {
          ...defaultTranslations.bn,
          ...savedData.bn,
          links:
            savedData.bn?.links ?? defaultTranslations.bn.links,
        },
        ar: {
          ...defaultTranslations.ar,
          ...savedData.ar,
          links:
            savedData.ar?.links ?? defaultTranslations.ar.links,
        },
      });
    }
  }, [supabase]);

  // Initial Data Loading
  useEffect(() => {
    let isMounted = true;

    const loadNavigation = async () => {
      try {
        await fetchNavigation();
      } catch (err) {
        console.error("Navigation fetch error:", err);

        if (isMounted) {
          setMessage("Failed to load navigation data.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadNavigation();

    return () => {
      isMounted = false;
    };
  }, [fetchNavigation]);

  // Refresh Navigation Data
  const handleRefresh = async () => {
    setLoading(true);
    setMessage("");

    try {
      await fetchNavigation();
      setMessage("Navigation data refreshed successfully!");
    } catch (err) {
      console.error("Navigation refresh error:", err);
      setMessage("Failed to refresh navigation data.");
    } finally {
      setLoading(false);
    }
  };

  // Update Brand and Button Fields
  const updateField = (
    field: "brandName" | "brandRole" | "talk" | "talkHref",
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

  // Update Menu Label or Link
  const updateLink = (
    index: number,
    field: "label" | "href",
    value: string
  ) => {
    setTranslations((previous) => ({
      ...previous,
      [activeLanguage]: {
        ...previous[activeLanguage],
        links: previous[activeLanguage].links.map((link, i) =>
          i === index ? { ...link, [field]: value } : link
        ),
      },
    }));
  };

  // Save Navigation Data
  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    try {
      const { error } = await supabase
        .from("portfolio_content")
        .upsert(
          {
            section_key: "navigation",
            translations,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "section_key",
          }
        );

      if (error) {
        throw error;
      }

      setMessage("Navigation settings saved successfully!");
    } catch (err) {
      console.error("Navigation save error:", err);
      setMessage("Failed to save navigation data.");
    } finally {
      setSaving(false);
    }
  };

  const currentData = translations[activeLanguage];

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="animate-spin text-purple-400" size={30} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Intro */}
      <div>
        <p className="text-sm text-purple-300">Website Navigation</p>

        <h2 className="mt-2 text-2xl font-bold">
          Navigation Management
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          Manage your Navbar logo, menu items and contact button.
        </p>
      </div>

      {/* Language Tabs */}
      <div className="flex flex-wrap gap-2">
        {languageTabs.map((language) => (
          <button
            key={language.code}
            type="button"
            onClick={() => {
              setActiveLanguage(language.code);
              setMessage("");
            }}
            className={`rounded-xl border px-5 py-2.5 text-sm font-medium transition ${
              activeLanguage === language.code
                ? "border-purple-400/30 bg-purple-500/20 text-purple-200"
                : "border-white/10 bg-white/[0.03] text-gray-400 hover:bg-white/[0.07] hover:text-white"
            }`}
          >
            {language.label}
          </button>
        ))}
      </div>

      {/* Brand Settings */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-6">
        <h3 className="mb-5 text-lg font-semibold">Brand Settings</h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Brand Name
            </label>

            <input
              value={currentData.brandName}
              onChange={(e) => updateField("brandName", e.target.value)}
              placeholder="Your Name"
              className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-sm text-white outline-none transition focus:border-purple-400/50"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Brand Role
            </label>

            <input
              value={currentData.brandRole}
              onChange={(e) => updateField("brandRole", e.target.value)}
              placeholder="Frontend Developer"
              className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-sm text-white outline-none transition focus:border-purple-400/50"
            />
          </div>
        </div>
      </div>

      {/* Menu Settings */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-6">
        <h3 className="mb-5 text-lg font-semibold">Menu Items</h3>

        <div className="space-y-4">
          {currentData.links.map((link, index) => (
            <div
              key={link.key}
              className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4 md:grid-cols-2"
            >
              <div>
                <label className="mb-2 block text-xs text-gray-500">
                  Menu Label
                </label>

                <input
                  value={link.label}
                  onChange={(e) =>
                    updateLink(index, "label", e.target.value)
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#080B18] px-3 py-2.5 text-sm text-white outline-none focus:border-purple-400/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs text-gray-500">
                  Navigation Link
                </label>

                <input
                  value={link.href}
                  onChange={(e) =>
                    updateLink(index, "href", e.target.value)
                  }
                  placeholder="#about"
                  className="w-full rounded-lg border border-white/10 bg-[#080B18] px-3 py-2.5 text-sm text-white outline-none focus:border-purple-400/50"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Button */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-6">
        <h3 className="mb-5 text-lg font-semibold">Contact Button</h3>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Button Text
            </label>

            <input
              value={currentData.talk}
              onChange={(e) => updateField("talk", e.target.value)}
              placeholder="Let's Talk"
              className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-sm text-white outline-none focus:border-purple-400/50"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Button Link
            </label>

            <input
              value={currentData.talkHref}
              onChange={(e) => updateField("talkHref", e.target.value)}
              placeholder="#contact"
              className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-sm text-white outline-none focus:border-purple-400/50"
            />
          </div>
        </div>
      </div>

      {/* Message */}
      {message && (
        <p
          className={`rounded-xl border px-4 py-3 text-sm ${
            message.includes("successfully")
              ? "border-green-400/20 bg-green-500/10 text-green-300"
              : "border-red-400/20 bg-red-500/10 text-red-300"
          }`}
        >
          {message}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || loading}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-900/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}

          {saving ? "Saving..." : "Save Navigation"}
        </button>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={saving || loading}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm text-gray-300 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <RefreshCw size={16} />
          )}

          Refresh
        </button>
      </div>
    </div>
  );
}
