import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "Register for ProCUP 2027";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ theme: "site_obsidian_procup", mark: "procup-trophy.svg", eyebrow: "ProCUP 2027 · Registration", title: "REGISTER", subtitle: "Build Karo · Logic Lagao · Finovate", prize: "500,000" });
}
