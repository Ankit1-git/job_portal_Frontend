import React from "react";
import { Link } from "@/lib/navigation";
import { Briefcase } from "lucide-react";

const Footer = () => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-sm">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#077c8c] to-[#0a96a8] text-white">
                <Briefcase className="h-4.5 w-4.5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Hire<span className="text-[#077c8c]">ly</span>
              </span>
            </Link>
            <p className="mt-3 text-sm text-slate-500">
              Connecting talented candidates with forward-thinking companies
              across engineering, design, product, and beyond.
            </p>
          </div>

          <div className="flex flex-wrap gap-12 text-sm">
            <div>
              <h3 className="font-semibold text-slate-900">Explore</h3>
              <ul className="mt-3 space-y-2 text-slate-500">
                <li>
                  <Link to="/Home" className="hover:text-[#077c8c] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/Browse" className="hover:text-[#077c8c] transition-colors">
                    Browse Jobs
                  </Link>
                </li>
                <li>
                  <Link to="/Jobs" className="hover:text-[#077c8c] transition-colors">
                    Filter Jobs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">Legal</h3>
              <ul className="mt-3 space-y-2 text-slate-500">
                <li>
                  <Link
                    to="/PrivacyPolicy"
                    className="hover:text-[#077c8c] transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/TermsofService"
                    className="hover:text-[#077c8c] transition-colors"
                  >
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Hirely. All rights reserved.</p>
          <p>
            Powered by{" "}
            <a
              href="https://github.com/ankitpathak62"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-slate-700 hover:text-[#077c8c]"
            >
              Ankit Pathak
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
