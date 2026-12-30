import React, { useEffect, useState } from "react";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { useDispatch } from "react-redux";
import { setSearchedQuery } from "@/redux/jobSlice";
import { SlidersHorizontal, X } from "lucide-react";

const filterData = [
  {
    filterType: "Location",
    array: [
      "Delhi",
      "Mumbai",
      "Kolhapur",
      "Pune",
      "Bangalore",
      "Hyderabad",
      "Chennai",
      "Remote",
    ],
  },
  {
    filterType: "Technology",
    array: [
      "Mern",
      "React",
      "Data Scientist",
      "Fullstack",
      "Node",
      "Python",
      "Java",
      "frontend",
      "backend",
      "mobile",
      "desktop",
    ],
  },
  {
    filterType: "Experience",
    array: ["0-3 years", "3-5 years", "5-7 years", "7+ years"],
  },
  {
    filterType: "Salary",
    array: ["0-50k", "50k-100k", "100k-200k", "200k+"],
  },
];

const Filter = () => {
  const [selectedValue, setSelectedValue] = useState("");
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setSearchedQuery(selectedValue));
  }, [selectedValue, dispatch]);

  return (
    <div className="sticky top-20 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <SlidersHorizontal className="h-4 w-4 text-[#077c8c]" />
          Filter Jobs
        </h2>
        {selectedValue && (
          <button
            type="button"
            onClick={() => setSelectedValue("")}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-[#077c8c] hover:bg-[#dfedf1]"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      <RadioGroup
        value={selectedValue}
        onValueChange={setSelectedValue}
        className="mt-4 space-y-5"
      >
        {filterData.map((data, index) => (
          <div key={data.filterType}>
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              {data.filterType}
            </h3>
            <div className="space-y-2">
              {data.array.map((item, indx) => {
                const itemId = `Id${index}-${indx}`;
                return (
                  <label
                    key={itemId}
                    htmlFor={itemId}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-0.5 text-sm text-slate-700 transition hover:text-[#077c8c]"
                  >
                    <RadioGroupItem value={item} id={itemId} />
                    <span className="capitalize">{item}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
};

export default Filter;
