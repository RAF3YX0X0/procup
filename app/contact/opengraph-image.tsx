import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "Contact ProCUP 2027";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ theme: "site_obsidian_procup", mark: "procup-trophy.svg", eyebrow: "Get in touch", title: "CONTACT", subtitle: "CodeCraft.Society@jinnah.edu" });
}
