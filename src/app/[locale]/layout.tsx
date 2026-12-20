
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cacheLife } from "next/cache";
import localFont from "next/font/local";

import {
  hasLocale,
  NextIntlClientProvider,
} from "next-intl";

import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";

import { Inter, Black_Ops_One } from "next/font/google";

import { routing } from "@/i18n/routing";
import { createPublicClient } from "@/lib/supabase/public";

import "../globals.css";

// English Normal Text
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// English Heading
const blackOpsOne = Black_Ops_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-black-ops",
  display: "swap",
});

// Bangla Font
const kalpurush = localFont({
  src: "../../../public/fonts/kalpurush.ttf",
  variable: "--font-kalpurush",
  display: "swap",
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

type Language = "en" | "bn" | "ar";

type SeoData = {
  title?: string;
  description?: string;
  keywords?: string;
  og_title?: string;
  og_description?: string;
};

type SettingsData = {
  site_name?: string;
  site_url?: string;
};

type SeoTranslations = {
  en?: SeoData;
  bn?: SeoData;
  ar?: SeoData;
  settings?: SettingsData;
};

// Get Cached SEO Data
async function getSeoTranslations(): Promise<SeoTranslations | null> {
  "use cache";

  cacheLife("minutes");

  try {
    const supabase = createPublicClient();

    const { data, error } = await supabase
      .from("portfolio_content")
      .select("translations")
      .eq("section_key", "seo")
      .maybeSingle();

    if (error) {
      console.error("SEO Fetch Error:", error.message);
      return null;
    }

    return (
      (data?.translations as unknown as SeoTranslations) ??
      null
    );
  } catch (error) {
    console.error("SEO Metadata Error:", error);
    return null;
  }
}

// Dynamic SEO Metadata
export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const t = await getTranslations({
    locale,
    namespace: "Metadata",
  });

  let seo: SeoData = {
    title: t("title"),
    description: t("description"),
    keywords: t("keywords"),
    og_title: t("ogTitle"),
    og_description: t("ogDescription"),
  };

  let settings: SettingsData = {};

  const translations = await getSeoTranslations();

  if (translations) {
    const languageSeo = translations[locale as Language];

    if (languageSeo) {
      seo = {
        ...seo,
        ...languageSeo,
      };
    }

    settings = translations.settings || {};
  }

  const ogLocale =
    locale === "bn"
      ? "bn_BD"
      : locale === "ar"
        ? "ar"
        : "en_US";

  let metadataBase: URL | undefined;

  try {
    if (settings.site_url) {
      metadataBase = new URL(settings.site_url);
    }
  } catch {
    console.error("Invalid Website URL");
  }

  const ogTitle = seo.og_title || t("ogTitle");

  const ogDescription =
    seo.og_description || t("ogDescription");

  return {
    ...(metadataBase && { metadataBase }),

    title: {
      default: seo.title || t("title"),
      template: "%s | ABBASUDDIN",
    },

    description: seo.description || t("description"),
    keywords: seo.keywords || t("keywords"),

    authors: [{ name: "ABBASUDDIN" }],

    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: "website",
      locale: ogLocale,
      siteName:
        settings.site_name || "ABBASUDDIN Portfolio",
    },

    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
    },

    robots: {
      index: true,
      follow: true,
    },
  };
}

// Generate Locale Routes
export function generateStaticParams() {
  return routing.locales.map((locale) => ({
    locale,
  }));
}

// Locale Layout
export default async function LocaleLayout({
  children,
  params,
}: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "ABBASUDDIN",
    jobTitle: "Frontend Web Developer",
    knowsAbout: [
      "HTML",
      "CSS",
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "Tailwind CSS",
      "Redux Toolkit",
      "Node.js",
      "Supabase",
    ],
  };

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      data-scroll-behavior="smooth"
    >
      <body
        className={`${inter.variable} ${blackOpsOne.variable} ${kalpurush.variable}`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(
              /</g,
              "\\u003c"
            ),
          }}
        />

        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
