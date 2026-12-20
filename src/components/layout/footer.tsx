
"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";

import {
  ArrowUp,
  Code2,
  Heart,
} from "lucide-react";

import {
  FaGithub,
  FaLinkedinIn,
  FaFacebook,
  FaGlobe,
} from "react-icons/fa";

import { createClient } from "@/lib/supabase/client";

type Language = "en" | "bn" | "ar";

type SocialLinks = {
  github: string;
  linkedin: string;
  facebook: string;
  website: string;
};

const defaultSocialLinks: SocialLinks = {
  github: "",
  linkedin: "",
  facebook: "",
  website: "",
};

const socialLinks = [
  {
    key: "github",
    icon: FaGithub,
    label: "GitHub",
  },
  {
    key: "linkedin",
    icon: FaLinkedinIn,
    label: "LinkedIn",
  },
  {
    key: "facebook",
    icon: FaFacebook,
    label: "Facebook",
  },
  {
    key: "website",
    icon: FaGlobe,
    label: "Personal Website",
  },
] as const;

const footerLinks = [
  { key: "home", href: "#home" },
  { key: "about", href: "#about" },
  { key: "skills", href: "#skills" },
  { key: "projects", href: "#projects" },
  { key: "education", href: "#education" },
  { key: "contact", href: "#contact" },
];

export default function Footer() {
  const t = useTranslations("Footer");
  const locale = useLocale();

  const [links, setLinks] = useState<SocialLinks>(
    defaultSocialLinks
  );

  // Load Social Links from Supabase
  useEffect(() => {
    const fetchSocialLinks = async () => {
      const supabase = createClient();

      try {
        const { data, error } = await supabase
          .from("portfolio_content")
          .select("translations")
          .eq("section_key", "contact")
          .maybeSingle();

        if (error) {
          throw error;
        }

        const language: Language =
          locale === "bn" || locale === "ar" ? locale : "en";

        const translations = data?.translations as
          | Record<
              Language,
              {
                socials?: SocialLinks;
              }
            >
          | null;

        const savedSocials = translations?.[language]?.socials;

        if (savedSocials) {
          setLinks({
            github: savedSocials.github || "",
            linkedin: savedSocials.linkedin || "",
            facebook: savedSocials.facebook || "",
            website: savedSocials.website || "",
          });
        } else {
          setLinks(defaultSocialLinks);
        }
      } catch (error) {
        console.error("Footer social links loading error:", error);
      }
    };

    fetchSocialLinks();
  }, [locale]);

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-white/10 bg-[#08091c]/80">

      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-32 top-0 h-72 w-72 rounded-full bg-violet-600/15 blur-[100px]" />

      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-blue-600/15 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-5 pt-16 lg:px-8">

        {/* Main Footer */}
        <div className="grid gap-12 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-3">

          {/* Brand Section */}
          <div className="text-center md:text-start">
            <a
              href="#home"
              className="group inline-flex flex-col leading-none"
            >
              <span className="text-lg font-extrabold tracking-[0.12em] text-white">
                {t("logoName")}
              </span>

              <span className="mt-1 bg-gradient-to-r from-blue-400 via-violet-400 to-fuchsia-400 bg-clip-text text-sm font-bold tracking-[0.18em] text-transparent">
                {t("logoRole")}
                <span className="text-fuchsia-400">.</span>
              </span>
            </a>

            <p className="mx-auto mt-5 max-w-sm text-sm leading-7 text-slate-400 md:mx-0">
              {t("description")}
            </p>

            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-400 md:justify-start">
              <Code2 size={17} className="text-violet-400" />
              <span>{t("role")}</span>
            </div>
          </div>

          {/* Navigation */}
          <div className="text-center md:text-start">
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white">
              {t("quickLinks")}
            </h3>

            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-2">
              {footerLinks.map((link) => (
                <a
                  key={link.key}
                  href={link.href}
                  className="group flex items-center justify-center gap-2 text-sm text-slate-400 transition hover:text-violet-300 md:justify-start"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-500/50 transition group-hover:bg-fuchsia-400 group-hover:shadow-[0_0_8px_2px_rgba(232,121,249,0.6)]" />

                  {t(`links.${link.key}`)}
                </a>
              ))}
            </div>
          </div>

          {/* Social Section */}
          <div className="text-center md:text-start">
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white">
              {t("connectTitle")}
            </h3>

            <p className="mt-6 text-sm leading-7 text-slate-400">
              {t("connectDescription")}
            </p>

            <div className="mt-6 flex justify-center gap-3 md:justify-start">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                const url = links[social.key];

                if (!url || !/^https?:\/\//i.test(url)) {
                  return null;
                }

                return (
                  <a
                    key={social.key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="group flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-slate-300 shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/40 hover:bg-violet-500/20 hover:text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.25)]"
                  >
                    <Icon
                      size={19}
                      className="transition-transform duration-300 group-hover:scale-110"
                    />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-5 py-7 text-center md:flex-row">
          <p className="text-sm text-slate-500">
            © 2026{" "}
            <span className="font-semibold text-slate-300">
              MyPortfolio
            </span>
            . {t("copyright")}
          </p>

          <p className="flex items-center gap-1.5 text-sm text-slate-500">
            {t("designed")}
            <Heart
              size={15}
              className="fill-fuchsia-500 text-fuchsia-500"
            />
            {t("byMe")}
          </p>

          <a
            href="#home"
            className="group inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-5 py-2.5 text-sm font-semibold text-violet-200 shadow-[0_0_15px_rgba(139,92,246,0.08)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/50 hover:bg-violet-500/20 hover:shadow-[0_0_25px_rgba(139,92,246,0.25)]"
          >
            {t("backToTop")}

            <ArrowUp
              size={16}
              className="transition-transform duration-300 group-hover:-translate-y-1"
            />
          </a>
        </div>
      </div>

      {/* Decorative Bottom Glow */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />
    </footer>
  );
}
