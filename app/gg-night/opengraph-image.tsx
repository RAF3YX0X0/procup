import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "GG Night · ProCUP 2027";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ theme: "gg_night", mark: "gg-night-mark.svg", eyebrow: "Social Night · Coming soon", title: "GG", titleAccent: "NIGHT", subtitle: "Concert · closing ceremony · awards", credit: false });
}
