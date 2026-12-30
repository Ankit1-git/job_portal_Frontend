import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { ShieldCheck } from "lucide-react";

const PrivacyPolicy = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#077c8c]/15 bg-white p-8 shadow-sm sm:p-12">
          <div className="border-b border-slate-100 pb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dfedf1] px-3 py-1 text-xs font-semibold text-[#077c8c]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Legal
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Privacy Policy for Hirely
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              How we collect, use, and safeguard your personal information.
            </p>
          </div>

          <div className="mt-8 space-y-8 text-sm leading-7 text-slate-600 sm:text-base">
            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                1. Introduction
              </h2>
              <p className="mt-2">
                This Privacy Policy outlines how we collect, use, and protect
                your information when you visit and use Hirely.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                2. Information We Collect
              </h2>
              <ul className="mt-2 list-disc space-y-2 pl-5">
                <li>
                  <strong className="text-slate-900">
                    Personal Information:
                  </strong>{" "}
                  Name, email address, phone number, and resume/CV.
                </li>
                <li>
                  <strong className="text-slate-900">Usage Data:</strong> IP
                  address, browser type, pages visited, and time spent on pages.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                3. How We Use Your Information
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                <li>To provide and maintain our services</li>
                <li>To notify you about changes to our services</li>
                <li>To allow you to participate in interactive features</li>
                <li>To provide customer support</li>
                <li>
                  To gather analysis so that we can improve Hirely
                </li>
                <li>To monitor usage and prevent technical or security issues</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                4. Data Security
              </h2>
              <p className="mt-2">
                We take the security of your personal information seriously and
                implement appropriate technical and organizational measures,
                including hashed passwords and HTTP-only authentication cookies,
                to protect it.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                5. Sharing Your Information
              </h2>
              <p className="mt-2">
                We do not sell or rent your personal information to third
                parties. We may share your information only with service
                providers operating the platform or when required by law.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                6. Your Rights
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                <li>Access your personal information</li>
                <li>Request correction of your personal information</li>
                <li>Request deletion of your personal information</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                7. Changes to This Privacy Policy
              </h2>
              <p className="mt-2">
                We may update our Privacy Policy from time to time. Changes take
                effect when posted on this page.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                8. Contact Us
              </h2>
              <p className="mt-2">
                If you have any questions about this Privacy Policy, please
                contact the Hirely support team.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
