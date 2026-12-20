
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";

import {
  Mail,
  Phone,
  MapPin,
  Send,
  Sparkles,
  MessageCircle,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  FaGithub,
  FaLinkedin,
  FaFacebook,
  FaGlobe,
  FaWhatsapp,
} from "react-icons/fa";

import { createClient } from "@/lib/supabase/client";
import { contactSchema } from "@/lib/validations/contact.schema";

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

const defaultContact: ContactData = {
  email: "abbasuddinwebdeveloper@gmail.com",
  phone: "01882134152",
  location: "Dhaka, Bangladesh",
  socials: {
    github: "",
    linkedin: "",
    facebook: "",
    website: "",
  },
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-sm text-white placeholder:text-slate-400 outline-none transition duration-300 focus:border-purple-400/60 focus:bg-purple-500/[0.08] focus:ring-2 focus:ring-purple-500/15 disabled:cursor-not-allowed disabled:opacity-60";

const socialLinks = [
  { key: "github", label: "GitHub", icon: FaGithub },
  { key: "linkedin", label: "LinkedIn", icon: FaLinkedin },
  { key: "facebook", label: "Facebook", icon: FaFacebook },
  { key: "website", label: "Personal Website", icon: FaGlobe },
] as const;

// Animation Variants
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 45,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

// Convert phone number into WhatsApp-compatible format
const getWhatsAppNumber = (phone: string) => {
  let number = phone.replace(/\D/g, "");

  if (number.startsWith("0")) {
    number = `88${number}`;
  }

  return number;
};

export default function Contact() {
  const t = useTranslations("Contact");
  const locale = useLocale();

  const [contactDetails, setContactDetails] =
    useState<ContactData>(defaultContact);

  const [loadingContact, setLoadingContact] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string>
  >({});

  // Load Contact Information from Supabase
  useEffect(() => {
    let isMounted = true;

    const fetchContact = async () => {
      try {
        const supabase = createClient();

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
          | Partial<Record<Language, Partial<ContactData>>>
          | null;

        const savedContact = translations?.[language];

        if (savedContact && isMounted) {
          setContactDetails({
            email: savedContact.email || defaultContact.email,
            phone: savedContact.phone || defaultContact.phone,
            location: savedContact.location || defaultContact.location,
            socials: {
              github: savedContact.socials?.github || "",
              linkedin: savedContact.socials?.linkedin || "",
              facebook: savedContact.socials?.facebook || "",
              website: savedContact.socials?.website || "",
            },
          });
        }
      } catch (error) {
        console.error("Contact information loading error:", error);
      } finally {
        if (isMounted) {
          setLoadingContact(false);
        }
      }
    };

    fetchContact();

    return () => {
      isMounted = false;
    };
  }, [locale]);

  // Handle Form Submission
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setLoading(true);
    setSuccess("");
    setError("");
    setFieldErrors({});

    const form = event.currentTarget;
    const formData = new FormData(form);

    const contactData = {
      name: formData.get("name"),
      email: formData.get("email"),
      message: formData.get("message"),
    };

    const validation = contactSchema.safeParse(contactData);

    if (!validation.success) {
      const errors = validation.error.flatten().fieldErrors;

      setFieldErrors({
        name: errors.name?.[0] ? t("validation.name") : "",
        email: errors.email?.[0] ? t("validation.email") : "",
        message: errors.message?.[0] ? t("validation.message") : "",
      });

      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validation.data),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.errors) {
          setFieldErrors({
            name: data.errors.name?.[0] ? t("validation.name") : "",
            email: data.errors.email?.[0] ? t("validation.email") : "",
            message: data.errors.message?.[0]
              ? t("validation.message")
              : "",
          });

          return;
        }

        throw new Error(t("form.sendError"));
      }

      setSuccess(t("form.success"));
      form.reset();
    } catch {
      setError(t("form.sendError"));
    } finally {
      setLoading(false);
    }
  };

  const whatsappNumber = getWhatsAppNumber(contactDetails.phone);

  // Email and Phone
  const contactInfo = [
    {
      icon: Mail,
      key: "email",
      value: contactDetails.email,
      link: contactDetails.email
        ? `mailto:${contactDetails.email}`
        : "",
      clickable: Boolean(contactDetails.email),
    },
    {
      icon: Phone,
      key: "phone",
      value: contactDetails.phone,
      link: contactDetails.phone
        ? `tel:${contactDetails.phone.replace(/\s/g, "")}`
        : "",
      clickable: Boolean(contactDetails.phone),
    },
  ];

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-transparent py-24"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-purple-600/10 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 bottom-10 h-80 w-80 rounded-full bg-blue-600/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        {/* Section Heading */}
        <motion.div
          className="mb-16 text-center"
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-400/20 bg-purple-500/10 px-4 py-2 text-xs font-bold tracking-[0.2em] text-purple-300">
            <Sparkles size={14} />
            {t("label")}
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
            {t("heading")}{" "}
            <span className="gradient-text">
              {t("headingHighlight")}
            </span>
          </h2>

          <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-fuchsia-500" />

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-400">
            {t("description")}
          </p>
        </motion.div>

        {/* Contact Content */}
        <motion.div
          className="grid gap-8 lg:grid-cols-2 lg:gap-10"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.08 }}
        >
          {/* Left Side */}
          <motion.div
            className="flex flex-col gap-5"
            variants={containerVariants}
          >
            <motion.div className="mb-2" variants={itemVariants}>
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-500/10 text-purple-300">
                  <MessageCircle size={20} />
                </div>

                <h3 className="text-xl font-bold text-white">
                  {t("getInTouch")}
                </h3>
              </div>

              <p className="max-w-md text-sm leading-7 text-slate-400">
                {t("introDescription")}
              </p>
            </motion.div>

            {/* Email and Phone */}
            {contactInfo.map((item) => {
              const Icon = item.icon;

              const content = (
                <>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-400/20 bg-gradient-to-br from-purple-500/20 to-blue-500/20 text-purple-300 transition duration-300 group-hover:scale-110 group-hover:text-white">
                    <Icon size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-white">
                      {t(`info.${item.key}.title`)}
                    </h4>

                    <p className="mt-1 break-all text-sm text-slate-400 transition group-hover:text-purple-300">
                      {loadingContact ? "Loading..." : item.value}
                    </p>
                  </div>

                  {item.clickable && (
                    <Send
                      size={17}
                      className="shrink-0 text-slate-500 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-purple-300"
                    />
                  )}
                </>
              );

              return item.clickable ? (
                <motion.a
                  key={item.key}
                  href={item.link}
                  variants={itemVariants}
                  className="glass-card group flex items-center gap-5 rounded-2xl p-5"
                >
                  {content}
                </motion.a>
              ) : (
                <motion.div
                  key={item.key}
                  variants={itemVariants}
                  className="glass-card group flex items-center gap-5 rounded-2xl p-5"
                >
                  {content}
                </motion.div>
              );
            })}

            {/* WhatsApp Contact */}
            {!loadingContact && contactDetails.phone && (
              <motion.a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contact me on WhatsApp"
                variants={itemVariants}
                className="glass-card group flex items-center gap-5 rounded-2xl border border-emerald-400/20 p-5 transition duration-300 hover:border-emerald-400/40 hover:bg-emerald-500/[0.05]"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-500/10 text-emerald-400 transition duration-300 group-hover:scale-110 group-hover:text-white">
                  <FaWhatsapp size={25} />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-white">
                    WhatsApp
                  </h4>

                  <p className="mt-1 text-sm text-slate-400 transition group-hover:text-emerald-300">
                    Chat with me
                  </p>
                </div>

                <Send
                  size={17}
                  className="shrink-0 text-slate-500 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-emerald-400"
                />
              </motion.a>
            )}

            {/* Location */}
            <motion.div
              className="glass-card group flex items-center gap-5 rounded-2xl p-5"
              variants={itemVariants}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-400/20 bg-gradient-to-br from-purple-500/20 to-blue-500/20 text-purple-300 transition duration-300 group-hover:scale-110 group-hover:text-white">
                <MapPin size={22} />
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="font-semibold text-white">
                  {t("info.location.title")}
                </h4>

                <p className="mt-1 break-all text-sm text-slate-400">
                  {loadingContact ? "Loading..." : contactDetails.location}
                </p>
              </div>
            </motion.div>

            {/* Social Media Links */}
            <motion.div className="mt-2" variants={itemVariants}>
              <h4 className="mb-4 text-sm font-semibold text-white">
                Connect With Me
              </h4>

              <motion.div
                className="flex flex-wrap gap-3"
                variants={containerVariants}
              >
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  const url = contactDetails.socials[social.key];

                  if (!url) return null;

                  const isValidUrl = /^https?:\/\//i.test(url);

                  if (!isValidUrl) return null;

                  return (
                    <motion.a
                      key={social.key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      variants={itemVariants}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-500/10 text-purple-300 transition duration-300 hover:-translate-y-1 hover:border-purple-400/50 hover:bg-purple-500/20 hover:text-white"
                    >
                      <Icon size={19} />
                    </motion.a>
                  );
                })}
              </motion.div>
            </motion.div>

            {/* Availability Card */}
            <motion.div
              className="mt-2 rounded-2xl border border-emerald-400/15 bg-emerald-500/[0.05] p-5"
              variants={itemVariants}
            >
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
                </span>

                <p className="text-sm font-semibold text-emerald-300">
                  {t("availability.title")}
                </p>
              </div>

              <p className="mt-2 pl-6 text-xs leading-6 text-slate-400">
                {t("availability.description")}
              </p>
            </motion.div>
          </motion.div>

          {/* Right Side - Contact Form */}
          <motion.div
            className="glass-card relative overflow-hidden rounded-2xl p-6 sm:p-8"
            variants={itemVariants}
          >
            <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-purple-500/10 blur-3xl" />

            <div className="relative">
              <div className="mb-7">
                <h3 className="text-2xl font-bold text-white">
                  {t("form.heading")}{" "}
                  <span className="gradient-text">
                    {t("form.headingHighlight")}
                  </span>
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {t("form.description")}
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Name */}
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-sm font-medium text-slate-200"
                  >
                    {t("form.name")}
                  </label>

                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    placeholder={t("form.namePlaceholder")}
                    autoComplete="name"
                    minLength={2}
                    maxLength={100}
                    required
                    disabled={loading}
                    aria-invalid={!!fieldErrors.name}
                    aria-describedby={
                      fieldErrors.name ? "name-error" : undefined
                    }
                    className={inputClass}
                  />

                  {fieldErrors.name && (
                    <p id="name-error" className="mt-2 text-xs text-red-400">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-sm font-medium text-slate-200"
                  >
                    {t("form.email")}
                  </label>

                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    placeholder={t("form.emailPlaceholder")}
                    autoComplete="email"
                    required
                    disabled={loading}
                    aria-invalid={!!fieldErrors.email}
                    aria-describedby={
                      fieldErrors.email ? "email-error" : undefined
                    }
                    className={inputClass}
                  />

                  {fieldErrors.email && (
                    <p id="email-error" className="mt-2 text-xs text-red-400">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block text-sm font-medium text-slate-200"
                  >
                    {t("form.message")}
                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    placeholder={t("form.messagePlaceholder")}
                    rows={5}
                    minLength={10}
                    maxLength={2000}
                    required
                    disabled={loading}
                    aria-invalid={!!fieldErrors.message}
                    aria-describedby={
                      fieldErrors.message ? "message-error" : undefined
                    }
                    className={`${inputClass} resize-none`}
                  />

                  {fieldErrors.message && (
                    <p id="message-error" className="mt-2 text-xs text-red-400">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {/* Success Message */}
                {success && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-300"
                  >
                    <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                    <p>{success}</p>
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300"
                  >
                    <AlertCircle size={19} className="mt-0.5 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="glow-button flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-violet-600 to-blue-600 py-3.5 text-sm font-bold text-white transition duration-300 hover:from-purple-500 hover:via-violet-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      {t("form.sending")}
                    </>
                  ) : (
                    <>
                      {t("form.submit")}
                      <Send size={17} />
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-slate-400">
                  {t("form.footer")}
                </p>
              </form>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
