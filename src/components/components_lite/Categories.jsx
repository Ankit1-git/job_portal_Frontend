import React, { useMemo } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "@/lib/navigation";
import { setSearchedQuery } from "@/redux/jobSlice";
import { Briefcase } from "lucide-react";

const Categories = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const allJobs = useSelector((state) => state.jobs?.allJobs || []);

  // Derive unique categories dynamically from real jobs in MongoDB
  const dynamicCategories = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const job of allJobs) {
      if (job?.isActive === false) continue;
      for (const candidate of [job?.title, job?.jobType]) {
        const clean = String(candidate || "").trim();
        const key = clean.toLowerCase();
        if (clean && !seen.has(key)) {
          seen.add(key);
          list.push(clean);
        }
      }
    }
    return list;
  }, [allJobs]);

  const searchjobHandler = (query) => {
    dispatch(setSearchedQuery(query));
    navigate("/browse");
  };

  if (dynamicCategories.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pt-14 pb-6 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center text-center">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Explore by Category
        </h2>
        <p className="mt-2 text-sm text-slate-500 sm:text-base">
          Browse live roles and job types posted on Hirely.
        </p>
      </div>

      <div className="relative mx-auto mt-8 max-w-5xl px-10">
        <Carousel opts={{ align: "start" }} className="w-full">
          <CarouselContent className="-ml-3">
            {dynamicCategories.map((category) => (
              <CarouselItem
                key={category}
                className="pl-3 basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
              >
                <button
                  type="button"
                  onClick={() => searchjobHandler(category)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#077c8c]/50 hover:shadow-md hover:shadow-[#dfedf1]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#dfedf1] text-[#077c8c] transition group-hover:bg-[#077c8c] group-hover:text-white">
                    <Briefcase className="h-4 w-4" />
                  </span>
                  <span className="truncate text-sm font-medium text-slate-700 group-hover:text-slate-900">
                    {category}
                  </span>
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="border-slate-200 bg-white text-slate-700 hover:bg-[#dfedf1] hover:text-[#077c8c]" />
          <CarouselNext className="border-slate-200 bg-white text-slate-700 hover:bg-[#dfedf1] hover:text-[#077c8c]" />
        </Carousel>
      </div>
    </section>
  );
};

export default Categories;
