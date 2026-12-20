
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Save,
  Loader2,
  RefreshCw,
} from "lucide-react";

import {
  FaGithub,
  FaLinkedin,
  FaFacebook,
  FaGlobe,
} from "react-icons/fa";

import { createClient } from "@/lib/supabase/client";

type Language = "en" | "bn" | "ar";

type ContactData = {
  email: string;
  phone: string;
  location: string;
  socials: {
    github: string;
    linkedin: string;
    facebook: string;
    website: string;
  };
};

type Translations = Record<Language, ContactData>;

// Default Social Links
const defaultContact: ContactData = {
  email: "",
  phone: "",
  location: "",
  socials: {
    github: "https://github.com/abbasuddinbhola",
    linkedin: "",
    facebook: "https://www.facebook.com/abbasuddin.dev",
    website: "",
  },
};

const emptyTranslations: Translations = {
  en: defaultContact,
  bn: defaultContact,
  ar: defaultContact,
};

const languages: { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "bn", label: "বাংলা" },
  { value: "ar", label: "العربية" },
];

export default function ContactManagement() {
  const supabase = useMemo(() => createClient(), []);

  const [activeLanguage, setActiveLanguage] =
    useState<Language>("en");

  const [translations, setTranslations] =
    useState<Translations>(emptyTranslations);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch Contact Information
  const fetchContact = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    const { data, error } = await supabase
      .from("portfolio_content")
      .select("translations")
      .eq("section_key", "contact")
      .maybeSingle();

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (data?.translations) {
      const saved = data.translations as Partial<Translations>;

      const getContact = (language: Language): ContactData => {
        const savedData = saved[language];

        return {
          email: savedData?.email || "",
          phone: savedData?.phone || "",
          location: savedData?.location || "",
          socials: {
            github:
              savedData?.socials?.github ||
              defaultContact.socials.github,

            linkedin:
              savedData?.socials?.linkedin || "",

            facebook:
              savedData?.socials?.facebook ||
              defaultContact.socials.facebook,

            website:
              savedData?.socials?.website || "",
          },
        };
      };

      setTranslations({
        en: getContact("en"),
        bn: getContact("bn"),
        ar: getContact("ar"),
      });
    } else {
      setTranslations(emptyTranslations);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    Promise.resolve().then(fetchContact);
  }, [fetchContact]);

  // Update Contact Fields
  const updateField = (
    field: keyof ContactData,
    value: string
  ) => {
    setTranslations((previous) => ({
      ...previous,
      [activeLanguage]: {
        ...previous[activeLanguage],
        [field]: value,
      },
    }));

    setSuccess("");
  };

  // Update Social Links
  const updateSocial = (
    field: keyof ContactData["socials"],
    value: string
  ) => {
    setTranslations((previous) => ({
      ...previous,
      [activeLanguage]: {
        ...previous[activeLanguage],
        socials: {
          ...previous[activeLanguage].socials,
          [field]: value,
        },
      },
    }));

    setSuccess("");
  };

  // Save Contact Information
  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    const { error } = await supabase
      .from("portfolio_content")
      .upsert(
        {
          section_key: "contact",
          translations,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "section_key",
        }
      );

    if (error) {
      setError(error.message);
    } else {
      setSuccess("Contact information saved successfully!");
    }

    setSaving(false);
  };

  const current = translations[activeLanguage];

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2 className="animate-spin text-purple-400" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-purple-300">
            Portfolio Content
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            Contact Management
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            Manage your contact information and social links.
          </p>
        </div>

        <button
          onClick={fetchContact}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-300 transition hover:bg-white/10"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Language Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-2">
        {languages.map((language) => (
          <button
            key={language.value}
            onClick={() => setActiveLanguage(language.value)}
            className={`rounded-xl px-5 py-2.5 text-sm font-medium transition ${
              activeLanguage === language.value
                ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-900/30"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            {language.label}
          </button>
        ))}
      </div>

      {/* Contact Information */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl md:p-7">
        <div className="mb-6">
          <h3 className="text-lg font-semibold">
            Contact Information
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Update your email, phone and location.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Email */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-300">
              <Mail size={16} className="text-purple-300" />
              Email Address
            </label>

            <input
              type="email"
              value={current.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="your@email.com"
              className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/50"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-300">
              <Phone size={16} className="text-purple-300" />
              Phone Number
            </label>

            <input
              type="tel"
              value={current.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="+8801XXXXXXXXX"
              className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/50"
            />
          </div>

          {/* Location */}
          <div className="md:col-span-2">
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-300">
              <MapPin size={16} className="text-purple-300" />
              Location / Address
            </label>

            <input
              type="text"
              value={current.location}
              onChange={(e) => updateField("location", e.target.value)}
              placeholder="Your location or address"
              className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/50"
            />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl md:p-7">
        <div className="mb-6">
          <h3 className="text-lg font-semibold">
            Social Media Links
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Add your social media profile URLs.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {[
            {
              key: "github" as const,
              label: "GitHub",
              icon: FaGithub,
              placeholder: "https://github.com/username",
            },
            {
              key: "linkedin" as const,
              label: "LinkedIn",
              icon: FaLinkedin,
              placeholder: "Add LinkedIn later",
            },
            {
              key: "facebook" as const,
              label: "Facebook Page",
              icon: FaFacebook,
              placeholder: "https://facebook.com/username",
            },
            {
              key: "website" as const,
              label: "Personal Website",
              icon: FaGlobe,
              placeholder: "https://example.com",
            },
          ].map((social) => {
            const Icon = social.icon;

            return (
              <div key={social.key}>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-300">
                  <Icon size={17} className="text-purple-300" />
                  {social.label}
                </label>

                <input
                  type="url"
                  value={current.socials[social.key]}
                  onChange={(e) =>
                    updateSocial(social.key, e.target.value)
                  }
                  placeholder={social.placeholder}
                  className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/50"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Feedback */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
          {success}
        </div>
      )}

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-900/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}

          {saving ? "Saving..." : "Save Contact Information"}
        </button>
      </div>
    </div>
  );
}
