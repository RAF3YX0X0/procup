import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "Finovate · ProCUP 2027";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ theme: "finovate", mark: "finovate-mark.svg", eyebrow: "ProCUP 2027 · Fintech Module", title: "FIN", titleAccent: "OVATE", subtitle: "Build the future of money", prize: "140,000" });
}
