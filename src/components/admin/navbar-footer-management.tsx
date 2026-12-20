
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Globe,
  Menu,
  PanelsTopLeft,
  Save,
  RefreshCw,
  Globe2,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  FaGithub,
  FaLinkedin,
  FaFacebookF,
} from "react-icons/fa";

import { createClient } from "@/lib/supabase/client";

type Language = "en" | "bn" | "ar";

type NavigationLink = {
  key: string;
  label: string;
  href: string;
};

type NavigationData = {
  brandName: string;
  brandRole: string;
  talk: string;
  links: NavigationLink[];
};

type FooterSocials = {
  github: string;
  linkedin: string;
  facebook: string;
  website: string;
};

type NavigationTranslations = Record<Language, NavigationData>;

type FooterTranslations = Record<Language, FooterSocials>;

const languages: { code: Language; label: string }[] = [
  { code: "en", label: "English" },
  { code: "bn", label: "বাংলা" },
  { code: "ar", label: "العربية" },
];

const defaultNavigation: NavigationTranslations = {
  en: {
    brandName: "",
    brandRole: "",
    talk: "Let's Talk",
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
    links: [
      { key: "home", label: "হোম", href: "#home" },
      { key: "about", label: "সম্পর্কে", href: "#about" },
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
    links: [
      { key: "home", label: "الرئيسية", href: "#home" },
      { key: "about", label: "من أنا", href: "#about" },
      { key: "skills", label: "المهارات", href: "#skills" },
      { key: "projects", label: "المشاريع", href: "#projects" },
      { key: "education", label: "التعليم", href: "#education" },
      { key: "contact", label: "اتصل بي", href: "#contact" },
    ],
  },
};

const defaultFooter: FooterTranslations = {
  en: { github: "", linkedin: "", facebook: "", website: "" },
  bn: { github: "", linkedin: "", facebook: "", website: "" },
  ar: { github: "", linkedin: "", facebook: "", website: "" },
};

export default function NavbarFooterManagement() {
  const [supabase] = useState(() => createClient());

  const [activeTab, setActiveTab] = useState<"navbar" | "footer">("navbar");
  const [activeLanguage, setActiveLanguage] =
    useState<Language>("en");

  const [navigationData, setNavigationData] =
    useState<NavigationTranslations>(defaultNavigation);

  const [footerData, setFooterData] =
    useState<FooterTranslations>(defaultFooter);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load Navbar and Footer Data
  const loadData = useCallback(async () => {
    const [navigationResult, contactResult] = await Promise.all([
      supabase
        .from("portfolio_content")
        .select("translations")
        .eq("section_key", "navigation")
        .maybeSingle(),

      supabase
        .from("portfolio_content")
        .select("translations")
        .eq("section_key", "contact")
        .maybeSingle(),
    ]);

    if (navigationResult.error) {
      throw navigationResult.error;
    }

    if (contactResult.error) {
      throw contactResult.error;
    }

    const savedNavigation =
      navigationResult.data?.translations as
        | Partial<NavigationTranslations>
        | null;

    const savedFooter =
      contactResult.data?.translations as
        | Record<Language, { socials?: Partial<FooterSocials> }>
        | null;

    const mergedNavigation: NavigationTranslations = {
      en: {
        ...defaultNavigation.en,
        ...savedNavigation?.en,
        links: savedNavigation?.en?.links?.length
          ? savedNavigation.en.links
          : defaultNavigation.en.links,
      },
      bn: {
        ...defaultNavigation.bn,
        ...savedNavigation?.bn,
        links: savedNavigation?.bn?.links?.length
          ? savedNavigation.bn.links
          : defaultNavigation.bn.links,
      },
      ar: {
        ...defaultNavigation.ar,
        ...savedNavigation?.ar,
        links: savedNavigation?.ar?.links?.length
          ? savedNavigation.ar.links
          : defaultNavigation.ar.links,
      },
    };

    const mergedFooter: FooterTranslations = {
      en: { ...defaultFooter.en, ...savedFooter?.en?.socials },
      bn: { ...defaultFooter.bn, ...savedFooter?.bn?.socials },
      ar: { ...defaultFooter.ar, ...savedFooter?.ar?.socials },
    };

    setNavigationData(mergedNavigation);
    setFooterData(mergedFooter);
  }, [supabase]);

  // Initial Data Loading
  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        await loadData();
      } catch (err) {
        console.error("Navbar/Footer fetch error:", err);

        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load Navbar and Footer data."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [loadData]);

  // Refresh Data
  const handleRefresh = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await loadData();
    } catch (err) {
      console.error("Navbar/Footer refresh error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to refresh settings."
      );
    } finally {
      setLoading(false);
    }
  };

  // Update Navbar Field
  const updateNavigationField = (
    field: "brandName" | "brandRole" | "talk",
    value: string
  ) => {
    setNavigationData((prev) => ({
      ...prev,
      [activeLanguage]: {
        ...prev[activeLanguage],
        [field]: value,
      },
    }));
  };

  // Update Menu Item
  const updateMenuItem = (
    index: number,
    field: "label" | "href",
    value: string
  ) => {
    setNavigationData((prev) => ({
      ...prev,
      [activeLanguage]: {
        ...prev[activeLanguage],
        links: prev[activeLanguage].links.map((link, i) =>
          i === index ? { ...link, [field]: value } : link
        ),
      },
    }));
  };

  // Update Footer Social Link
  const updateFooterField = (
    field: keyof FooterSocials,
    value: string
  ) => {
    setFooterData((prev) => ({
      ...prev,
      [activeLanguage]: {
        ...prev[activeLanguage],
        [field]: value,
      },
    }));
  };

  // Save Navbar and Footer
  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { data: contactRow, error: contactFetchError } =
        await supabase
          .from("portfolio_content")
          .select("translations")
          .eq("section_key", "contact")
          .maybeSingle();

      if (contactFetchError) {
        throw contactFetchError;
      }

      const existingContact = (contactRow?.translations ?? {}) as Record<
        Language,
        Record<string, unknown>
      >;

      const updatedContact = {
        en: {
          ...existingContact.en,
          socials: footerData.en,
        },
        bn: {
          ...existingContact.bn,
          socials: footerData.bn,
        },
        ar: {
          ...existingContact.ar,
          socials: footerData.ar,
        },
      };

      const [navigationSave, footerSave] = await Promise.all([
        supabase.from("portfolio_content").upsert(
          {
            section_key: "navigation",
            translations: navigationData,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "section_key" }
        ),

        supabase.from("portfolio_content").upsert(
          {
            section_key: "contact",
            translations: updatedContact,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "section_key" }
        ),
      ]);

      if (navigationSave.error) {
        throw navigationSave.error;
      }

      if (footerSave.error) {
        throw footerSave.error;
      }

      setSuccess("Navbar and Footer settings saved successfully.");
    } catch (err) {
      console.error("Navbar/Footer save error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const currentNavigation = navigationData[activeLanguage];
  const currentFooter = footerData[activeLanguage];

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-purple-300">
            Website Configuration
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            Navbar & Footer Management
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            Manage your website navigation and footer social links.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading || saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-300 transition hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Main Tabs */}
      <div className="flex gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-1.5">
        <button
          onClick={() => setActiveTab("navbar")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition ${
            activeTab === "navbar"
              ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white"
              : "text-gray-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Menu size={17} />
          Navbar
        </button>

        <button
          onClick={() => setActiveTab("footer")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition ${
            activeTab === "footer"
              ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white"
              : "text-gray-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <PanelsTopLeft size={17} />
          Footer
        </button>
      </div>

      {/* Language Tabs */}
      <div className="flex flex-wrap gap-2">
        {languages.map((language) => (
          <button
            key={language.code}
            onClick={() => {
              setActiveLanguage(language.code);
              setSuccess("");
              setError("");
            }}
            className={`rounded-xl border px-5 py-2.5 text-sm transition ${
              activeLanguage === language.code
                ? "border-purple-400/40 bg-purple-500/15 text-purple-200"
                : "border-white/10 bg-white/[0.03] text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            {language.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
          <div className="text-center">
            <Loader2
              size={30}
              className="mx-auto animate-spin text-purple-400"
            />
            <p className="mt-3 text-sm text-gray-400">
              Loading settings...
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Navbar Content */}
          {activeTab === "navbar" ? (
            <div className="space-y-6">
              {/* Brand Settings */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-xl border border-purple-400/20 bg-purple-500/10 p-3 text-purple-300">
                    <Globe size={20} />
                  </div>

                  <div>
                    <h3 className="font-semibold">Brand Settings</h3>
                    <p className="text-xs text-gray-500">
                      Customize your Navbar brand information.
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Brand Name
                    </label>

                    <input
                      value={currentNavigation.brandName}
                      onChange={(e) =>
                        updateNavigationField("brandName", e.target.value)
                      }
                      placeholder="Your Name"
                      className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Brand Role
                    </label>

                    <input
                      value={currentNavigation.brandRole}
                      onChange={(e) =>
                        updateNavigationField("brandRole", e.target.value)
                      }
                      placeholder="Frontend Web Developer"
                      className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/50"
                    />
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-xl border border-blue-400/20 bg-blue-500/10 p-3 text-blue-300">
                    <Menu size={20} />
                  </div>

                  <div>
                    <h3 className="font-semibold">Menu Items</h3>
                    <p className="text-xs text-gray-500">
                      Edit your navigation labels and section links.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {currentNavigation.links.map((link, index) => (
                    <div
                      key={link.key}
                      className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4 md:grid-cols-2"
                    >
                      <div>
                        <label className="mb-2 block text-xs text-gray-400">
                          Menu Label
                        </label>

                        <input
                          value={link.label}
                          onChange={(e) =>
                            updateMenuItem(index, "label", e.target.value)
                          }
                          placeholder="Menu name"
                          className="w-full rounded-lg border border-white/10 bg-[#080B18] px-3 py-2.5 text-sm outline-none focus:border-purple-400/50"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs text-gray-400">
                          Section URL
                        </label>

                        <input
                          value={link.href}
                          onChange={(e) =>
                            updateMenuItem(index, "href", e.target.value)
                          }
                          placeholder="#home"
                          className="w-full rounded-lg border border-white/10 bg-[#080B18] px-3 py-2.5 text-sm outline-none focus:border-purple-400/50"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contact Button */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-6">
                <h3 className="mb-4 font-semibold">Contact Button</h3>

                <label className="mb-2 block text-sm text-gray-300">
                  Button Text
                </label>

                <input
                  value={currentNavigation.talk}
                  onChange={(e) =>
                    updateNavigationField("talk", e.target.value)
                  }
                  placeholder="Let's Talk"
                  className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-sm outline-none focus:border-purple-400/50"
                />
              </div>
            </div>
          ) : (
            /* Footer Content */
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl border border-purple-400/20 bg-purple-500/10 p-3 text-purple-300">
                  <Globe2 size={20} />
                </div>

                <div>
                  <h3 className="font-semibold">Footer Social Links</h3>
                  <p className="text-xs text-gray-500">
                    Manage your social media and website URLs.
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {/* GitHub */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
                    <FaGithub size={19} className="text-white" />
                    GitHub
                  </label>

                  <input
                    type="url"
                    value={currentFooter.github}
                    onChange={(e) =>
                      updateFooterField("github", e.target.value)
                    }
                    placeholder="https://github.com/username"
                    className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-sm outline-none focus:border-purple-400/50"
                  />
                </div>

                {/* LinkedIn */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
                    <FaLinkedin size={19} className="text-[#0A66C2]" />
                    LinkedIn
                  </label>

                  <input
                    type="url"
                    value={currentFooter.linkedin}
                    onChange={(e) =>
                      updateFooterField("linkedin", e.target.value)
                    }
                    placeholder="https://linkedin.com/in/username"
                    className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-sm outline-none focus:border-purple-400/50"
                  />
                </div>

                {/* Facebook */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
                    <FaFacebookF size={19} className="text-[#1877F2]" />
                    Facebook
                  </label>

                  <input
                    type="url"
                    value={currentFooter.facebook}
                    onChange={(e) =>
                      updateFooterField("facebook", e.target.value)
                    }
                    placeholder="https://facebook.com/username"
                    className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-sm outline-none focus:border-purple-400/50"
                  />
                </div>

                {/* Personal Website */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm text-gray-300">
                    <Globe2 size={18} />
                    Personal Website
                  </label>

                  <input
                    type="url"
                    value={currentFooter.website}
                    onChange={(e) =>
                      updateFooterField("website", e.target.value)
                    }
                    placeholder="https://yourwebsite.com"
                    className="w-full rounded-xl border border-white/10 bg-[#080B18] px-4 py-3 text-sm outline-none focus:border-purple-400/50"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="flex items-start gap-3 rounded-xl border border-green-400/20 bg-green-500/10 p-4 text-sm text-green-300">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              {success}
            </div>
          )}

          {/* Save Button */}
          <div className="flex justify-end border-t border-white/10 pt-5">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-900/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
