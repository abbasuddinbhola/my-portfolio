
"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Menu,
  X,
  ArrowUpRight,
  Languages,
  ChevronDown,
  Check,
} from "lucide-react";

import { usePathname, useRouter } from "@/i18n/navigation";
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

const defaultLinks = [
  { key: "home", href: "#home" },
  { key: "about", href: "#about" },
  { key: "skills", href: "#skills" },
  { key: "projects", href: "#projects" },
  { key: "education", href: "#education" },
  { key: "contact", href: "#contact" },
];

const languages = [
  { code: "en", native: "English" },
  { code: "bn", native: "বাংলা" },
  { code: "ar", native: "العربية" },
] as const;

export default function Navbar() {
  const t = useTranslations("Navbar");

  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("#home");
  const [scrolled, setScrolled] = useState(false);

  const [navigationData, setNavigationData] =
    useState<NavigationData | null>(null);

  const navigationTimer = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const isNavigating = useRef(false);

  // Default navigation data
  const links: NavigationLink[] =
    navigationData?.links?.length
      ? navigationData.links
      : defaultLinks.map((link) => ({
          ...link,
          label: t(link.key),
        }));

  const brandName = navigationData?.brandName || t("brandName");
  const brandRole = navigationData?.brandRole || t("brandRole");
  const talkText = navigationData?.talk || t("talk");
  const talkHref = navigationData?.talkHref || "#contact";

  // Fetch Navbar data from Supabase
  useEffect(() => {
    const fetchNavigation = async () => {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("portfolio_content")
        .select("translations")
        .eq("section_key", "navigation")
        .maybeSingle();

      if (error) {
        console.error("Navbar fetch error:", error.message);
        setNavigationData(null);
        return;
      }

      const translations = data?.translations;
      const currentData = translations?.[locale];

      if (currentData && Array.isArray(currentData.links)) {
        setNavigationData(currentData as NavigationData);
      } else {
        setNavigationData(null);
      }
    };

    fetchNavigation();
  }, [locale]);

  // Find active section
  const updateActiveSection = () => {
    const scrollPosition = window.scrollY;
    const pageHeight = document.documentElement.scrollHeight;
    const windowHeight = window.innerHeight;

    if (scrollPosition + windowHeight >= pageHeight - 5) {
      setActiveLink("#contact");
      return;
    }

    const header = document.querySelector("header");
    const headerHeight = header?.getBoundingClientRect().height ?? 80;

    const activationPoint = headerHeight + 30;

    let currentSection = "#home";

    defaultLinks.forEach((link) => {
      const section = document.querySelector(link.href);

      if (!section) return;

      const sectionTop = section.getBoundingClientRect().top;

      if (sectionTop <= activationPoint) {
        currentSection = link.href;
      }
    });

    setActiveLink(currentSection);
  };

  // Scroll detection
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      if (isNavigating.current) {
        if (navigationTimer.current) {
          clearTimeout(navigationTimer.current);
        }

        navigationTimer.current = setTimeout(() => {
          isNavigating.current = false;
          navigationTimer.current = null;
          updateActiveSection();
        }, 250);

        return;
      }

      updateActiveSection();
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);

      if (navigationTimer.current) {
        clearTimeout(navigationTimer.current);
      }
    };
  }, []);

  // Mobile menu body scroll lock
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close language dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target;

      if (
        target instanceof Element &&
        !target.closest("[data-language-switcher]")
      ) {
        setLanguageOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Navigate to selected section
  const handleNavigation = (href: string) => {
    const target = document.querySelector(href);

    if (!target) return;

    if (navigationTimer.current) {
      clearTimeout(navigationTimer.current);
      navigationTimer.current = null;
    }

    setActiveLink(href);
    setOpen(false);
    setLanguageOpen(false);

    isNavigating.current = true;

    window.history.replaceState(null, "", href);

    const header = document.querySelector("header");
    const headerHeight = header?.getBoundingClientRect().height ?? 80;

    const targetPosition =
      target.getBoundingClientRect().top +
      window.scrollY -
      headerHeight;

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: "smooth",
    });

    navigationTimer.current = setTimeout(() => {
      isNavigating.current = false;
      navigationTimer.current = null;
      updateActiveSection();
    }, 2000);
  };

  // Change website language
  const handleLanguageChange = (nextLocale: Locale) => {
    setLanguageOpen(false);
    setOpen(false);

    if (nextLocale === locale) return;

    const currentHash = window.location.hash;

    router.replace(`${pathname}${currentHash}`, {
      locale: nextLocale,
    });
  };

  // Language switcher
  const renderLanguageSwitcher = (mobile = false) => {
    if (mobile) {
      return (
        <div
          data-language-switcher
          className="grid w-full grid-cols-3 gap-2"
        >
          {languages.map((language) => {
            const isActive = locale === language.code;

            return (
              <button
                key={language.code}
                type="button"
                onClick={() => handleLanguageChange(language.code)}
                aria-label={`${t("changeLanguage")}: ${language.native}`}
                aria-pressed={isActive}
                className={`flex items-center justify-center gap-1 rounded-xl border px-3 py-3 text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "border-violet-400/30 bg-violet-500/20 text-violet-200"
                    : "border-white/5 text-slate-300 hover:border-white/10 hover:bg-white/10 hover:text-white"
                }`}
              >
                {language.native}

                {isActive && (
                  <Check size={15} className="text-violet-300" />
                )}
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <div data-language-switcher className="relative">
        <button
          type="button"
          onClick={() => setLanguageOpen((previous) => !previous)}
          aria-label={t("changeLanguage")}
          aria-expanded={languageOpen}
          className="flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-slate-200 shadow-[0_0_20px_rgba(139,92,246,0.08)] backdrop-blur-xl transition-all duration-500 hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white"
        >
          <Languages size={17} className="text-violet-300" />

          <span>
            {languages.find((item) => item.code === locale)?.native}
          </span>

          <ChevronDown
            size={15}
            className={`transition-transform duration-300 ${
              languageOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <div
          className={`absolute end-0 top-full z-[70] mt-3 w-44 rounded-2xl border border-white/10 bg-[#111129]/95 p-2 shadow-[0_15px_40px_rgba(0,0,0,0.45)] backdrop-blur-2xl transition-all duration-300 ${
            languageOpen
              ? "visible translate-y-0 opacity-100"
              : "invisible -translate-y-2 opacity-0"
          }`}
        >
          {languages.map((language) => {
            const isActive = locale === language.code;

            return (
              <button
                key={language.code}
                type="button"
                onClick={() => handleLanguageChange(language.code)}
                aria-pressed={isActive}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "bg-violet-500/20 text-violet-200"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span>{language.native}</span>

                {isActive && (
                  <Check size={15} className="text-violet-300" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b transition-all duration-700 ease-in-out ${
        scrolled
          ? "border-white/10 bg-[#08091c]/75 shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur-2xl"
          : "border-transparent bg-[#08091c]/30 backdrop-blur-md"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 lg:px-8">
        {/* Logo */}
        <a
          href="#home"
          onClick={(event) => {
            event.preventDefault();
            handleNavigation("#home");
          }}
          className="group flex shrink-0 flex-col leading-none"
        >
          <span className="text-lg font-extrabold tracking-[0.12em] text-white">
            {brandName}
          </span>

          <span className="mt-1 bg-gradient-to-r from-blue-400 via-violet-400 to-fuchsia-400 bg-clip-text text-sm font-bold tracking-[0.18em] text-transparent">
            {brandRole}
            <span className="text-fuchsia-400">.</span>
          </span>
        </a>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] p-1.5 shadow-[0_0_25px_rgba(139,92,246,0.08)] backdrop-blur-xl lg:flex">
          {links.map((link) => {
            const isActive = activeLink === link.href;

            return (
              <a
                key={link.key}
                href={link.href}
                aria-current={isActive ? "location" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  handleNavigation(link.href);
                }}
                className={`group relative isolate overflow-hidden rounded-full px-4 py-2 text-sm font-semibold transition-all duration-700 ease-in-out ${
                  isActive
                    ? "text-white shadow-[0_0_18px_rgba(139,92,246,0.35)]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <span
                  className={`absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-violet-600/80 to-blue-600/80 transition-opacity duration-700 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />

                <span className="absolute inset-0 -z-10 rounded-full bg-white/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                {link.label}

                <span
                  className={`absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-fuchsia-300 shadow-[0_0_8px_2px_rgba(232,121,249,0.7)] transition-all duration-700 ${
                    isActive
                      ? "scale-100 opacity-100"
                      : "scale-0 opacity-0"
                  }`}
                />
              </a>
            );
          })}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {renderLanguageSwitcher()}

          <a
            href={talkHref}
            onClick={(event) => {
              if (talkHref.startsWith("#")) {
                event.preventDefault();
                handleNavigation(talkHref);
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-gradient-to-r from-violet-600/80 to-blue-600/80 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.2)] transition-all duration-700 hover:-translate-y-0.5 hover:shadow-[0_0_30px_rgba(139,92,246,0.45)]"
          >
            {talkText}
            <ArrowUpRight size={16} />
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpen((previous) => !previous)}
          className="relative z-[60] rounded-xl border border-white/15 bg-white/[0.08] p-2.5 text-white shadow-lg backdrop-blur-xl transition-all duration-500 hover:border-violet-400/50 hover:bg-violet-500/20 hover:text-violet-300 lg:hidden"
          aria-label={open ? t("closeMenu") : t("openMenu")}
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          <span className="block transition-transform duration-500">
            {open ? <X size={22} /> : <Menu size={22} />}
          </span>
        </button>
      </nav>

      {/* Mobile Navigation */}
      <div
        id="mobile-navigation"
        aria-hidden={!open}
        className={`absolute left-0 top-full w-full border-b border-white/10 bg-[#0b0b20]/95 shadow-[0_15px_40px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-all duration-500 ease-in-out lg:hidden ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-3 opacity-0"
        }`}
      >
        <div className="mx-auto max-w-7xl px-5 py-6">
          <div className="flex flex-col gap-2">
            {links.map((link, index) => {
              const isActive = activeLink === link.href;

              return (
                <a
                  key={link.key}
                  href={link.href}
                  tabIndex={open ? 0 : -1}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavigation(link.href);
                  }}
                  style={{
                    transitionDelay: open ? `${index * 60}ms` : "0ms",
                  }}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-500 ease-in-out ${
                    isActive
                      ? "border-violet-400/30 bg-gradient-to-r from-violet-500/20 to-blue-500/20 text-violet-200 shadow-[0_0_15px_rgba(139,92,246,0.12)]"
                      : "border-transparent text-slate-300 hover:border-white/10 hover:bg-white/[0.06] hover:text-white"
                  } ${
                    open
                      ? "translate-x-0 opacity-100"
                      : "-translate-x-3 opacity-0"
                  }`}
                >
                  {link.label}

                  <span
                    className={`h-2 w-2 rounded-full bg-fuchsia-400 shadow-[0_0_10px_2px_rgba(232,121,249,0.6)] transition-all duration-500 ${
                      isActive
                        ? "scale-100 opacity-100"
                        : "scale-0 opacity-0"
                    }`}
                  />
                </a>
              );
            })}
          </div>

          {/* Mobile Language Switcher */}
          <div className="mt-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t("language")}
            </p>

            {renderLanguageSwitcher(true)}
          </div>

          {/* Mobile Contact Button */}
          <a
            href={talkHref}
            tabIndex={open ? 0 : -1}
            onClick={(event) => {
              if (talkHref.startsWith("#")) {
                event.preventDefault();
                handleNavigation(talkHref);
              }
            }}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-violet-400/30 bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.25)] transition-all duration-700 hover:shadow-[0_0_30px_rgba(139,92,246,0.45)]"
          >
            {talkText}
            <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
    </header>
  );
}
