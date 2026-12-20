
"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

import {
  LayoutDashboard,
  UserRound,
  FileText,
  Code2,
  FolderKanban,
  GraduationCap,
  Mail,
  Inbox,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Globe,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  Eye,
  MessageSquare,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import ContactManagement from "./contact-management";
import MessageInbox from "./message-inbox";
import NavbarFooterManagement from "./navbar-footer-management";
import SeoSettingsManagement from "./seo-settings-management";
import ProfileManagement from "./profile-management";
import AboutManagement from "./about-management";
import SkillsManagement from "./skills-management";
import ProjectsManagement from "./projects-management";
import EducationManagement from "./education-management";

/* ==============================
   Navigation
================================ */

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Profile & Hero", icon: UserRound },
  { name: "About", icon: FileText },
  { name: "Skills", icon: Code2 },
  { name: "Projects", icon: FolderKanban },
  { name: "Education", icon: GraduationCap },
  { name: "Message Inbox", icon: Inbox },
  { name: "Contact", icon: Mail },
  { name: "Navbar & Footer", icon: Globe },
  { name: "SEO & Settings", icon: Settings },
];

/* ==============================
   Dashboard Statistics
================================ */

const stats = [
  {
    label: "Total Projects",
    value: "03",
    note: "Portfolio projects",
    icon: FolderKanban,
  },
  {
    label: "Published Projects",
    value: "03",
    note: "Visible on portfolio",
    icon: Eye,
  },
  {
    label: "Messages",
    value: "00",
    note: "Visitor messages",
    icon: MessageSquare,
  },
  {
    label: "Content Sections",
    value: "08",
    note: "Manage your content",
    icon: FileText,
  },
];

/* ==============================
   Dashboard Shell
================================ */

