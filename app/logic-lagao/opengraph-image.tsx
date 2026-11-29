import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "Logic Lagao · ProCUP 2027";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ theme: "logic_lagao", mark: "logic-lagao-mark.svg", eyebrow: "ProCUP 2027 · Competitive Programming", title: "LOGIC", titleAccent: "LAGAO", subtitle: "Speed. Accuracy. Depth.", prize: "160,000" });
}
