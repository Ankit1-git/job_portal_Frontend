"use client";

import { usePathname } from "next/navigation";
import NotFound from "@/app/not-found";
import AdminJobs from "@/components/admincomponent/AdminJobs";
import Applicants from "@/components/admincomponent/Applicants";
import Companies from "@/components/admincomponent/Companies";
import CompanyCreate from "@/components/admincomponent/CompanyCreate";
import CompanySetup from "@/components/admincomponent/CompanySetup";
import PostJob from "@/components/admincomponent/PostJob";
import ProtectedRoute from "@/components/admincomponent/ProtectedRoute";
import StudentRoute from "@/components/admincomponent/StudentRoute";
import Login from "@/components/authentication/Login";
import Register from "@/components/authentication/Register";
import Browse from "@/components/components_lite/Browse";
import Description from "@/components/components_lite/Description";
import Home from "@/components/components_lite/Home";
import Jobs from "@/components/components_lite/Jobs";
import PrivacyPolicy from "@/components/components_lite/PrivacyPolicy";
import Profile from "@/components/components_lite/Profile";
import TermsofService from "@/components/components_lite/TermsofService";

const routeComponents = {
  "/": Home,
  "/home": Home,
  "/login": Login,
  "/register": Register,
  "/profile": Profile,
  "/privacypolicy": PrivacyPolicy,
  "/termsofservice": TermsofService,
  "/jobs": Jobs,
  "/browse": Browse,
  "/admin/companies": Companies,
  "/admin/companies/create": CompanyCreate,
  "/admin/jobs": AdminJobs,
  "/admin/jobs/create": PostJob,
};

export default function RoutePage() {
  const pathname = (usePathname() || "/").toLowerCase();

  let Page = routeComponents[pathname];
  let isAdmin = false;

  if (!Page) {
    if (/^\/description\/[^/]+$/.test(pathname)) {
      Page = Description;
    } else if (/^\/admin\/companies\/[^/]+$/.test(pathname)) {
      Page = CompanySetup;
      isAdmin = true;
    } else if (/^\/admin\/jobs\/[^/]+\/applicants$/.test(pathname)) {
      Page = Applicants;
      isAdmin = true;
    }
  }

  if (!Page) {
    return <NotFound />;
  }

  if (pathname.startsWith("/admin/")) isAdmin = true;

  if (pathname === "/profile") {
    return (
      <StudentRoute>
        <Page />
      </StudentRoute>
    );
  }

  return isAdmin ? (
    <ProtectedRoute>
      <Page />
    </ProtectedRoute>
  ) : (
    <Page />
  );
}
