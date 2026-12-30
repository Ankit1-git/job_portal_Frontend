"use client";

import React from "react";
import { Link } from "@/lib/navigation";
import Navbar from "@/components/components_lite/Navbar";
import Footer from "@/components/components_lite/Footer";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="relative flex flex-1 items-center justify-center px-4 py-20 sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(7,124,140,0.12),_transparent_55%)]"
        />

        <div className="relative w-full max-w-lg rounded-2xl border border-[#077c8c]/15 bg-white p-10 text-center shadow-lg shadow-[#dfedf1]">
          <span className="inline-flex items-center rounded-full bg-[#dfedf1] px-4 py-1 text-xs font-semibold text-[#077c8c]">
            Error 404
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Page not found
          </h1>
          <p className="mt-3 text-sm text-slate-500 sm:text-base">
            The page you&apos;re looking for doesn&apos;t exist or may have been
            moved. Let&apos;s get you back on track.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#077c8c] px-5 text-sm font-semibold text-white shadow-sm shadow-[#077c8c]/20 transition hover:bg-[#066673]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <Link
              to="/Jobs"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-[#077c8c]/40 hover:bg-[#dfedf1] hover:text-[#077c8c]"
            >
              <Search className="h-4 w-4" />
              Browse Jobs
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
