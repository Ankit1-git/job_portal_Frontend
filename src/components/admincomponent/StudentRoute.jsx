"use client";

import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "@/lib/navigation";

const StudentRoute = ({ children }) => {
  const { user } = useSelector((store) => store.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    } else if (user.role !== "Student") {
      navigate("/admin/companies");
    }
  }, [user, navigate]);

  if (!user || user.role !== "Student") {
    return null;
  }

  return <>{children}</>;
};

export default StudentRoute;
