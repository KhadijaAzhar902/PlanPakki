import { ImageResponse } from "next/og";

/** The ticket from icon.svg as a picture. Phones cut round icons, so there is room around it. */
export function drawIcon(size: number) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#c8105f",
      }}
    >
      {/* biome-ignore lint/a11y/noSvgWithoutTitle: this becomes a picture, not a page */}
      <svg width={size * 0.72} height={size * 0.72} viewBox="8 10 48 46">
        <path d="M12 20h40v8a5 5 0 0 0 0 10v8H12v-8a5 5 0 0 0 0-10z" fill="#ffb703" />
        <path
          d="m23 33 7 7 12-14"
          fill="none"
          stroke="#2b1038"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>,
    { width: size, height: size },
  );
}
