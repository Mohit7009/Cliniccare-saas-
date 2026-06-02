"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
  Activity,
  Shield,
  Smartphone,
  Mail,
  Lock,
  ArrowRight,
  CheckCircle,
  MessageSquare,
  Sparkles,
  Users,
  Clock,
  Key
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login, user } = useAuth();
  
  // Login type: "phone" | "email"
  const [loginMethod, setLoginMethod] = useState<"phone" | "email">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // OTP state
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otpCodes, setOtpCodes] = useState<string[]>(Array(6).fill(""));
  const [resendTimer, setResendTimer] = useState(30);
  const [otpChannel, setOtpChannel] = useState<"sms" | "whatsapp">("whatsapp");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);

  // OTP Countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOtpSent && resendTimer > 0) {
      timer = setTimeout(() => setResendTimer(prev => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [isOtpSent, resendTimer]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.length < 10) return;
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await login("", "", "phone", phoneNumber);
      if (res.success) {
        setIsOtpSent(true);
        setResendTimer(30);
      } else {
        setErrorMsg(res.error || "Failed to dispatch verification code.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (val: string, index: number) => {
    if (isNaN(Number(val))) return;
    const updated = [...otpCodes];
    updated[index] = val.slice(-1);
    setOtpCodes(updated);

    // Shift focus to next input
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && !otpCodes[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpCodes.join("");
    if (code.length < 6) return;
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await login("", "", "phone", phoneNumber);
      if (res.success) {
        router.push("/onboarding");
      } else {
        setErrorMsg(res.error || "Invalid OTP code entered.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await login(email, password, "email");
      if (res.success) {
        router.push("/dashboard");
      } else {
        setErrorMsg(res.error || "Invalid email or password.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push("/dashboard");
    }, 1200);
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* LEFT SIDE: Medical SaaS Info Column */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-50 border-r border-slate-200/50 p-12 flex-col justify-between relative overflow-hidden">
        {/* Glow Blobs */}
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-secondary/10 rounded-full blur-[80px] pointer-events-none" />

        {/* Brand info */}
        <div className="flex items-center gap-3 relative z-10 select-none">
          <div className="w-10 h-10 rounded-[12px] bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md">
            <Activity className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-[17px] font-extrabold text-slate-900 leading-none">ClinicCare</h2>
            <span className="text-[10px] text-primary font-black uppercase tracking-widest leading-none block mt-1">Aegis OS</span>
          </div>
        </div>

        {/* Core Showcase Card */}
        <div className="max-w-md mx-auto my-auto relative z-10 space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/5 border border-primary/10 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-primary stroke-[2.5]" />
            <span className="text-[9px] text-primary font-bold uppercase tracking-widest">Premium Clinic OS</span>
          </div>

          <h1 className="text-3xl font-black text-slate-900 leading-tight">
            Connect Your Reception, Billing & OPD.
          </h1>
          <p className="text-[13.5px] text-slate-500 leading-relaxed">
            Eliminate waiting room chaos, dispatch prescriptions instantly on WhatsApp, and generate GST billing receipts in a few clicks.
          </p>

          {/* Interactive Floating Card Mockup */}
          <div className="bg-white border border-slate-200/80 rounded-[20px] p-4 shadow-xl shadow-slate-100/50 space-y-3">
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold border-b border-slate-100 pb-2">
              <span>LOBBY OPD QUEUE</span>
              <span className="text-primary animate-pulse">● LIVE</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center bg-slate-50 border border-slate-100 p-2.5 rounded-[12px] text-[11px] font-bold text-slate-700">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 bg-primary text-white text-[9px] font-black rounded flex items-center justify-center">#01</span>
                  <span>Aarav Sharma</span>
                </div>
                <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-black uppercase">Consulting</span>
              </div>
              
              <div className="flex justify-between items-center bg-white border border-slate-100 p-2.5 rounded-[12px] text-[11px] font-bold text-slate-700 opacity-60">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 bg-slate-100 text-slate-400 text-[9px] font-black rounded flex items-center justify-center">#02</span>
                  <span>Priyanshi Sen</span>
                </div>
                <span className="text-[9px] bg-yellow-50 text-yellow-600 px-2 py-0.5 rounded-full font-black uppercase">Waiting</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security / Trust parameters */}
        <div className="flex items-center gap-6 text-slate-400 relative z-10 text-[11.5px] font-bold">
          <div className="flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-primary" />
            <span>256-bit HIPAA Encrypted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-primary" />
            <span>Daily Cloud Backups</span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Auth Form Column */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12">
        <div className="max-w-md w-full bg-white border border-slate-200 shadow-xl rounded-[28px] p-8 md:p-10 relative overflow-hidden">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-[22px] font-black text-slate-900 leading-tight">Welcome Back</h2>
            <p className="text-[12.5px] text-slate-500 mt-1">Select your preferred login method below.</p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-danger/5 border border-danger/10 text-danger text-[11px] font-bold rounded-[14px] text-center">
              {errorMsg}
            </div>
          )}

          {/* Toggle login methods */}
          <div className="flex bg-slate-100 p-1 rounded-[12px] mb-6 border border-slate-200">
            <button
              onClick={() => {
                setLoginMethod("phone");
                setIsOtpSent(false);
              }}
              className={`flex-1 py-2 text-center text-[11px] font-extrabold rounded-[8px] transition-all focus:outline-none ${
                loginMethod === "phone" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Mobile OTP Login
            </button>
            <button
              onClick={() => setLoginMethod("email")}
              className={`flex-1 py-2 text-center text-[11px] font-extrabold rounded-[8px] transition-all focus:outline-none ${
                loginMethod === "email" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Email & Password
            </button>
          </div>

          {/* Login content blocks */}
          <AnimatePresence mode="wait">
            {loginMethod === "phone" ? (
              !isOtpSent ? (
                // Send OTP Form
                <motion.form
                  key="phone-input-form"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  onSubmit={handleSendOtp}
                  className="space-y-4 text-[11px] font-bold text-text-sub"
                >
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider">Mobile Number</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-extrabold text-[12px] text-slate-400">
                        +91
                      </span>
                      <input
                        type="tel"
                        maxLength={10}
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                        placeholder="98765 43210"
                        className="w-full h-11 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-primary shadow-inner"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || phoneNumber.length < 10}
                    className="w-full h-11 bg-primary hover:bg-primary/95 text-white font-bold text-[12.5px] rounded-[12px] transition-all flex items-center justify-center gap-2 hover:shadow-md disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {isLoading ? "Dispatching code..." : "Send Verification OTP"}
                    {!isLoading && <ArrowRight className="w-4.5 h-4.5" />}
                  </button>
                </motion.form>
              ) : (
                // Verify OTP Form
                <motion.form
                  key="otp-verify-form"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  onSubmit={handleVerifyOtp}
                  className="space-y-5 text-[11px] font-bold text-text-sub"
                >
                  <div className="text-center p-3 bg-primary/5 border border-primary/10 rounded-[16px] text-primary">
                    Verification OTP dispatched to <b>+91 {phoneNumber}</b> via {otpChannel === "sms" ? "SMS" : "WhatsApp"}.
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider block text-center">
                      Enter 6-Digit Code
                    </label>
                    <div className="flex justify-between gap-2 max-w-xs mx-auto">
                      {otpCodes.map((val, idx) => (
                        <input
                          key={idx}
                          id={`otp-input-${idx}`}
                          type="text"
                          maxLength={1}
                          pattern="\d*"
                          value={val}
                          onChange={(e) => handleOtpChange(e.target.value, idx)}
                          onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                          className="w-10 h-11 border border-slate-200 bg-slate-50 text-center text-[16px] font-black text-slate-800 rounded-lg focus:outline-none focus:bg-white focus:border-primary"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Resend details & channels */}
                  <div className="flex justify-between items-center text-[11px] pt-1">
                    <span className="text-slate-400">
                      {resendTimer > 0 ? (
                        `Resend code in ${resendTimer}s`
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setResendTimer(30);
                            setOtpCodes(Array(6).fill(""));
                          }}
                          className="text-primary hover:underline"
                        >
                          Resend Code
                        </button>
                      )}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setOtpChannel("whatsapp")}
                        className={`px-2 py-1 rounded text-[9.5px] font-extrabold uppercase tracking-wide border ${
                          otpChannel === "whatsapp" ? "bg-green-50 text-green-600 border-green-200" : "bg-white text-slate-400 border-slate-200"
                        }`}
                      >
                        WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={() => setOtpChannel("sms")}
                        className={`px-2 py-1 rounded text-[9.5px] font-extrabold uppercase tracking-wide border ${
                          otpChannel === "sms" ? "bg-blue-50 text-blue-600 border-blue-200" : "bg-white text-slate-400 border-slate-200"
                        }`}
                      >
                        SMS
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || otpCodes.join("").length < 6}
                    className="w-full h-11 bg-gradient-to-r from-primary to-secondary text-white font-bold text-[12.5px] rounded-[12px] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    {isLoading ? "Validating code..." : "Confirm & Verify Code"}
                  </button>
                </motion.form>
              )
            ) : (
              // Email / Password Form
              <motion.form
                key="email-password-form"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handleEmailLogin}
                className="space-y-4 text-[11px] font-bold text-text-sub"
              >
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="doctor@cliniccare.in"
                      className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-primary shadow-inner"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider">Password</label>
                    <span className="text-[10.5px] text-primary hover:underline cursor-pointer">Forgot?</span>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-primary shadow-inner"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1 font-bold text-slate-500 text-[11.5px]">
                  <input type="checkbox" id="remember-me" className="rounded border-slate-300" />
                  <label htmlFor="remember-me" className="cursor-pointer">Remember this device</label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !email || !password}
                  className="w-full h-11 bg-primary hover:bg-primary/95 text-white font-bold text-[12.5px] rounded-[12px] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isLoading ? "Logging in..." : "Access Dashboard"}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Divider */}
          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-150" />
            </div>
            <span className="relative bg-white px-3.5 text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
              Or Connect With
            </span>
          </div>

          {/* Social login option */}
          <button
            onClick={handleOAuthLogin}
            disabled={isLoading}
            className="w-full h-11 border border-slate-200 bg-slate-50 hover:bg-slate-100 rounded-[12px] flex items-center justify-center gap-2.5 text-[12px] font-bold text-slate-650 transition-colors focus:outline-none disabled:opacity-50"
          >
            <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span>Sign in with Google Workspace</span>
          </button>

          {/* Link to Signup */}
          <div className="mt-8 text-center text-[12px] font-bold text-slate-500">
            Don't have an active clinic account?{" "}
            <Link href="/signup" className="text-primary hover:underline font-extrabold">
              Sign Up Now (2 mins)
            </Link>
          </div>

          {/* Quick Demo Login Selector */}
          <div className="mt-6 pt-6 border-t border-slate-150 space-y-3">
            <span className="text-[9.5px] text-text-muted font-black uppercase tracking-widest block text-center">
              Quick Demo Workspaces
            </span>
            <div className="grid grid-cols-2 gap-2.5 text-[10.5px] font-bold">
              <button
                type="button"
                onClick={() => {
                  setEmail("doctor@apollo.in");
                  setPassword("doctor123");
                  setLoginMethod("email");
                  setIsLoading(true);
                  login("doctor@apollo.in", "doctor123", "email")
                    .then(res => {
                      if (res.success) router.push("/dashboard");
                      else setErrorMsg(res.error || "Login failed");
                    })
                    .finally(() => setIsLoading(false));
                }}
                className="py-2.5 px-3 bg-primary/5 hover:bg-primary hover:text-white border border-primary/10 hover:border-transparent text-primary rounded-[12px] text-center transition-all focus:outline-none shadow-sm"
              >
                🩺 Doctor / Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("receptionist@apollo.in");
                  setPassword("receptionist123");
                  setLoginMethod("email");
                  setIsLoading(true);
                  login("receptionist@apollo.in", "receptionist123", "email")
                    .then(res => {
                      if (res.success) router.push("/dashboard");
                      else setErrorMsg(res.error || "Login failed");
                    })
                    .finally(() => setIsLoading(false));
                }}
                className="py-2.5 px-3 bg-primary/5 hover:bg-primary hover:text-white border border-primary/10 hover:border-transparent text-primary rounded-[12px] text-center transition-all focus:outline-none shadow-sm"
              >
                📋 Receptionist
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
