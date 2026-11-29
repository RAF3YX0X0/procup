import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "Sponsor ProCUP 2027";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ theme: "site_obsidian_procup", mark: "procup-trophy.svg", eyebrow: "Partner with ProCUP 2027", title: "SPONSOR", subtitle: "Reach ~500 builders and 1,500+ visitors" });
}
