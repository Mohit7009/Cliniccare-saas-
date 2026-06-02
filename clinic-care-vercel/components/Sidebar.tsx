"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShell } from "@/context/ShellContext";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Stethoscope,
  Pill,
  CreditCard,
  BarChart3,
  UserCheck,
  Settings,
  X,
  Activity,
  Cpu,
  ChevronDown,
  MessageSquare
} from "lucide-react";

const navigationGroups = [
  {
    category: "Patients",
    items: [
      { name: "Patients", href: "/patients", icon: Users },
      { name: "Appointments", href: "/appointments", icon: Calendar }
    ]
  },
  {
    category: "Clinical Consult",
    items: [
      { name: "Consultation Desk", href: "/consultation", icon: Stethoscope },
      { name: "Prescription History", href: "/prescription", icon: Pill },
      { name: "Diagnostic Reports", href: "/reports", icon: BarChart3 }
    ]
  },
  {
    category: "Administration",
    items: [
      { name: "Billing Desk", href: "/billing", icon: CreditCard },
      { name: "Communication Center", href: "/communication", icon: MessageSquare },
      { name: "Staff Directory", href: "/staff", icon: UserCheck },
      { name: "Clinic Settings", href: "/settings", icon: Settings }
    ]
  }
];

export default function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen } = useShell();
  const { user } = useAuth();

  const [collapsedGroups, setCollapsedGroups] = useState<{ [key: string]: boolean }>({
    Patients: false,
    "Clinical Consult": false,
    Administration: false
  });

  const SidebarContent = () => (
    <div className="flex flex-col h-full glass-sidebar rounded-[28px] p-5 justify-between select-none relative overflow-hidden shadow-[inset_0_1px_2px_rgba(255,255,255,0.4)]">
      {/* Decorative interior healthcare cyan glow blobs */}
      <div className="absolute -top-12 -left-12 w-28 h-28 rounded-full bg-primary/12 blur-xl pointer-events-none" />
      
      <div className="flex flex-col gap-6 relative z-10">
        {/* Clinic Branding */}
        <div className="flex items-center justify-between px-2">
          <Link href="/dashboard" className="flex items-center gap-3.5" onClick={() => setSidebarOpen(false)}>
            <div className="w-10 h-10 rounded-[12px] bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md shadow-primary/20 relative overflow-hidden group">
              <span className="absolute inset-0 bg-white/20 rounded-full scale-0 group-hover:scale-150 transition-transform duration-700" />
              <Activity className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-[15.5px] font-extrabold text-text-main leading-tight tracking-tight">
                ClinicCare
              </h2>
              <span className="text-[9.5px] text-text-muted font-black uppercase tracking-widest leading-none block mt-0.5">
                Aegis OS
              </span>
            </div>
          </Link>

          {/* Close button on mobile */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1.5 rounded-lg hover:bg-slate-100/50 text-text-sub transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>



        {/* Navigation Menu */}
        <nav className="flex flex-col gap-1.5 max-h-[calc(100vh-250px)] overflow-y-auto pr-1 scrollbar-none">
          {/* Dashboard Standalone Link */}
          <Link
            href="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className={`relative group flex items-center gap-3 px-3 py-2 text-[13px] font-bold rounded-[14px] transition-all duration-300 ${
              pathname === "/dashboard"
                ? "text-white shadow-md shadow-primary/20"
                : "text-text-sub hover:text-primary"
            }`}
          >
            {pathname === "/dashboard" ? (
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary rounded-[14px] -z-10 shadow-[0_4px_14px_rgba(20,184,166,0.3)]" />
            ) : (
              <div className="absolute inset-0 bg-primary/5 rounded-[14px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 -z-10" />
            )}
            <div className={`w-[34px] h-[34px] rounded-[10px] flex items-center justify-center transition-all duration-300 ${
              pathname === "/dashboard"
                ? "bg-white/20 text-white"
                : "bg-white/60 border border-slate-150 text-text-muted"
            }`}>
              <LayoutDashboard className="w-[16px] h-[16px]" />
            </div>
            <span className="font-semibold text-text-main" style={{ color: pathname === "/dashboard" ? '#FFFFFF' : '' }}>
              Dashboard
            </span>
          </Link>

          {/* Grouped Links */}
          {navigationGroups.map(group => {
            const filterItem = (name: string) => {
              if (!user) return true;
              const role = user.role;
              if (role === "receptionist") {
                return ["Dashboard", "Patients", "Appointments", "Prescription History", "Billing Desk", "Communication Center"].includes(name);
              }
              if (role === "doctor") {
                return ["Dashboard", "Patients", "Appointments", "Consultation Desk", "Prescription History", "Diagnostic Reports", "Billing Desk", "Communication Center", "Staff Directory", "Clinic Settings"].includes(name);
              }
              if (role === "admin") {
                return true;
              }
              return true;
            };

            const filteredGroupItems = group.items.filter(item => filterItem(item.name));
            if (filteredGroupItems.length === 0) return null;

            const isCollapsed = collapsedGroups[group.category];

            return (
              <div key={group.category} className="space-y-1 mt-1 border-t border-slate-100/50 pt-1">
                <button
                  type="button"
                  onClick={() => setCollapsedGroups(prev => ({ ...prev, [group.category]: !prev[group.category] }))}
                  className="w-full flex items-center justify-between px-2.5 py-1 text-[9.5px] text-text-muted font-black uppercase tracking-wider hover:text-primary transition-colors focus:outline-none"
                >
                  <span>{group.category}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isCollapsed ? "-rotate-90" : ""}`} />
                </button>

                {!isCollapsed && (
                  <div className="space-y-0.5 pl-0.5 animate-in slide-in-from-top-1 duration-150">
                    {filteredGroupItems.map(item => {
                      const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setSidebarOpen(false)}
                          className={`relative group flex items-center gap-3 px-3 py-2 text-[12.5px] font-bold rounded-[14px] transition-all duration-300 ${
                            isActive
                              ? "text-white shadow-md shadow-primary/20"
                              : "text-text-sub hover:text-primary"
                          }`}
                        >
                          {isActive ? (
                            <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary rounded-[14px] -z-10 shadow-[0_4px_14px_rgba(20,184,166,0.3)]" />
                          ) : (
                            <div className="absolute inset-0 bg-primary/5 rounded-[14px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 -z-10" />
                          )}
                          
                          {/* Styled Icon Container */}
                          <div className={`w-[34px] h-[34px] rounded-[10px] flex items-center justify-center transition-all duration-300 ${
                            isActive
                              ? "bg-white/20 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]"
                              : "bg-white/60 border border-slate-150 text-text-muted group-hover:border-primary/20 group-hover:bg-primary/5 group-hover:text-primary"
                          }`}>
                            <item.icon className="w-[16px] h-[16px] transition-transform duration-300 group-hover:scale-105" />
                          </div>
                          
                          <span className="font-semibold text-text-main group-hover:text-primary transition-colors duration-200" style={{ color: isActive ? '#FFFFFF' : '' }}>
                            {item.name}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="border-t border-slate-200/50 pt-4 flex flex-col gap-2 relative z-10">
        {/* Glowing heartbeat ECG waveform vector drawing */}
        <div className="h-6 opacity-45 relative overflow-hidden flex items-end">
          <svg viewBox="0 0 200 40" className="w-full h-6 text-primary filter drop-shadow-[0_0_3px_rgba(20,184,166,0.5)]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path className="animate-path-draw" d="M0,20 L50,20 L58,10 L64,30 L70,5 L76,25 L82,20 L130,20 L138,10 L144,30 L150,5 L156,25 L162,20 L200,20" />
          </svg>
        </div>

        {/* Doctor profile card */}
        <div className="flex items-center gap-3 px-1">
          <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200/60 flex items-center justify-center font-bold text-slate-700 text-xs shadow-inner relative flex-shrink-0">
            {user?.name ? user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "DR"}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-success border-2 border-white" />
          </div>
          <div className="min-w-0">
            <h4 className="text-[12.5px] font-bold text-text-main leading-tight truncate">{user?.name || "Dr. Sarah Connor"}</h4>
            <p className="text-[9.5px] text-text-muted mt-0.5 font-medium truncate capitalize">{user?.role ? user.role.replace("_", " ") : "Chief Cardiologist"}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar: Permanent Floating Sidebar */}
      <aside className="hidden md:block w-[280px] h-screen p-4 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-slate-950/20 backdrop-blur-[3px] z-45 md:hidden"
            />

            {/* Floating Drawer Container */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 w-[280px] h-full p-4 z-50 md:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
