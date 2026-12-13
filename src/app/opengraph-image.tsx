import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "BreakIt: We test your tests";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/brand/breakit-logo-dark.svg"), "base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "#0f2d46",
          color: "#faf8f3",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={`data:image/svg+xml;base64,${logo}`} width={502} height={140} />
        <div style={{ fontSize: 100, marginTop: 56, color: "#f7931e" }}>We test your tests</div>
        <div style={{ fontSize: 32, marginTop: 32, color: "#c7c7c1" }}>
          Adversarial test design for competitive programming setters
        </div>
      </div>
    ),
    size,
  );
}
