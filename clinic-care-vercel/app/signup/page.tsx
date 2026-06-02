"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Activity,
  User,
  Building,
  Smartphone,
  Sparkles,
  ShieldCheck,
  Stethoscope,
  ArrowRight,
  MessageSquare,
  Lock
} from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  
  // Signup Details
  const [doctorName, setDoctorName] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [specialty, setSpecialty] = useState("General Medicine");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const specialtiesList = [
    "General Medicine",
    "Cardiology",
    "Pediatrics",
    "Gynecology",
    "Orthopedics",
    "Dermatology",
    "Dental Care",
    "Diagnostics / Labs"
  ];

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorName || !clinicName || !email || !password || mobileNumber.length < 10) return;
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await signup(email, password, doctorName, clinicName, "doctor");
      if (res.success) {
        router.push(`/onboarding?docName=${encodeURIComponent(doctorName)}&clinicName=${encodeURIComponent(clinicName)}&specialty=${encodeURIComponent(specialty)}`);
      } else {
        setErrorMsg(res.error || "Failed to create clinic account.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#F8FAFC] relative">
      {/* Decorative Blur Blobs */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-primary/10 rounded-full blur-[80px] pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-secondary/10 rounded-full blur-[80px] pointer-events-none -z-10" />

      {/* Main card */}
      <div className="bg-white border border-slate-200 shadow-xl rounded-[28px] max-w-xl w-full p-8 md:p-10 relative overflow-hidden">
        {/* Brand header */}
        <div className="flex items-center justify-between border-b border-slate-150 pb-5 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white">
              <Activity className="w-4.5 h-4.5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-[15.5px] font-extrabold text-slate-900 leading-none">ClinicCare</h2>
              <span className="text-[9.5px] text-primary font-black uppercase tracking-widest leading-none block mt-0.5">Aegis OS</span>
            </div>
          </div>
          <span className="text-[9.5px] text-primary font-black uppercase tracking-wider bg-primary/5 px-2.5 py-1 rounded-full flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Setup In 2 Minutes
          </span>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-danger/5 border border-danger/10 text-danger text-[11px] font-bold rounded-[14px] text-center">
            {errorMsg}
          </div>
        )}

        {/* Setup Details Form */}
        <form onSubmit={handleSignupSubmit} className="space-y-4 text-[11px] font-bold text-text-sub">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Doctor Name */}
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase tracking-wider">Doctor Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="e.g. Dr. Sarah Connor"
                  className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-primary shadow-inner"
                />
              </div>
            </div>

            {/* Clinic Name */}
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase tracking-wider">Clinic Name</label>
              <div className="relative">
                <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  placeholder="e.g. Apollo Diagnostics"
                  className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-primary shadow-inner"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Email Address */}
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. doctor@apollo.com"
                  className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-primary shadow-inner"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-primary shadow-inner"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Mobile Phone */}
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase tracking-wider">WhatsApp Mobile Phone</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-extrabold text-[12px] text-slate-400">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))}
                  placeholder="98765 43210"
                  className="w-full h-11 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-primary shadow-inner"
                />
              </div>
            </div>

            {/* Specialization select */}
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase tracking-wider">Medical Specialization</label>
              <div className="relative">
                <Stethoscope className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[11.5px] font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-primary appearance-none"
                >
                  {specialtiesList.map((spec) => (
                    <option key={spec} value={spec}>{spec}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Trial notification */}
          <div className="p-3 bg-secondary/5 border border-secondary/15 rounded-[14px] flex items-center gap-3 text-secondary text-[11.5px]">
            <ShieldCheck className="w-5 h-5 flex-shrink-0" />
            <span><b>Free Trial Active:</b> Enjoy 14-days full access to all queue systems, billing presets, and WhatsApp dispatches. No payment card required.</span>
          </div>

          <button
            type="submit"
            disabled={isLoading || !doctorName || !clinicName || !email || !password || mobileNumber.length < 10}
            className="w-full h-11 bg-primary hover:bg-primary/95 text-white font-bold text-[12.5px] rounded-[12px] transition-all flex items-center justify-center gap-2 hover:shadow-md disabled:opacity-50 disabled:pointer-events-none"
          >
            {isLoading ? "Provisioning Database..." : "Unlock 14-Day Free Access"}
            {!isLoading && <ArrowRight className="w-4.5 h-4.5" />}
          </button>
        </form>

        {/* Footer info */}
        <div className="mt-8 text-center text-[12px] font-bold text-slate-500 border-t border-slate-100 pt-6">
          Already registered?{" "}
          <Link href="/login" className="text-primary hover:underline font-extrabold">
            Doctor Login
          </Link>
        </div>
      </div>
    </div>
  );
}