export default function DashboardShell({
  email,
}: {
  email: string;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [activeSection, setActiveSection] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  /* ==============================
     Navigation Function
  ================================ */

  const handleNavigation = (section: string) => {
    setActiveSection(section);
    setMobileSidebarOpen(false);
  };

  /* ==============================
     Logout Function
  ================================ */

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError("");

    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
      );

      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      const locale = pathname.split("/")[1] || "en";

      router.replace(`/${locale}/admin/login`);
      router.refresh();
    } catch (error) {
      console.error("Logout Error:", error);

      setLogoutError("Logout failed. Please try again.");
      setLoggingOut(false);
    }
  };

  /* ==============================
     Sidebar Content
  ================================ */

  const sidebarContent = (
    <>
      {/* Logo */}

      <div className="mb-10 flex items-center justify-between gap-3 px-2">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-300/20 bg-gradient-to-br from-purple-500 to-blue-600 font-bold text-white">
            A
          </div>

          <div>
            <h2 className="font-semibold tracking-wide text-white">
              Admin Panel
            </h2>

            <p className="text-xs text-purple-300/60">
              Portfolio Manager
            </p>
          </div>

        </div>

        {/* Mobile Close Button */}

        <button
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Close Sidebar"
          className="rounded-lg p-2 text-gray-300 md:hidden"
        >
          <X size={21} />
        </button>

      </div>

      {/* Workspace */}

      <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-purple-300/50">
        Workspace
      </p>

      {/* Navigation */}

      <nav className="flex-1 space-y-1 overflow-y-auto">

        {navigation.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.name;

          return (
            <button
              key={item.name}
              onClick={() => handleNavigation(item.name)}
              className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm ${
                active
                  ? "border-purple-400/25 bg-gradient-to-r from-purple-500/20 to-blue-500/15 text-white"
                  : "border-transparent text-gray-400"
              }`}
            >

              <Icon
                size={18}
                className={
                  active
                    ? "text-purple-300"
                    : "text-gray-500"
                }
              />

              <span>{item.name}</span>

              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-purple-400" />
              )}

            </button>
          );
        })}

      </nav>

      {/* Sidebar Toggle */}

      <div className="mt-6 hidden border-t border-purple-400/15 pt-4 md:block">

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-400"
        >

          {sidebarOpen ? (
            <PanelLeftClose size={18} />
          ) : (
            <PanelLeftOpen size={18} />
          )}

          {sidebarOpen && "Collapse Sidebar"}

        </button>

      </div>
    </>
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080719] text-white">

      {/* ==============================
          Galaxy Background
      ================================ */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-purple-700/15 blur-[130px]" />

        <div className="absolute right-[-100px] top-[20%] h-[450px] w-[450px] rounded-full bg-blue-600/15 blur-[130px]" />

        <div className="absolute bottom-[-180px] left-[35%] h-[400px] w-[500px] rounded-full bg-violet-700/10 blur-[130px]" />

      </div>

      <div className="relative flex min-h-screen">

        {/* ==============================
            Desktop Sidebar
        ================================ */}

        <aside
          className={`${
            sidebarOpen ? "w-64" : "w-20"
          } hidden shrink-0 border-r border-purple-400/15 bg-[#100d25]/85 p-4 backdrop-blur-2xl md:flex md:flex-col`}
        >

          {sidebarContent}

        </aside>

        {/* ==============================
            Mobile Sidebar Drawer
        ================================ */}

        {mobileSidebarOpen && (
          <>

            {/* Overlay */}

            <button
              type="button"
              aria-label="Close Sidebar"
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-black/70 md:hidden"
            />

            {/* Drawer */}

            <aside className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-purple-400/15 bg-[#100d25] p-4 shadow-2xl shadow-black/40 md:hidden">

              {sidebarContent}

            </aside>

          </>
        )}

        {/* ==============================
            Main Area
        ================================ */}

        <main className="min-w-0 flex-1">

          {/* Header */}

          <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-purple-400/15 bg-[#0b0920]/95 px-4 backdrop-blur-2xl md:px-8">

            {/* Left Header */}

            <div className="flex min-w-0 items-center">

              {/* Mobile Menu Button */}

              <button
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open Sidebar"
                className="mr-3 shrink-0 rounded-xl border border-purple-400/20 bg-purple-500/10 p-2.5 text-purple-200 md:hidden"
              >
                <Menu size={21} />
              </button>

              <div className="min-w-0">

                <p className="text-xs text-purple-300/50">
                  Portfolio / Admin
                </p>

                <h1 className="mt-1 truncate text-lg font-semibold text-white">
                  {activeSection}
                </h1>

              </div>

            </div>

            {/* Right Header */}

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">

              {/* Search */}

              <button
                aria-label="Search"
                className="hidden rounded-xl border border-purple-400/15 bg-white/[0.04] p-2.5 text-purple-200 sm:block"
              >
                <Search size={18} />
              </button>

              {/* Notifications */}

              <button
                aria-label="Notifications"
                className="relative rounded-xl border border-purple-400/15 bg-white/[0.04] p-2.5 text-purple-200"
              >
                <Bell size={18} />

                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-purple-400" />
              </button>

              {/* Avatar */}

              <div className="hidden h-9 w-9 items-center justify-center rounded-full border border-purple-400/30 bg-gradient-to-br from-purple-500/30 to-blue-500/30 text-sm font-semibold sm:flex">
                A
              </div>

              {/* Logout */}

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-2 rounded-xl border border-red-400/20 bg-red-500/10 px-3 py-2.5 text-sm font-medium text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
              >

                <LogOut size={17} />

                <span className="hidden sm:inline">
                  {loggingOut ? "Logging out..." : "Logout"}
                </span>

              </button>

            </div>

          </header>

          {/* Logout Error */}

          {logoutError && (
            <div className="border-b border-red-400/20 bg-red-500/10 px-5 py-3 text-sm text-red-300 md:px-8">
              {logoutError}
            </div>
          )}

          {/* ==============================
              Dashboard Content
          ================================ */}

          <div className="mx-auto max-w-[1500px] p-5 md:p-8">

            {/* Overview */}

            {activeSection === "Overview" ? (

              <>

                {/* Welcome Header */}

                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                  <div>

                    <p className="text-sm text-purple-300">
                      Welcome back!
                    </p>

                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl">
                      Dashboard Overview
                    </h2>

                    <p className="mt-2 text-sm text-gray-400">
                      Manage your portfolio content from one place.
                    </p>

                  </div>

                  <button
                    onClick={() => handleNavigation("Projects")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-300/20 bg-gradient-to-r from-purple-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-900/20"
                  >
                    <Plus size={17} />
                    Manage Projects
                  </button>

                </div>

                {/* Statistics */}

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                  {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (

                      <div
                        key={stat.label}
                        className="rounded-2xl border border-purple-400/15 bg-gradient-to-br from-[#17132f]/90 to-[#101b35]/80 p-5 backdrop-blur-xl"
                      >

                        <div className="flex items-center justify-between">

                          <p className="text-sm text-gray-400">
                            {stat.label}
                          </p>

                          <div className="rounded-xl border border-purple-400/20 bg-purple-500/10 p-2.5 text-purple-300">
                            <Icon size={19} />
                          </div>

                        </div>

                        <h3 className="mt-5 text-3xl font-bold text-white">
                          {stat.value}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          {stat.note}
                        </p>

                      </div>

                    );
                  })}

                </div>

                {/* Welcome Panel */}

                <div className="mt-6 overflow-hidden rounded-2xl border border-purple-400/20 bg-gradient-to-br from-purple-600/15 via-[#15112e] to-blue-600/15 p-6 md:p-8">

                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

                    <div className="max-w-xl">

                      <span className="rounded-full border border-purple-300/20 bg-purple-400/10 px-3 py-1 text-xs text-purple-200">
                        Portfolio Control Center
                      </span>

                      <h3 className="mt-5 text-2xl font-bold text-white">
                        Your portfolio, your control.
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-gray-400">
                        Update your profile, publish projects, manage
                        skills and keep your portfolio content fresh.
                      </p>

                    </div>

                    <div className="flex h-24 w-24 shrink-0 items-center justify-center self-center rounded-3xl border border-purple-300/20 bg-purple-500/10 text-purple-300 md:h-32 md:w-32">
                      <LayoutDashboard size={52} strokeWidth={1.2} />
                    </div>

                  </div>

                </div>

                {/* Quick Access */}

                <div className="mt-8">

                  <div className="mb-4 flex items-center justify-between">

                    <h3 className="text-lg font-semibold text-white">
                      Quick Access
                    </h3>

                    <span className="text-xs text-purple-300/50">
                      Manage your sections
                    </span>

                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">

                    {navigation.slice(1).map((item) => {
                      const Icon = item.icon;

                      return (

                        <button
                          key={item.name}
                          onClick={() => handleNavigation(item.name)}
                          className="flex items-center justify-between rounded-xl border border-purple-400/15 bg-gradient-to-br from-[#17132f]/80 to-[#101b35]/80 p-4 text-left"
                        >

                          <span className="flex items-center gap-3">

                            <span className="rounded-lg border border-purple-400/15 bg-purple-500/10 p-2.5 text-purple-300">
                              <Icon size={18} />
                            </span>

                            <span className="text-sm font-medium text-gray-300">
                              {item.name}
                            </span>

                          </span>

                          <ArrowUpRight
                            size={17}
                            className="text-purple-300/60"
                          />

                        </button>

                      );
                    })}

                  </div>

                </div>

              </>

            ) : activeSection === "Profile & Hero" ? (
              <ProfileManagement />
            ) : activeSection === "About" ? (
              <AboutManagement />
            ) : activeSection === "Skills" ? (
              <SkillsManagement />
            ) : activeSection === "Projects" ? (
              <ProjectsManagement />
            ) : activeSection === "Education" ? (
              <EducationManagement />
            ) : activeSection === "Contact" ? (
              <ContactManagement />
            ) : activeSection === "Message Inbox" ? (
              <MessageInbox />
            ) : activeSection === "Navbar & Footer" ? (
              <NavbarFooterManagement />
            ) : activeSection === "SEO & Settings" ? (
              <SeoSettingsManagement />
            ) : (

              /* Other Sections */

              <div className="rounded-2xl border border-purple-400/15 bg-gradient-to-br from-[#17132f]/90 to-[#101b35]/80 p-8 backdrop-blur-xl">

                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-500/10 text-purple-300">

                  {(() => {
                    const item = navigation.find(
                      (nav) => nav.name === activeSection
                    );

                    const Icon = item?.icon ?? Settings;

                    return <Icon size={23} />;
                  })()}

                </div>

                <h2 className="text-2xl font-bold text-white">
                  {activeSection}
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-7 text-gray-400">
                  This section is ready for its content management
                  interface. We will add the create, read, update and
                  delete features step by step.
                </p>

                <button
                  onClick={() => handleNavigation("Overview")}
                  className="mt-6 rounded-xl border border-purple-400/20 bg-purple-500/10 px-4 py-2.5 text-sm text-purple-200"
                >
                  Back to Overview
                </button>

              </div>

            )}

            {/* Footer */}

            <footer className="mt-10 border-t border-purple-400/15 pt-5 text-center text-xs text-gray-500">
              Portfolio Admin Panel · Logged in as {email}
            </footer>

          </div>

        </main>

      </div>

    </div>
  );
}
