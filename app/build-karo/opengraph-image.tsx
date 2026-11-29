import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "Build Karo · ProCUP 2027";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ theme: "build_karo", mark: "build-karo-mark.svg", eyebrow: "ProCUP 2027 · AI Hackathon", title: "BUILD", titleAccent: "KARO", subtitle: "Ship a working AI product in two days", prize: "200,000" });
}
