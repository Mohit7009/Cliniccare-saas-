"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  Building,
  User,
  Clock,
  Sparkles,
  CheckCircle,
  Plus,
  ArrowRight,
  ArrowLeft,
  Upload,
  MessageSquare,
  PenTool,
  Lock,
  Calendar,
  Smartphone,
  Phone,
  ShieldCheck,
  Check,
  Video,
  X,
  FileText,
  BadgePercent,
  Play
} from "lucide-react";

function OnboardingWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Search parameters for default credentials from Signup
  const defaultDocName = searchParams?.get("docName") || "";
  const defaultClinicName = searchParams?.get("clinicName") || "";
  const defaultSpecialty = searchParams?.get("specialty") || "General Medicine";

  // Step state: 1 (Welcome), 2 (Clinic Setup), 3 (Doctor Setup), 4 (Preferences), 5 (Checklist Summary)
  const [step, setStep] = useState(1);
  const [demoOpen, setDemoOpen] = useState(false);

  // Step 2 States: Clinic Details
  const [clinicName, setClinicName] = useState(defaultClinicName || "Apollo Diagnostics");
  const [clinicType, setClinicType] = useState("Polyclinic");
  const [clinicPhone, setClinicPhone] = useState("+91 98765 00000");
  const [clinicAddress, setClinicAddress] = useState("MG Road, Bengaluru, Karnataka");
  const [clinicGST, setClinicGST] = useState("29AAAAA0000A1Z5");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Step 3 States: Doctor Profiles
  const [docName, setDocName] = useState(defaultDocName || "Dr. Sarah Connor");
  const [specialty, setSpecialty] = useState(defaultSpecialty);
  const [consultFee, setConsultFee] = useState("450");
  const [opdStart, setOpdStart] = useState("10:00 AM");
  const [opdEnd, setOpdEnd] = useState("06:00 PM");
  
  // Interactive Signature Canvas States
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signatureSaved, setSignatureSaved] = useState(false);

  // Step 4 States: Workflow Preferences
  const [enableTokenQueue, setEnableTokenQueue] = useState(true);
  const [slotDuration, setSlotDuration] = useState("15 Mins");
  const [followUpOffset, setFollowUpOffset] = useState("7 Days");
  const [whatsappReceipts, setWhatsappReceipts] = useState(true);
  const [queueBehavior, setQueueBehavior] = useState("Manual Call"); // Manual Call vs Auto Next

  // Receptionist States
  const [receptionistName, setReceptionistName] = useState("Anjali Gupta");
  const [receptionistUser, setReceptionistUser] = useState("receptionist123");
  const [receptionistPin, setReceptionistPin] = useState("1234");
  
  // WhatsApp States
  const [whatsappPhone, setWhatsappPhone] = useState("+91 99000 88000");
  const [whatsappPaired, setWhatsappPaired] = useState(false);
  const [isPairing, setIsPairing] = useState(false);

  // Signature canvas handlers
  useEffect(() => {
    if (step === 3 && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.strokeStyle = "#14B8A6"; // Primary theme color
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
      }
    }
  }, [step]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        setSignatureSaved(true);
        const dataUrl = canvas.toDataURL();
        localStorage.setItem("aegis_doc_signature_data", dataUrl);
      }
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (e.type === "mousedown" || e.type === "touchstart") {
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const clearSignature = () => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setSignatureSaved(false);
        localStorage.removeItem("aegis_doc_signature");
        localStorage.removeItem("aegis_doc_signature_data");
      }
    }
  };

  // Logo file upload simulator
  const handleLogoUploadSim = () => {
    setLogoPreview(
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100' height='100' rx='24' fill='%2314B8A6' fill-opacity='0.1'/><circle cx='50' cy='50' r='20' fill='%2314B8A6'/><path d='M42,50 h16 M50,42 v16' stroke='white' stroke-width='4' stroke-linecap='round'/></svg>"
    );
  };

  const handleNextStep = () => {
    setStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    setStep((prev) => prev - 1);
  };

  const handleOnboardingComplete = () => {
    // Clear checklist item local storages to initial state (ready to complete)
    localStorage.setItem("aegis_first_time", "true");
    localStorage.removeItem("aegis_celebrated");
    localStorage.removeItem("aegis_task_add_patient");
    localStorage.removeItem("aegis_task_create_prescription");
    localStorage.removeItem("aegis_task_generate_bill");
    localStorage.removeItem("aegis_task_upload_logo");
    localStorage.removeItem("aegis_task_configure_gst");
    
    // Save signature configuration
    if (signatureSaved) {
      localStorage.setItem("aegis_doc_signature", "true");
    } else {
      localStorage.removeItem("aegis_doc_signature");
      localStorage.removeItem("aegis_doc_signature_data");
    }
    localStorage.setItem("aegis_clinic_name", clinicName);
    localStorage.setItem("aegis_doc_name", docName);
    
    // Save Phase 8 Onboarding credentials & configs
    localStorage.setItem("aegis_receptionist_name", receptionistName);
    localStorage.setItem("aegis_receptionist_user", receptionistUser);
    localStorage.setItem("aegis_receptionist_pin", receptionistPin);
    localStorage.setItem("aegis_whatsapp_phone", whatsappPhone);
    localStorage.setItem("aegis_whatsapp_paired", whatsappPaired ? "true" : "false");
    
    localStorage.setItem("aegis_consult_fee", consultFee);
    localStorage.setItem("aegis_specialty", specialty);
    localStorage.setItem("aegis_opd_start", opdStart);
    localStorage.setItem("aegis_opd_end", opdEnd);
    localStorage.setItem("aegis_slot_duration", slotDuration);
    localStorage.setItem("aegis_followup_offset", followUpOffset);
    localStorage.setItem("aegis_whatsapp_receipts", whatsappReceipts ? "true" : "false");

    // Redirect to dashboard with first_time parameter
    router.push("/dashboard?first_time=true");
  };

  const getProgressPercentage = () => {
    return Math.round(((step - 1) / 4) * 100);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-6 bg-slate-50 select-none">
      
      {/* Background medical decorations */}
      <div className="bg-orb-teal top-[10%] left-[5%] pointer-events-none" />
      <div className="bg-orb-mint bottom-[10%] right-[5%] pointer-events-none" />

      {/* Main card */}
      <div className="bg-white border border-slate-200 shadow-xl rounded-[28px] max-w-5xl w-full p-6 md:p-8 relative flex flex-col justify-between overflow-hidden">
        
        {/* Onboarding progress header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-sm">
              <Activity className="w-4.5 h-4.5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-[14px] font-extrabold text-slate-900 leading-none">ClinicCare</h2>
              <span className="text-[9px] text-primary font-black uppercase tracking-widest leading-none block mt-1">Aegis OS</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right text-[10.5px]">
              <span className="font-extrabold text-text-main">{getProgressPercentage()}% Configured</span>
              <span className="text-text-muted font-medium mt-0.5">Setup takes only 2 minutes</span>
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((idx) => (
                <span
                  key={idx}
                  className={`w-6 h-1.5 rounded-full transition-colors ${
                    step >= idx ? "bg-primary" : "bg-slate-150"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Step Content */}
        <div className="flex-1">
          
          {/* STEP 1: WELCOME SCREEN */}
          {step === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-4 animate-in fade-in duration-300">
              <div className="lg:col-span-7 space-y-6 text-[11px] font-bold text-text-sub">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/5 border border-primary/10 rounded-full">
                    <Sparkles className="w-3.5 h-3.5 text-primary stroke-[2.5]" />
                    <span className="text-[9.5px] text-primary font-bold uppercase tracking-widest">Clinic Setup Wizard</span>
                  </div>
                  <h1 className="text-3xl font-black text-slate-900 leading-tight">
                    Transform your clinic operations.
                  </h1>
                  <p className="text-[13px] text-slate-500 font-semibold leading-relaxed">
                    Welcome to Aegis OS. Streamline patient check-in queues, compile digital prescriptions (Rx), send instant PDF invoices on WhatsApp, and manage diagnostics billing in a few guided steps.
                  </p>
                </div>

                <div className="space-y-3 bg-slate-50 border border-slate-100 p-4 rounded-[20px] text-slate-750 text-[11.5px]">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary-emerald/10 border border-primary-emerald/20 flex items-center justify-center text-primary-emerald">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                    <span>Instant WhatsApp Prescription Dispatches</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary-emerald/10 border border-primary-emerald/20 flex items-center justify-center text-primary-emerald">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                    <span>GST-Compliant Diagnostics & OPD Billing</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary-emerald/10 border border-primary-emerald/20 flex items-center justify-center text-primary-emerald">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                    <span>Lobby Token Triage Monitor Dashboard</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    onClick={handleNextStep}
                    className="w-full sm:w-auto px-6 h-11 bg-primary hover:bg-primary/95 text-white font-black text-[12.5px] rounded-[12px] transition-all flex items-center justify-center gap-2 hover:shadow-md hover:shadow-primary/10"
                  >
                    <span>Start Clinic Setup</span>
                    <ArrowRight className="w-4.5 h-4.5" />
                  </button>
                  <button
                    onClick={() => setDemoOpen(true)}
                    className="w-full sm:w-auto px-6 h-11 bg-white border border-slate-250 hover:bg-slate-100 text-text-sub font-black text-[12.5px] rounded-[12px] transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Play className="w-4 h-4 text-primary fill-primary" />
                    <span>Watch Quick Demo</span>
                  </button>
                </div>
              </div>

              {/* Graphic Illustration Column */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-sm aspect-square bg-slate-50 border border-slate-200/50 rounded-[28px] p-6 flex flex-col justify-between relative shadow-inner overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/5 to-transparent rounded-bl-[80px]" />
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold border-b border-slate-100 pb-2.5">
                    <span>AEGIS CLINICAL DASHBOARD</span>
                    <span className="text-primary-emerald">● SYSTEM ONLINE</span>
                  </div>
                  
                  {/* Clean SVG Mock workspace */}
                  <svg className="w-full h-44 text-slate-300" viewBox="0 0 200 120" fill="none">
                    <rect x="10" y="10" width="60" height="30" rx="8" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1.5" />
                    <circle cx="25" cy="25" r="7" fill="#14B8A6" fillOpacity="0.2" />
                    <rect x="36" y="21" width="24" height="4" rx="2" fill="#94A3B8" />
                    <rect x="36" y="27" width="16" height="3" rx="1.5" fill="#CBD5E1" />

                    <rect x="80" y="10" width="110" height="100" rx="12" fill="white" stroke="#E2E8F0" strokeWidth="1.5" />
                    <rect x="92" y="24" width="30" height="6" rx="3" fill="#14B8A6" />
                    <rect x="92" y="36" width="86" height="4" rx="2" fill="#E2E8F0" />
                    <rect x="92" y="44" width="60" height="4" rx="2" fill="#E2E8F0" />

                    <circle cx="104" cy="72" r="8" fill="#F1F5F9" />
                    <rect x="116" y="68" width="40" height="5" rx="2" fill="#64748B" />
                    <rect x="116" y="76" width="24" height="3" rx="1.5" fill="#94A3B8" />

                    <circle cx="104" cy="94" r="8" fill="#F1F5F9" />
                    <rect x="116" y="90" width="48" height="5" rx="2" fill="#64748B" />
                    <rect x="116" y="98" width="16" height="3" rx="1.5" fill="#94A3B8" />
                  </svg>

                  <div className="flex gap-2 text-[9px] font-bold text-slate-450 uppercase mt-2">
                    <span className="px-2 py-1 bg-white border border-slate-200 rounded-md">Prescriptions</span>
                    <span className="px-2 py-1 bg-white border border-slate-200 rounded-md">Queue Monitor</span>
                    <span className="px-2 py-1 bg-white border border-slate-200 rounded-md">GST Invoice</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: CLINIC DETAILS CONFIGURATION */}
          {step === 2 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4 animate-in fade-in duration-200 text-[11px] font-bold text-text-sub">
              {/* Form panel */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <h3 className="text-[18px] font-black text-slate-900 leading-none">Register your clinic</h3>
                  <p className="text-[12.5px] text-slate-500 mt-1">Configure your business header details to stamp invoice printouts.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  {/* Logo Upload Box */}
                  <div className="sm:col-span-4 flex flex-col items-center">
                    <span className="text-[10px] text-text-muted uppercase tracking-wider block mb-1.5">Clinic Stamp / Logo</span>
                    <div
                      onClick={handleLogoUploadSim}
                      className="w-24 h-24 border border-dashed border-slate-300 hover:border-primary rounded-[20px] bg-slate-50 hover:bg-primary/5 flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group shadow-inner"
                    >
                      {logoPreview ? (
                        <img src={logoPreview} alt="Logo Preview" className="w-full h-full object-contain p-2" />
                      ) : (
                        <>
                          <Upload className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                          <span className="text-[9.5px] text-slate-400 mt-1.5 font-bold">Upload Sim</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-8 space-y-4">
                    {/* Clinic Name */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase tracking-wider">Clinic Name</label>
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={clinicName}
                          onChange={(e) => setClinicName(e.target.value)}
                          className="w-full h-10 pl-9 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-primary shadow-inner"
                        />
                      </div>
                    </div>

                    {/* Clinic Type */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase tracking-wider">Practice Type</label>
                      <select
                        value={clinicType}
                        onChange={(e) => setClinicType(e.target.value)}
                        className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12.5px] font-bold text-slate-800 focus:outline-none"
                      >
                        <option value="Polyclinic">Polyclinic / Multi-Specialty</option>
                        <option value="General OPD">General OPD Practice</option>
                        <option value="Pediatrics Clinic">Pediatric Clinic</option>
                        <option value="Dental Center">Dental Care Center</option>
                        <option value="Diagnostics Lab">Diagnostic & Pathology Lab</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Support Phone */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider">Support Contact Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={clinicPhone}
                        onChange={(e) => setClinicPhone(e.target.value)}
                        className="w-full h-10 pl-9 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[12.5px] text-slate-800 focus:outline-none focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* GSTIN */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider">GSTIN Number (Optional)</label>
                    <input
                      type="text"
                      value={clinicGST}
                      onChange={(e) => setClinicGST(e.target.value.toUpperCase())}
                      placeholder="e.g. 29AAAAA0000A1Z5"
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12.5px] text-slate-800 focus:outline-none focus:bg-white"
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted uppercase tracking-wider">Clinic Address</label>
                  <input
                    type="text"
                    required
                    value={clinicAddress}
                    onChange={(e) => setClinicAddress(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12.5px] text-slate-800 focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              {/* Sidebar Live Preview */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-sm bg-slate-50 border border-slate-200/50 rounded-[28px] p-5 flex flex-col justify-between shadow-inner relative">
                  <div className="absolute top-2 right-4 text-[8px] text-primary font-black uppercase tracking-wider">
                    LIVE BRANDING PREVIEW
                  </div>
                  
                  {/* Mock GST Invoice Header Letterhead */}
                  <div className="bg-white border border-slate-250 p-4 rounded-[16px] space-y-3 shadow-md">
                    <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2">
                        {logoPreview ? (
                          <img src={logoPreview} alt="Logo" className="w-8 h-8 object-contain" />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            <Building className="w-4 h-4" />
                          </div>
                        )}
                        <div>
                          <h4 className="text-[11.5px] font-black text-slate-800 truncate max-w-[150px]">{clinicName || "My Clinic"}</h4>
                          <span className="text-[8px] text-text-muted block leading-none mt-0.5">{clinicType}</span>
                        </div>
                      </div>
                      <div className="text-right text-[8px] text-text-muted leading-tight font-semibold">
                        <span>{clinicPhone}</span>
                        <span className="block mt-0.5 truncate max-w-[120px]">{clinicAddress}</span>
                      </div>
                    </div>

                    <div className="space-y-2 py-1 text-[9px] text-text-sub">
                      <div className="flex justify-between">
                        <span>GSTIN Parameter:</span>
                        <span className="font-extrabold text-slate-800">{clinicGST || "Exempt"}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-100 pt-2 font-black text-slate-800 text-[10px]">
                        <span>Consultation co-pay:</span>
                        <span>₹450.00</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-[9.5px] text-text-muted font-bold text-center leading-normal mt-3">
                    Clinic parameters automatically sync with print invoice letterheads and receipt receipts.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: DOCTOR SETUP & CANVAS SIGNATURE PAD */}
          {step === 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4 animate-in fade-in duration-200 text-[11px] font-bold text-text-sub">
              {/* Form panel */}
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <h3 className="text-[18px] font-black text-slate-900 leading-none">Doctor specification</h3>
                  <p className="text-[12.5px] text-slate-500 mt-1">Configure your specialization, daily consultation fees, and stage digital signatures.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Doctor Name */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider">Doctor Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={docName}
                        onChange={(e) => setDocName(e.target.value)}
                        className="w-full h-10 pl-9 pr-4 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Specialization select */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider">Specialization</label>
                    <select
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[11.5px] font-bold text-slate-800 focus:outline-none"
                    >
                      <option value="General Medicine">General Medicine</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Gynecology">Gynecology</option>
                      <option value="Orthopedics">Orthopedics</option>
                      <option value="Dermatology">Dermatology</option>
                      <option value="Dental Care">Dental Care</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Consult Fee */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider">Consult Fee (₹)</label>
                    <input
                      type="number"
                      required
                      value={consultFee}
                      onChange={(e) => setConsultFee(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-slate-800 focus:outline-none"
                    />
                  </div>

                  {/* Timings */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider">OPD Start Hour</label>
                    <select
                      value={opdStart}
                      onChange={(e) => setOpdStart(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[11.5px] focus:outline-none"
                    >
                      <option value="09:00 AM">09:00 AM</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="02:00 PM">02:00 PM</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider">OPD End Hour</label>
                    <select
                      value={opdEnd}
                      onChange={(e) => setOpdEnd(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[11.5px] focus:outline-none"
                    >
                      <option value="01:00 PM">01:00 PM</option>
                      <option value="05:00 PM">05:00 PM</option>
                      <option value="06:00 PM">06:00 PM</option>
                      <option value="08:00 PM">08:00 PM</option>
                    </select>
                  </div>
                </div>

                {/* Digital Signature Drawing Canvas Pad */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] text-text-muted uppercase tracking-wider">
                    <span>Draw Digital Signature on canvas</span>
                    {signatureSaved && <span className="text-primary-emerald font-black">✓ Signature Saved</span>}
                  </div>

                  <div className="border border-slate-200 rounded-[20px] overflow-hidden bg-slate-50 relative shadow-inner">
                    <canvas
                      ref={canvasRef}
                      width={500}
                      height={90}
                      onMouseDown={startDrawing}
                      onMouseUp={stopDrawing}
                      onMouseMove={draw}
                      onTouchStart={startDrawing}
                      onTouchEnd={stopDrawing}
                      onTouchMove={draw}
                      className="w-full h-24 cursor-crosshair touch-none"
                    />
                    <div className="absolute bottom-2 right-2 flex gap-2">
                      <button
                        type="button"
                        onClick={clearSignature}
                        className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[9px] text-slate-500 font-bold transition-all focus:outline-none shadow-sm"
                      >
                        Clear Pad
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar Live Preview */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-sm bg-slate-50 border border-slate-200/50 rounded-[28px] p-5 flex flex-col justify-between shadow-inner relative">
                  <div className="absolute top-2 right-4 text-[8px] text-primary font-black uppercase tracking-wider">
                    DIGITAL PRESCRIPTION PREVIEW
                  </div>

                  {/* Mock Rx Pad */}
                  <div className="bg-white border border-slate-250 p-4 rounded-[16px] space-y-3 shadow-md flex-1 flex flex-col justify-between min-h-[220px]">
                    <div>
                      {/* Doctor info */}
                      <div className="border-b border-slate-100 pb-2 mb-2">
                        <h4 className="text-[12px] font-black text-slate-800 leading-tight">{docName || "Dr. Assigned"}</h4>
                        <span className="text-[8.5px] text-primary font-black block mt-0.5">{specialty}</span>
                        <span className="text-[8px] text-text-muted mt-0.5 block leading-none font-medium">Timings: {opdStart} - {opdEnd} • Consult Fee: ₹{consultFee}</span>
                      </div>

                      {/* Mock Rx Content */}
                      <div className="space-y-1.5 text-[9px] font-bold text-text-sub py-1">
                        <span className="text-primary font-black block text-[11px] italic">Rx</span>
                        <div className="flex justify-between items-center bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                          <span>Tab. Paracetamol 650mg</span>
                          <span className="text-primary text-[8px] font-extrabold uppercase">1-0-1 (5 Days)</span>
                        </div>
                      </div>
                    </div>

                    {/* Signature block */}
                    <div className="flex justify-end pt-3 border-t border-slate-100">
                      <div className="text-right text-[8px] text-text-muted leading-tight font-semibold">
                        <div className="h-8 flex items-center justify-center overflow-hidden w-20">
                          {signatureSaved ? (
                            <span className="font-serif italic text-primary text-[14px]">Staged Signature</span>
                          ) : (
                            <span className="text-[7.5px] text-slate-400 italic">No signature</span>
                          )}
                        </div>
                        <span className="block border-t border-slate-100 pt-1 text-center font-bold uppercase tracking-wider">Doctor Seal</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: WORKFLOW & DESK SETUP */}
          {step === 4 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4 animate-in fade-in duration-200 text-[11px] font-bold text-text-sub">
              {/* Form Panel */}
              <div className="lg:col-span-7 space-y-4 max-h-[50vh] overflow-y-auto pr-2 scrollbar-none">
                <div>
                  <h3 className="text-[18px] font-black text-slate-900 leading-none">Workflow & Reception Setup</h3>
                  <p className="text-[12.5px] text-slate-500 mt-1">Configure lobby queue preferences, WhatsApp receipts, and staff accounts.</p>
                </div>

                <div className="space-y-4">
                  {/* Receptionist Account Creation */}
                  <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-[18px] space-y-3">
                    <span className="text-[10px] text-primary font-black uppercase tracking-wider block">1. Receptionist Desk Account</span>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-5 space-y-1">
                        <label className="text-[9.5px] text-text-muted uppercase">Receptionist Full Name</label>
                        <input
                          type="text"
                          required
                          value={receptionistName}
                          onChange={(e) => {
                            setReceptionistName(e.target.value);
                            setReceptionistUser(e.target.value.toLowerCase().replace(/\s+/g, "") + "123");
                          }}
                          className="w-full h-9 px-3 bg-white border border-slate-200 rounded-[10px] text-[11.5px] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4 space-y-1">
                        <label className="text-[9.5px] text-text-muted uppercase">Login Username</label>
                        <input
                          type="text"
                          required
                          value={receptionistUser}
                          onChange={(e) => setReceptionistUser(e.target.value)}
                          className="w-full h-9 px-3 bg-white border border-slate-200 rounded-[10px] text-[11.5px] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-3 space-y-1">
                        <label className="text-[9.5px] text-text-muted uppercase">4-Digit PIN</label>
                        <input
                          type="password"
                          required
                          maxLength={4}
                          value={receptionistPin}
                          onChange={(e) => setReceptionistPin(e.target.value.replace(/\D/g, ""))}
                          className="w-full h-9 px-3 bg-white border border-slate-200 rounded-[10px] text-[11.5px] focus:outline-none text-center font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* WhatsApp API Pairing Section */}
                  <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-[18px] space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-primary font-black uppercase tracking-wider">2. WhatsApp Sender Gateway</span>
                      <span className={`px-2 py-0.5 text-[8.5px] font-black uppercase tracking-wider rounded ${
                        whatsappPaired ? "bg-success/15 text-success" : "bg-warning/15 text-warning"
                      }`}>
                        {whatsappPaired ? "✓ Connected" : "Pairing Pending"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                      <div className="sm:col-span-7 space-y-3">
                        <div className="space-y-1">
                          <label className="text-[9.5px] text-text-muted uppercase">Gateway Phone Number</label>
                          <input
                            type="text"
                            required
                            placeholder="+91 99000 88000"
                            value={whatsappPhone}
                            onChange={(e) => setWhatsappPhone(e.target.value)}
                            className="w-full h-9 px-3 bg-white border border-slate-200 rounded-[10px] text-[11.5px] focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (whatsappPaired) {
                              setWhatsappPaired(false);
                            } else {
                              setIsPairing(true);
                              setTimeout(() => {
                                setIsPairing(false);
                                setWhatsappPaired(true);
                              }, 2000);
                            }
                          }}
                          disabled={isPairing}
                          className={`w-full h-9 text-[11px] font-black rounded-[10px] border transition-all focus:outline-none ${
                            whatsappPaired 
                              ? "bg-red-50 text-red-650 border-red-200/50 hover:bg-red-100" 
                              : "bg-primary text-white border-primary/20 hover:shadow-md hover:shadow-primary/10"
                          }`}
                        >
                          {isPairing ? "Scanning pairing tokens..." : whatsappPaired ? "Disconnect Gateway" : "Simulate QR Pairing Code"}
                        </button>
                      </div>

                      {/* Mock Pairing QR Block */}
                      <div className="sm:col-span-5 flex flex-col items-center justify-center border border-slate-200 bg-white rounded-[14px] p-2.5 h-[100px] relative overflow-hidden shadow-inner">
                        {isPairing ? (
                          <div className="flex flex-col items-center justify-center text-center space-y-1">
                            <span className="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                            <span className="text-[8px] text-slate-400">Loading pairing...</span>
                          </div>
                        ) : whatsappPaired ? (
                          <div className="flex flex-col items-center text-center text-success">
                            <CheckCircle className="w-6 h-6 animate-bounce" />
                            <span className="text-[9px] font-bold mt-1">Gateway Configured</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-1.5 opacity-80">
                            {/* Dummy QR representation */}
                            <div className="w-12 h-12 bg-slate-900 p-1 flex flex-wrap gap-0.5 items-center justify-center rounded">
                              <span className="w-2.5 h-2.5 bg-white rounded-xs" />
                              <span className="w-2.5 h-2.5 bg-white rounded-xs" />
                              <span className="w-2.5 h-2.5 bg-white rounded-xs" />
                              <span className="w-2.5 h-2.5 bg-white rounded-xs" />
                            </div>
                            <span className="text-[8.5px] text-slate-400 font-bold block leading-none">WhatsApp API QR</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* General Preferences Column */}
                  <div className="border-t border-slate-200/50 pt-3 space-y-3">
                    <span className="text-[10px] text-primary font-black uppercase tracking-wider block">3. Lobby & Wait Time Settings</span>
                    
                    {/* Lobby Queue Token Switch */}
                    <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/60 rounded-[14px]">
                      <div className="max-w-[75%]">
                        <h5 className="text-[11.5px] font-bold text-slate-800 leading-none">Live Lobby Tokens</h5>
                        <span className="text-[9px] text-slate-400 mt-1 block font-medium">Distribute live tokens dynamically on patient check-in.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEnableTokenQueue(!enableTokenQueue)}
                        className={`w-8 h-5 rounded-full transition-colors relative focus:outline-none border ${
                          enableTokenQueue ? "bg-primary border-primary/20" : "bg-slate-200 border-slate-350"
                        }`}
                      >
                        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                          enableTokenQueue ? "left-3" : "left-0.5"
                        }`} />
                      </button>
                    </div>

                    {/* Auto WhatsApp Receipts switch */}
                    <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/60 rounded-[14px]">
                      <div className="max-w-[75%]">
                        <h5 className="text-[11.5px] font-bold text-slate-800 leading-none">Auto WhatsApp PDF receipts</h5>
                        <span className="text-[9px] text-slate-400 mt-1 block font-medium">Auto-dispatch digital prescription PDFs and UPI invoices on WhatsApp.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setWhatsappReceipts(!whatsappReceipts)}
                        className={`w-8 h-5 rounded-full transition-colors relative focus:outline-none border ${
                          whatsappReceipts ? "bg-primary border-primary/20" : "bg-slate-200 border-slate-350"
                        }`}
                      >
                        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                          whatsappReceipts ? "left-3" : "left-0.5"
                        }`} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Consult duration slot */}
                      <div className="space-y-1">
                        <label className="text-[9.5px] text-text-muted uppercase tracking-wider">Consultation duration</label>
                        <select
                          value={slotDuration}
                          onChange={(e) => setSlotDuration(e.target.value)}
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-[10px] text-[11.5px] focus:outline-none"
                        >
                          <option value="10 Mins">10 Mins / patient</option>
                          <option value="15 Mins">15 Mins / patient</option>
                          <option value="20 Mins">20 Mins / patient</option>
                        </select>
                      </div>

                      {/* Follow-up reminder offset */}
                      <div className="space-y-1">
                        <label className="text-[9.5px] text-text-muted uppercase tracking-wider">Follow-up recall days</label>
                        <select
                          value={followUpOffset}
                          onChange={(e) => setFollowUpOffset(e.target.value)}
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-[10px] text-[11.5px] focus:outline-none"
                        >
                          <option value="7 Days">7 Days callback</option>
                          <option value="15 Days">15 Days callback</option>
                          <option value="30 Days">30 Days callback</option>
                        </select>
                      </div>
                    </div>

                    {/* Queue Behavior */}
                    <div className="space-y-1">
                      <label className="text-[9.5px] text-text-muted uppercase tracking-wider">Lobby Queue call mode</label>
                      <select
                        value={queueBehavior}
                        onChange={(e) => setQueueBehavior(e.target.value)}
                        className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-[10px] text-[11.5px] focus:outline-none"
                      >
                        <option value="Manual Call">Manual Call (Doctor clicks call button)</option>
                        <option value="Auto Next">Auto Call Next (Auto loads next checked-in token)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar Live Preview */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-sm bg-slate-50 border border-slate-200/50 rounded-[28px] p-5 flex flex-col justify-between shadow-inner relative">
                  <div className="absolute top-2 right-4 text-[8px] text-primary font-black uppercase tracking-wider">
                    LOBBY TV DISPLAY PREVIEW
                  </div>

                  {/* Mock TV Screen Monitor */}
                  <div className="bg-[#0F172A] border-4 border-slate-800 p-4 rounded-[16px] space-y-3 shadow-xl text-white min-h-[220px] flex flex-col justify-between">
                    <div className="flex justify-between items-center border-b border-white/10 pb-2 text-[9px] text-slate-400 font-extrabold">
                      <span>LOBBY PATIENT QUEUE</span>
                      <span className="text-primary-emerald flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-emerald animate-ping" />
                        RUNNING
                      </span>
                    </div>

                    <div className="flex flex-col items-center py-2">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black">NOW SERVING TOKEN</span>
                      <span className="text-[44px] font-black text-primary leading-none my-1">#01</span>
                      <span className="text-[10.5px] font-extrabold text-white truncate max-w-[150px]">{docName} Desk</span>
                    </div>

                    <div className="bg-white/5 border border-white/10 p-2 rounded-lg text-[8px] text-slate-300 font-medium">
                      <span>Average waiting time: <b>{slotDuration}</b> per consultation.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: QUICK START CHECKLIST */}
          {step === 5 && (
            <div className="max-w-2xl mx-auto py-4 text-center space-y-6 animate-in zoom-in-95 duration-200 text-[11px] font-bold text-text-sub">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-inner border border-emerald-150 animate-bounce">
                <CheckCircle className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h3 className="text-[20px] font-black text-slate-900 leading-none">Setup is complete!</h3>
                <p className="text-[12.5px] text-slate-500 font-semibold leading-relaxed">
                  Your custom clinic EHR vault has been provisioned. Launch the suite dashboard and finish your onboarding checklist.
                </p>
              </div>

              {/* Task list summary progress checklist */}
              <div className="bg-slate-50 border border-slate-200/60 rounded-[24px] p-5 text-left space-y-4 max-w-md mx-auto">
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold border-b border-slate-150 pb-2">
                  <span>SUITE ONBOARDING CHECKLIST</span>
                  <span className="text-primary font-black">0% COMPLETE</span>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-3 text-[11.5px] text-slate-700 font-bold">
                    <span className="w-4.5 h-4.5 rounded-full border border-slate-350 flex items-center justify-center bg-white text-slate-400 text-[9px]">1</span>
                    <span className="text-slate-800">Add your first patient walk-in card</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11.5px] text-slate-700 font-bold">
                    <span className="w-4.5 h-4.5 rounded-full border border-slate-350 flex items-center justify-center bg-white text-slate-400 text-[9px]">2</span>
                    <span className="text-slate-800">Draft a digital clinical prescription (Rx)</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11.5px] text-slate-700 font-bold">
                    <span className="w-4.5 h-4.5 rounded-full border border-slate-350 flex items-center justify-center bg-white text-slate-400 text-[9px]">3</span>
                    <span className="text-slate-800">Generate a diagnostics CGST/SGST bill invoice</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11.5px] text-slate-700 font-bold">
                    <span className="w-4.5 h-4.5 rounded-full border border-slate-350 flex items-center justify-center bg-white text-slate-400 text-[9px]">4</span>
                    <span className="text-slate-800">Dispatch prescription notifications via WhatsApp</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11.5px] text-slate-700 font-bold">
                    <span className="w-4.5 h-4.5 rounded-full border border-slate-350 flex items-center justify-center bg-white text-slate-400 text-[9px]">5</span>
                    <span className="text-slate-800">Upload your clinic stamp letterhead logo</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Navigation Toolbar */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-6 shrink-0">
          {step > 1 && step < 5 ? (
            <button
              onClick={handlePrevStep}
              className="px-4.5 h-10 border border-slate-250 hover:bg-slate-100 text-text-sub font-black text-[12px] rounded-[10px] flex items-center gap-1.5 focus:outline-none transition-colors"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            step > 1 && (
              <button
                onClick={handleNextStep}
                className="px-5 h-10 bg-primary hover:bg-primary/95 text-white font-black text-[12px] rounded-[10px] flex items-center gap-1.5 focus:outline-none transition-all hover:shadow-md hover:shadow-primary/10 ml-auto"
              >
                <span>Continue Setup</span>
                <ArrowRight className="w-4.5 h-4.5" />
              </button>
            )
          ) : (
            <button
              onClick={handleOnboardingComplete}
              className="w-full h-11.5 bg-gradient-to-r from-primary to-secondary text-white font-black text-[12.5px] rounded-[10px] shadow-md hover:shadow-lg transition-all focus:outline-none flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4.5 h-4.5 stroke-[2.5]" />
              <span>Launch ClinicCare Suite Dashboard</span>
            </button>
          )}
        </div>
      </div>

      {/* WATCH QUICK DEMO MODAL VIDEO SIMULATOR */}
      {demoOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200 p-6 md:p-8 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-primary font-black text-[13.5px] uppercase tracking-wider">
                <Video className="w-5 h-5" />
                <span>Quick Tour walkthrough</span>
              </div>
              <button 
                onClick={() => setDemoOpen(false)}
                className="p-1 hover:bg-slate-150 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Simulated walkthrough slides representation */}
            <div className="bg-slate-900 rounded-[18px] p-6 text-white text-center flex flex-col justify-center items-center min-h-[220px] relative overflow-hidden border border-slate-800">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,184,166,0.15),transparent_60%)] pointer-events-none" />
              
              <Activity className="w-12 h-12 text-primary animate-pulse mb-4 stroke-[2]" />
              <h4 className="text-[15px] font-black tracking-tight leading-tight">Welcome to Aegis Clinical Suite</h4>
              <p className="text-[11.5px] text-slate-400 max-w-xs mt-2 leading-relaxed font-semibold">
                Learn how receptionist token generation, doctor OPD consultation screens, and UPI dynamic invoices interact in real-time.
              </p>

              <div className="mt-4 px-3 py-1 bg-white/10 rounded-full text-[9px] font-bold uppercase tracking-wider border border-white/5">
                Video Tour Duration: 1.5 Mins
              </div>
            </div>

            <button
              onClick={() => setDemoOpen(false)}
              className="w-full h-11 bg-primary text-white text-[12px] font-black rounded-[12px] transition-colors focus:outline-none"
            >
              Get Started with Setup
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default function OnboardingWizard() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-[12px] font-bold text-slate-500">Preparing Onboarding Wizard...</p>
        </div>
      </div>
    }>
      <OnboardingWizardContent />
    </Suspense>
  );
}
