"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";

export function useNavigate() {
  const router = useRouter();
  return (href) => router.push(href);
}

export function useParams() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments[0] === "description" && segments[1]) {
    return { id: segments[1] };
  }

  if (
    segments[0] === "admin" &&
    segments[1] === "companies" &&
    segments[2] &&
    segments[2] !== "create"
  ) {
    return { id: segments[2] };
  }

  if (
    segments[0] === "admin" &&
    segments[1] === "jobs" &&
    segments[2] &&
    segments[3] === "applicants"
  ) {
    return { id: segments[2] };
  }

  return {};
}

export function Link({ to, href, ...props }) {
  return <NextLink href={href ?? to} {...props} />;
}
