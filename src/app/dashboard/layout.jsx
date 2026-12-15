import React from "react";
import { DashboardSidebar } from "@/components/dashboard-sidebar";

export const metadata = {
  title: "Dashboard | SessiyaAI",
  description: "SessiyaAI — talaba va o‘qituvchilar uchun AI ekotizim.",
};


export default function DashboardLayout({ children }) {
  return <DashboardSidebar>{children}</DashboardSidebar>;
}