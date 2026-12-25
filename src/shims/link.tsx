import type { AnchorHTMLAttributes } from "react";
import { u } from "@/data/url";
export default function Link({ href, prefetch, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean }) {
  return <a href={u(href)} {...props} />;
}
