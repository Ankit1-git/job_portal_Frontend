import React, { useEffect, useState } from "react";
import Navbar from "../components_lite/Navbar";
import Footer from "../components_lite/Footer";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import CompaniesTable from "./CompaniesTable";
import { useNavigate } from "@/lib/navigation";
import useGetAllCompanies from "@/hooks/usegetAllCompanies";
import { useDispatch } from "react-redux";
import { setSearchCompanyByText } from "@/redux/companyslice";
import { Plus, Search } from "lucide-react";

const Companies = () => {
  const navigate = useNavigate();
  useGetAllCompanies();
  const [input, setInput] = useState("");
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setSearchCompanyByText(input));
  }, [input, dispatch]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Companies
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your registered companies and branding.
            </p>
          </div>
          <Button
            onClick={() => navigate("/admin/companies/create")}
            className="gap-2 rounded-xl bg-[#077c8c] text-white shadow-sm shadow-[#077c8c]/20 hover:bg-[#066673]"
          >
            <Plus className="h-4 w-4" />
            Add Company
          </Button>
        </div>

        <div className="rounded-2xl border border-[#077c8c]/15 bg-white p-6 shadow-sm">
          <div className="relative mb-5 max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              className="h-10 rounded-xl border-slate-200 pl-9 focus-visible:ring-[#077c8c]"
              placeholder="Filter by company name..."
              onChange={(e) => setInput(e.target.value)}
            />
          </div>
          <CompaniesTable />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Companies;
