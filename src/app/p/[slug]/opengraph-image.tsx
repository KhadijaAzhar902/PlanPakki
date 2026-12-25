import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { formatDate, formatTime } from "@/lib/dates";
import { drawableTitle } from "@/lib/preview";
import { loadPlan } from "@/lib/session";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Plan Pakki";

const FONT =
  "node_modules/@fontsource/baloo-bhaijaan-2/files/baloo-bhaijaan-2-latin-700-normal.woff";

export default async function PreviewImage({ params }: { params: Promise<{ slug: string }> }) {
  const plan = await loadPlan((await params).slug);
  const title = (plan && drawableTitle(plan.title)) ?? "You have a plan";
  const line = plan?.confirmed
    ? `${formatDate(plan.confirmed.date)}, ${formatTime(plan.confirmed.time)}`
    : "Vote for what works for you";
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 24,
        padding: "0 90px",
        color: "#ffffff",
        background: "#c8105f",
        borderBottom: "40px solid #ffb703",
        fontFamily: "Baloo",
      }}
    >
      <div style={{ fontSize: 44, color: "#ffe7a8" }}>
        {plan?.confirmed ? "Plan pakki!" : "Plan Pakki"}
      </div>
      <div style={{ fontSize: title.length > 40 ? 72 : 104, lineHeight: 1.1 }}>{title}</div>
      <div style={{ fontSize: 44 }}>{line}</div>
    </div>,
    {
      ...size,
      fonts: [{ name: "Baloo", data: await readFile(join(process.cwd(), FONT)), weight: 700 }],
    },
  );
}
