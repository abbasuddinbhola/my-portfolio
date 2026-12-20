
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "ABBASUDDIN - Frontend Web Developer Portfolio";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

type Props = {
  params: Promise<{
    locale: string;
  }>;
};

const content = {
  en: {
    name: "ABBASUDDIN",
    role: "FRONTEND WEB DEVELOPER",
    description: "Building Modern & Responsive Web Experiences",
    label: "MY PORTFOLIO",
  },
  bn: {
    name: "আব্বাসউদ্দিন",
    role: "ফ্রন্টএন্ড ওয়েব ডেভেলপার",
    description: "আধুনিক ও রেসপন্সিভ ওয়েব অভিজ্ঞতা তৈরি করি",
    label: "আমার পোর্টফোলিও",
  },
};

export default async function OpenGraphImage({
  params,
}: Props) {
  const { locale } = await params;

  // Arabic: Static OG Image
  if (locale === "ar") {
    const imageData = await readFile(
      join(process.cwd(), "public", "og", "ar.png")
    );

    return new Response(new Uint8Array(imageData), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=31536000",
      },
    });
  }

  const currentLocale = locale === "bn" ? "bn" : "en";
  const text = content[currentLocale];

  // Load Kalpurush font only for Bengali
  const fonts =
    currentLocale === "bn"
      ? [
          {
            name: "Kalpurush",
            data: await readFile(
              join(
                process.cwd(),
                "public",
                "fonts",
                "kalpurush.ttf"
              )
            ),
            weight: 400 as const,
            style: "normal" as const,
          },
        ]
      : [];

  const fontFamily =
    currentLocale === "bn" ? "Kalpurush" : "Arial";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background:
            "linear-gradient(135deg, #080b1c 0%, #17113b 50%, #090b20 100%)",
          color: "white",
          position: "relative",
          fontFamily,
        }}
      >
        {/* Purple Glow */}
        <div
          style={{
            position: "absolute",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background: "#5425a8",
            filter: "blur(120px)",
            opacity: 0.35,
            top: "-180px",
            left: "-100px",
          }}
        />

        {/* Blue Glow */}
        <div
          style={{
            position: "absolute",
            width: "450px",
            height: "450px",
            borderRadius: "50%",
            background: "#075985",
            filter: "blur(120px)",
            opacity: 0.3,
            bottom: "-180px",
            right: "-80px",
          }}
        />

        {/* Main Content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          {/* Label */}
          <div
            style={{
              padding: "12px 28px",
              border: "1px solid #8b5cf6",
              borderRadius: "50px",
              color: "#c4b5fd",
              fontSize: 20,
              marginBottom: 35,
            }}
          >
            {text.label}
          </div>

          {/* Name */}
          <div
            style={{
              fontSize: 76,
              fontWeight: 700,
              background:
                "linear-gradient(90deg, #60a5fa, #a78bfa, #e879f9)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {text.name}
          </div>

          {/* Role */}
          <div
            style={{
              fontSize: 32,
              fontWeight: 700,
              marginTop: 20,
            }}
          >
            {text.role}
          </div>

          {/* Description */}
          <div
            style={{
              fontSize: 24,
              color: "#cbd5e1",
              marginTop: 25,
            }}
          >
            {text.description}
          </div>

          {/* Gradient Line */}
          <div
            style={{
              width: 180,
              height: 5,
              borderRadius: 10,
              background:
                "linear-gradient(90deg, #3b82f6, #8b5cf6, #d946ef)",
              marginTop: 45,
            }}
          />
        </div>

        {/* Footer */}
        <div
          style={{
            position: "absolute",
            bottom: 30,
            fontSize: 18,
            color: "#94a3b8",
          }}
        >
          PORTFOLIO
        </div>
      </div>
    ),
    {
      ...size,
      fonts,
    }
  );
}
