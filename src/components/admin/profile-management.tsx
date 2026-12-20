
"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Save, UserRound, Loader2 } from "lucide-react";

type Profile = {
  id?: number;
  full_name: string;
  designation: string;
  short_bio: string;
  profile_image: string;
  location: string;
  email: string;
};

const initialProfile: Profile = {
  full_name: "",
  designation: "",
  short_bio: "",
  profile_image: "",
  location: "",
  email: "",
};

export default function ProfileManagement() {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  useEffect(() => {
    const getProfile = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("portfolio_profile")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error("Profile Load Error:", error.message);
        setMessage("Failed to load profile.");
      } else if (data) {
        setProfile({
          id: data.id,
          full_name: data.full_name ?? "",
          designation: data.designation ?? "",
          short_bio: data.short_bio ?? "",
          profile_image: data.profile_image ?? "",
          location: data.location ?? "",
          email: data.email ?? "",
        });
      }

      setLoading(false);
    };

    getProfile();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    const { id, ...profileData } = profile;

    const { data, error } = await supabase
      .from("portfolio_profile")
      .upsert(
        {
          ...profileData,
          ...(id ? { id } : {}),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select()
      .single();

    if (error) {
      console.error("Profile Save Error:", error.message);
      setMessage(error.message);
    } else {
      setProfile((prev) => ({
        ...prev,
        id: data.id,
      }));

      setMessage("Profile saved successfully!");
    }

    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center text-gray-400">
        <Loader2 className="mr-2 animate-spin" size={20} />
        Loading profile...
      </div>
    );
  }

  const fields = [
    { label: "Full Name", name: "full_name", placeholder: "Your name" },
    {
      label: "Designation",
      name: "designation",
      placeholder: "Frontend Web Developer",
    },
    {
      label: "Profile Image URL",
      name: "profile_image",
      placeholder: "https://example.com/profile.jpg",
    },
    {
      label: "Location",
      name: "location",
      placeholder: "Bangladesh",
    },
    {
      label: "Email",
      name: "email",
      placeholder: "hello@example.com",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-purple-400/20 bg-purple-500/10 p-3 text-purple-300">
            <UserRound size={23} />
          </div>

          <div>
            <h2 className="text-2xl font-bold">Profile & Hero</h2>
            <p className="mt-1 text-sm text-gray-400">
              Manage your personal information.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl md:p-8">
        <div className="grid gap-5 md:grid-cols-2">
          {fields.map((field) => (
            <div key={field.name}>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                {field.label}
              </label>

              <input
                name={field.name}
                value={profile[field.name as keyof Profile] as string}
                onChange={handleChange}
                placeholder={field.placeholder}
                className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/50"
              />
            </div>
          ))}
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-medium text-gray-300">
            Short Bio
          </label>

          <textarea
            name="short_bio"
            value={profile.short_bio}
            onChange={handleChange}
            rows={5}
            placeholder="Write a short introduction about yourself..."
            className="w-full resize-none rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/50"
          />
        </div>

        {message && (
          <p className="mt-5 text-sm text-purple-300">{message}</p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-sm font-semibold transition hover:brightness-110 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>
    </div>
  );
}
