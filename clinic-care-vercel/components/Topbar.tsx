"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useShell } from "@/context/ShellContext";
import { Search, Bell, Menu, ChevronDown, CheckCircle, MapPin, Sparkles, Clock } from "lucide-react";

import { useAuth } from "@/context/AuthContext";

export default function Topbar() {
  const { setSidebarOpen } = useShell();
  const { user, switchRole, logout, setSessionLocked } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const [searchFocused, setSearchFocused] = useState(false);
  const [currentTime, setCurrentTime] = useState("");

  // Clock ticker hook
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      setCurrentTime(
        date.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }) + " • " + date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const getPageTitle = () => {
    if (pathname === "/dashboard") return "Overview Dashboard";
    const path = pathname?.replace("/dashboard", "").replace("/", "") || "";
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  return (
    <header className="glass-topbar w-full h-[72px] px-6 md:px-8 flex items-center justify-between z-30 select-none flex-shrink-0">
      <div className="flex items-center gap-4">
        {/* Mobile Sidebar Hamburger Toggle */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="md:hidden p-2 rounded-[12px] bg-slate-100/60 hover:bg-slate-200/60 text-text-sub transition-colors focus:outline-none"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Title & Branch Context */}
        <div className="hidden sm:block">
          <h1 className="text-[16px] font-extrabold text-text-main leading-tight tracking-tight">
            {getPageTitle()}
          </h1>
          <div className="flex items-center gap-2.5 mt-1.5">
            {/* System Status */}
            <div className="flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-primary-emerald" />
              <span className="text-[10px] text-text-muted font-bold">
                EHR Secures Syncing
              </span>
            </div>
            {/* Localized Branch Badge */}
            <div className="flex items-center gap-1 px-2.5 py-0.5 bg-primary/5 border border-primary/10 rounded-full">
              <MapPin className="w-2.5 h-2.5 text-primary" />
              <span className="text-[8.5px] text-primary font-extrabold uppercase tracking-wider">
                {user?.clinic_name || "Apollo Clinic, Bengaluru"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Center Search Bar & AI assistant quick access */}
      <div className="flex-1 max-w-md mx-6 md:mx-12 hidden md:block">
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-[15px] h-[15px] transition-colors duration-250 ${
                searchFocused ? "text-primary" : "text-text-muted"
              }`}
            />
            <input
              type="text"
              placeholder="Search patients, actions... (Ctrl + K)"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                window.dispatchEvent(new CustomEvent("open-command-bar"));
              }}
              onFocus={(e) => {
                e.target.blur();
                window.dispatchEvent(new CustomEvent("open-command-bar"));
              }}
              className="w-full h-10 pl-10 pr-4 bg-white/70 border border-slate-200/80 rounded-[14px] text-[12px] text-text-main placeholder-slate-400 cursor-pointer focus:outline-none hover:border-slate-350 hover:bg-white transition-all duration-300"
            />
          </div>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {/* Real-time Ticker */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-[12px] text-[11px] font-bold text-text-sub">
          <Clock className="w-3.5 h-3.5 text-primary" />
          <span>{currentTime || "Loading..."}</span>
        </div>

        {/* Notifications Icon with active glow */}
        <button className="relative w-10 h-10 rounded-[14px] bg-white border border-slate-200/50 hover:bg-slate-50 flex items-center justify-center text-text-sub transition-all duration-200 shadow-sm shadow-slate-100 group">
          <Bell className="w-[17px] h-[17px] group-hover:rotate-12 transition-transform duration-200" />
          {/* Pulsing indicator removed */}
        </button>

        {/* Profile Dropdown */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200/60 relative">
          <button 
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 hover:opacity-85 transition-opacity focus:outline-none"
          >
            <div className="w-9 h-9 rounded-[12px] bg-gradient-to-tr from-primary/15 to-secondary/15 border border-primary/20 flex items-center justify-center font-bold text-primary text-[12.5px] shadow-sm">
              {user?.name ? user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "SC"}
            </div>
            <div className="hidden sm:block text-left">
              <span className="block text-[12.5px] font-extrabold text-text-main leading-tight">
                {user?.name || "Dr. Connor"}
              </span>
              <span className="block text-[9.5px] text-text-muted mt-0.5 leading-none font-bold capitalize">
                {user?.role ? user.role.replace("_", " ") : "Aegis Admin"}
              </span>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-text-muted hidden sm:block transition-transform duration-250 ${menuOpen ? "rotate-180" : ""}`} />
          </button>

          {/* Account Dropdown */}
          {menuOpen && (
            <>
              {/* Invisible click overlay */}
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              
              <div className="absolute right-0 top-full mt-2.5 w-56 bg-white border border-slate-200/80 rounded-[18px] shadow-xl p-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200 text-left">
                {/* User info */}
                <div className="p-3 border-b border-slate-100/80 space-y-0.5 text-left select-none">
                  <span className="block text-[12px] font-extrabold text-text-main leading-tight truncate">{user?.name}</span>
                  <span className="block text-[9px] text-text-muted font-bold truncate">{user?.email}</span>
                </div>

                {/* Main Action Links */}
                <div className="py-1">
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      setSessionLocked(true);
                    }}
                    className="w-full text-left px-3 py-2 text-[11px] font-extrabold text-text-sub hover:bg-slate-50 rounded-[10px] flex items-center gap-2 focus:outline-none transition-colors"
                  >
                    🔒 Lock Workspace
                  </button>
                </div>

                {/* Role Switcher Section (Demo/Fast Switch) */}
                <div className="border-t border-slate-100/80 pt-2 pb-1">
                  <span className="px-3 py-1 text-[8.5px] text-text-muted font-black uppercase tracking-wider block">Quick Switch (Demo Mode)</span>
                  <div className="mt-1 space-y-0.5">
                    {user?.role !== "admin" && (
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          if (switchRole) switchRole("admin");
                        }}
                        className="w-full text-left px-3 py-1.5 text-[10.5px] font-bold text-text-sub hover:bg-primary/5 hover:text-primary rounded-[8px] flex items-center gap-1.5 focus:outline-none transition-colors"
                      >
                        🔑 Clinic Admin
                      </button>
                    )}
                    {user?.role !== "doctor" && (
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          if (switchRole) switchRole("doctor");
                        }}
                        className="w-full text-left px-3 py-1.5 text-[10.5px] font-bold text-text-sub hover:bg-primary/5 hover:text-primary rounded-[8px] flex items-center gap-1.5 focus:outline-none transition-colors"
                      >
                        🩺 Doctor Profile
                      </button>
                    )}
                    {user?.role !== "receptionist" && (
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          if (switchRole) switchRole("receptionist");
                        }}
                        className="w-full text-left px-3 py-1.5 text-[10.5px] font-bold text-text-sub hover:bg-primary/5 hover:text-primary rounded-[8px] flex items-center gap-1.5 focus:outline-none transition-colors"
                      >
                        📋 Receptionist
                      </button>
                    )}
                  </div>
                </div>

                {/* Logout Button */}
                <div className="border-t border-slate-100/80 pt-2">
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      logout().then(() => router.push("/login"));
                    }}
                    className="w-full text-left px-3 py-2 text-[11px] font-extrabold text-red-600 hover:bg-red-50 rounded-[10px] flex items-center gap-2 focus:outline-none transition-colors"
                  >
                    🚪 Log Out Session
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
