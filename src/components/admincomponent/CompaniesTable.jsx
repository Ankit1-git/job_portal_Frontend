import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Building2, Edit2, MoreHorizontal, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "@/lib/navigation";
import { setCompanies } from "@/redux/companyslice";
import { COMPANY_API_ENDPOINT } from "@/utils/data";
import axios from "axios";
import { toast } from "sonner";

const CompaniesTable = () => {
  const { companies, searchCompanyByText } = useSelector(
    (store) => store.company
  );
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [filterCompany, setFilterCompany] = useState(companies || []);

  useEffect(() => {
    const filteredCompany = (companies || []).filter((company) => {
      if (!searchCompanyByText) {
        return true;
      }
      return company.name
        ?.toLowerCase()
        .includes(searchCompanyByText.toLowerCase());
    });
    setFilterCompany(filteredCompany);
  }, [companies, searchCompanyByText]);

  const handleDelete = async (companyId, companyName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${companyName}"?`
    );
    if (!confirmed) return;

    try {
      const res = await axios.delete(`${COMPANY_API_ENDPOINT}/${companyId}`, {
        withCredentials: true,
      });
      if (res.data.success) {
        toast.success(res.data.message);
        dispatch(
          setCompanies((companies || []).filter((c) => c._id !== companyId))
        );
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to delete company."
      );
    }
  };

  if (!companies) {
    return (
      <div className="py-8 text-center text-sm text-slate-500">Loading...</div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableCaption>Your recent registered companies</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Logo</TableHead>
            <TableHead>Company Name</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filterCompany.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={4}
                className="py-10 text-center text-sm text-slate-500"
              >
                No companies added yet.
              </TableCell>
            </TableRow>
          ) : (
            filterCompany.map((company) => (
              <TableRow key={company._id}>
                <TableCell>
                  <Avatar className="h-10 w-10 rounded-lg border border-slate-200">
                    <AvatarImage
                      src={company.logo || undefined}
                      alt={`${company.name} logo`}
                      className="object-cover"
                    />
                    <AvatarFallback className="rounded-lg bg-[#dfedf1] text-[#077c8c]">
                      <Building2 className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                </TableCell>
                <TableCell className="font-medium text-slate-900">
                  {company.name}
                </TableCell>
                <TableCell className="text-slate-600">
                  {company.createdAt?.split("T")[0]}
                </TableCell>
                <TableCell className="text-right">
                  <Popover>
                    <PopoverTrigger className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                      <MoreHorizontal className="h-4 w-4" />
                    </PopoverTrigger>
                    <PopoverContent className="w-36 p-2" align="end">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/admin/companies/${company._id}`)
                        }
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-[#dfedf1] hover:text-[#077c8c]"
                      >
                        <Edit2 className="h-4 w-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(company._id, company.name)}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Delete</span>
                      </button>
                    </PopoverContent>
                  </Popover>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default CompaniesTable;
