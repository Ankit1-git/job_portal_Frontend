import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { FileText } from "lucide-react";

const TermsOfService = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#077c8c]/15 bg-white p-8 shadow-sm sm:p-12">
          <div className="border-b border-slate-100 pb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dfedf1] px-3 py-1 text-xs font-semibold text-[#077c8c]">
              <FileText className="h-3.5 w-3.5" />
              Legal
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Terms of Service
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Please read these terms carefully before using Hirely.
            </p>
          </div>

          <div className="mt-8 space-y-8 text-sm leading-7 text-slate-600 sm:text-base">
            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                1. Introduction
              </h2>
              <p className="mt-2">
                Welcome to Hirely. These Terms of Service govern your use of our
                platform. By accessing or using Hirely, you agree to comply with
                these terms.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                2. Acceptance of Terms
              </h2>
              <p className="mt-2">
                By using Hirely, you confirm that you accept these terms and
                agree to comply with them. If you do not agree with any part of
                these terms, please do not use the platform.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                3. Changes to Terms
              </h2>
              <p className="mt-2">
                We reserve the right to modify these terms at any time. Any
                changes take effect immediately upon posting on this page. Your
                continued use constitutes acceptance of the updated terms.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                4. User Responsibilities
              </h2>
              <p className="mt-2">
                You agree to use Hirely only for lawful purposes and in a way
                that does not infringe the rights of, restrict, or inhibit
                anyone else&apos;s use and enjoyment of the platform.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                5. Intellectual Property
              </h2>
              <p className="mt-2">
                All content, trademarks, and other intellectual property on
                Hirely are owned by or licensed to Hirely. You may not
                reproduce, distribute, or create derivative works without our
                express written permission.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                6. Limitation of Liability
              </h2>
              <p className="mt-2">
                To the fullest extent permitted by law, Hirely shall not be
                liable for any direct, indirect, incidental, special,
                consequential, or punitive damages arising from your use of the
                platform.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                7. Contact Information
              </h2>
              <p className="mt-2">
                If you have any questions about these Terms of Service, please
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

export default TermsOfService;
