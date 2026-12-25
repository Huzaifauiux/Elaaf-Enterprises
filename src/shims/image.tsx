import type { ImgHTMLAttributes } from "react";
import { u } from "@/data/url";
type Props = ImgHTMLAttributes<HTMLImageElement> & { src: string; fill?: boolean; priority?: boolean };
export default function Image({ src, fill, priority, style, ...props }: Props) {
  return <img src={u(src)} loading={priority ? "eager" : "lazy"} decoding="async" style={fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style } : style} {...props} />;
}
