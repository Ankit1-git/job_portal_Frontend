import React, { useState } from "react";
import { Button } from "../ui/button";
import { Search, Sparkles } from "lucide-react";
import { useDispatch } from "react-redux";
import { setSearchedQuery } from "@/redux/jobSlice";
import { useNavigate } from "@/lib/navigation";

const Header = () => {
  const [query, setQuery] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const searchjobHandler = (searchTerm) => {
    const finalQuery = typeof searchTerm === "string" ? searchTerm : query;
    dispatch(setSearchedQuery(finalQuery));
    navigate("/browse");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    searchjobHandler(query);
  };

  return (
    <section className="relative overflow-hidden border-b border-slate-200/70 bg-white">
      {/* Subtle ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(7,124,140,0.14),_transparent_60%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#077c8c]/20 bg-[#dfedf1] px-4 py-1.5 text-xs font-semibold text-[#077c8c] shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Trusted by growing teams & ambitious talent
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl lg:leading-[1.1]">
            Search, Apply &amp; Land Your{" "}
            <span className="bg-gradient-to-r from-[#077c8c] to-[#0a96a8] bg-clip-text text-transparent">
              Dream Job
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base text-slate-600 sm:text-lg">
            Discover curated roles from top companies, apply in seconds, and
            take the next step in your career without the clutter.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-9 flex w-full max-w-2xl items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-200/60 transition focus-within:border-[#077c8c] focus-within:ring-4 focus-within:ring-[#dfedf1]"
          >
            <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Job title, keyword, or company..."
              className="w-full bg-transparent px-2 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none sm:text-base"
            />
            <Button
              type="submit"
              className="h-11 shrink-0 rounded-xl bg-[#077c8c] px-6 font-semibold text-white shadow-sm hover:bg-[#066673]"
            >
              Search
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Header;
