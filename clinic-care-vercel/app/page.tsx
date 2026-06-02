"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Users,
  Calendar,
  CreditCard,
  FileText,
  MessageSquare,
  Clock,
  Sparkles,
  CheckCircle,
  Plus,
  ArrowRight,
  TrendingUp,
  Settings,
  Shield,
  Smartphone,
  Check,
  Building,
  ChevronRight,
  HelpCircle,
  Stethoscope,
  MapPin,
  Lock,
  Star,
  Zap,
  Info,
  DollarSign,
  ArrowUpRight,
  CheckCheck,
  FileSpreadsheet,
  AlertCircle
} from "lucide-react";

// Types for interactive simulator
interface Patient {
  id: string;
  token: string;
  name: string;
  age: string;
  gender: string;
  phone: string;
  doctor: string;
  status: "Waiting" | "In Consult" | "Billed" | "Dispatched";
  time: string;
}

export default function LandingPage() {
  // Page states
  const [isYearly, setIsYearly] = useState(false);
  const [activeWorkflow, setActiveWorkflow] = useState<number>(1);
  const [beforeAfterActive, setBeforeAfterActive] = useState<"before" | "after">("before");
  
  // GST Calculator states
  const [consultationFee, setConsultationFee] = useState<number>(500);
  const [diagnosticsFee, setDiagnosticsFee] = useState<number>(800);
  const [discountAmount, setDiscountAmount] = useState<number>(100);
  const [taxRate, setTaxRate] = useState<number>(18); // default 18% GST (9% CGST + 9% SGST)
  
  // Queue simulator states
  const [queueList, setQueueList] = useState<Patient[]>([
    { id: "PT-101", token: "#01", name: "Rahul Verma", age: "34 Yrs", gender: "Male", phone: "+91 98765 43210", doctor: "Dr. Sarah Connor", status: "In Consult", time: "10:15 AM" },
    { id: "PT-102", token: "#02", name: "Ananya Iyer", age: "28 Yrs", gender: "Female", phone: "+91 99123 45678", doctor: "Dr. Shaun Murphy", status: "Waiting", time: "10:30 AM" },
    { id: "PT-103", token: "#03", name: "Karan Johar", age: "47 Yrs", gender: "Male", phone: "+91 97890 12345", doctor: "Dr. Sarah Connor", status: "Waiting", time: "10:45 AM" },
    { id: "PT-104", token: "#04", name: "Siddharth Sen", age: "59 Yrs", gender: "Male", phone: "+91 96543 21098", doctor: "Dr. Gregory House", status: "Waiting", time: "11:00 AM" },
  ]);
  const [calledCount, setCalledCount] = useState<number>(1);
  const [activeNotification, setActiveNotification] = useState<string | null>(null);

  // Workflow steps data
  const workflowSteps = [
    {
      id: 1,
      title: "Patient Intake",
      desc: "Fast digital registration & instant token allocation",
      badge: "Step 1: Check-in",
      mockup: "registration"
    },
    {
      id: 2,
      title: "Live Token Queue",
      desc: "Smart lobby dashboard dynamically updating wait times",
      badge: "Step 2: Flow Control",
      mockup: "queue"
    },
    {
      id: 3,
      title: "Consultation & Rx Pad",
      desc: "AI prescription generator with instant drug searches",
      badge: "Step 3: Consultation",
      mockup: "consult"
    },
    {
      id: 4,
      title: "GST Billing & UPI QR",
      desc: "Auto-computed CGST/SGST invoice with quick payments",
      badge: "Step 4: Invoice",
      mockup: "billing"
    },
    {
      id: 5,
      title: "WhatsApp Delivery",
      desc: "Receipts & prescriptions dispatched instantly via chat",
      badge: "Step 5: Dispatch",
      mockup: "whatsapp"
    },
    {
      id: 6,
      title: "Follow-up Reminders",
      desc: "Automated recurring notifications checkups scheduled",
      badge: "Step 6: Care Plan",
      mockup: "followup"
    }
  ];

  // GST Calculation details
  const subTotal = consultationFee + diagnosticsFee - discountAmount;
  const calculatedTax = subTotal > 0 ? (subTotal * taxRate) / 100 : 0;
  const cgst = calculatedTax / 2;
  const sgst = calculatedTax / 2;
  const grandTotal = subTotal > 0 ? subTotal + calculatedTax : 0;

  // Patient queue advance simulator
  const advanceQueue = () => {
    const waitingIndex = queueList.findIndex(p => p.status === "Waiting");
    if (waitingIndex !== -1) {
      const updated = [...queueList];
      // Complete previous in consult
      const currentConsultIndex = updated.findIndex(p => p.status === "In Consult");
      if (currentConsultIndex !== -1) {
        updated[currentConsultIndex].status = "Billed";
      }
      // Call new patient
      updated[waitingIndex].status = "In Consult";
      setQueueList(updated);
      setCalledCount(prev => prev + 1);
      triggerNotification(`Token ${updated[waitingIndex].token} (${updated[waitingIndex].name}) called to Dr. Connor's chamber.`);
    } else {
      triggerNotification("All patients in active queue have been called!");
    }
  };

  const triggerNotification = (message: string) => {
    setActiveNotification(message);
    setTimeout(() => {
      setActiveNotification(null);
    }, 4500);
  };

  // Add dummy walk-in
  const addWalkIn = () => {
    const nextToken = `#0${queueList.length + 1}`;
    const names = ["Meera Nair", "Amit Patel", "Vikram Rao", "Drisha Shah"];
    const ages = ["31 Yrs", "42 Yrs", "50 Yrs", "23 Yrs"];
    const genders = ["Female", "Male", "Male", "Female"];
    const randomIdx = Math.floor(Math.random() * names.length);
    
    const newPatient: Patient = {
      id: `PT-${Math.floor(100 + Math.random() * 900)}`,
      token: nextToken,
      name: names[randomIdx],
      age: ages[randomIdx],
      gender: genders[randomIdx],
      phone: "+91 95432 10987",
      doctor: "Dr. Sarah Connor",
      status: "Waiting",
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    };

    setQueueList(prev => [...prev, newPatient]);
    triggerNotification(`Walk-in Registered: ${newPatient.name} assigned Token ${newPatient.token}`);
  };

  // Autoplay workflow animation on interval
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveWorkflow(prev => (prev === 6 ? 1 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative min-h-screen text-slate-800 bg-[#F8FAFC]">
      {/* Absolute top glowing blobs to match dashboard style */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute top-80 right-1/4 w-[400px] h-[400px] bg-secondary/800 opacity-10 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Sticky Premium Header */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-slate-200/50 py-4 px-6 md:px-12 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md shadow-primary/20">
              <Activity className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-[17px] font-extrabold text-slate-900 leading-none tracking-tight">
                ClinicCare
              </h2>
              <span className="text-[10px] text-primary font-black uppercase tracking-widest leading-none block mt-1">
                Aegis OS
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-[13.5px] font-bold text-slate-600">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#workflow" className="hover:text-primary transition-colors">How It Works</a>
            <a href="#pain-points" className="hover:text-primary transition-colors">Before/After</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
            <a href="#testimonials" className="hover:text-primary transition-colors">Testimonials</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-[13.5px] font-bold text-slate-700 hover:text-primary transition-colors px-4 py-2"
            >
              Doctor Login
            </Link>
            <Link
              href="/dashboard"
              className="bg-gradient-to-r from-primary to-secondary text-white text-[13px] font-bold px-5 py-2.5 rounded-[12px] shadow-sm hover:shadow-md hover:shadow-primary/10 transition-all hover:scale-[1.02]"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </header>

      {/* Floating System-wide Notifications for interactive simulation */}
      <AnimatePresence>
        {activeNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4"
          >
            <div className="bg-white/95 border-l-4 border-primary shadow-xl rounded-[16px] p-4 flex items-center gap-3 backdrop-blur-md shadow-primary/5">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                <Sparkles className="w-4.5 h-4.5 stroke-[2.5]" />
              </div>
              <p className="text-[12px] font-semibold text-slate-800 leading-snug">{activeNotification}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="py-16 md:py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-12 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="md:col-span-6 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 border border-primary/10 rounded-full w-max">
              <Sparkles className="w-3.5 h-3.5 text-primary stroke-[2.5]" />
              <span className="text-[10px] text-primary font-bold uppercase tracking-widest">
                AI-Powered Indian Clinic OS
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1]">
              Run Your Clinic <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                Faster, Smarter
              </span>{" "}
              & Stress-Free
            </h1>

            <p className="text-[15.5px] text-slate-500 leading-relaxed max-w-xl">
              Appointments, Billing, Prescriptions, WhatsApp & Follow-ups — all in one premium, integrated operating system designed for busy Indian doctors and staff.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-2">
              <Link
                href="/dashboard"
                className="px-7 py-3.5 bg-gradient-to-r from-primary to-secondary text-white font-bold text-[14px] rounded-[14px] shadow-lg shadow-primary/15 hover:shadow-xl hover:shadow-primary/25 transition-all hover:scale-[1.02] flex items-center gap-2"
              >
                <span>Start 14-Day Free Trial</span>
                <ArrowRight className="w-4.5 h-4.5" />
              </Link>
              <a
                href="#pricing"
                className="px-6 py-3.5 bg-white border border-slate-200 text-slate-700 font-bold text-[14px] rounded-[14px] hover:bg-slate-50 transition-all hover:border-slate-300"
              >
                Book Personal Demo
              </a>
            </div>

            {/* Quick value indicators */}
            <div className="flex flex-wrap items-center gap-6 mt-4 text-[11.5px] font-bold text-slate-400">
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-primary stroke-[3]" />
                No credit card required
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-primary stroke-[3]" />
                10-minute automated setup
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-primary stroke-[3]" />
                UPI & GST Ready
              </div>
            </div>
          </div>

          {/* Hero Right Dashboard Interactive Preview */}
          <div className="md:col-span-6 relative">
            {/* Background glowing frame */}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-secondary/15 rounded-[28px] blur-xl -z-10 transform scale-95" />

            {/* Dashboard Mockup Container */}
            <div className="bg-white/80 border border-slate-200/60 rounded-[28px] p-5 shadow-2xl relative overflow-hidden backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-400" />
                  <span className="w-3 h-3 rounded-full bg-yellow-400" />
                  <span className="w-3 h-3 rounded-full bg-green-400" />
                  <span className="text-[10px] text-slate-400 font-bold tracking-wider ml-2 uppercase">Aegis OS v1.2</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-primary-emerald/10 text-primary-emerald text-[9px] font-bold uppercase rounded-full tracking-wider animate-pulse">
                    Live Simulator
                  </span>
                </div>
              </div>

              {/* Grid of Interactive Modules */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Live Queue widget */}
                <div className="bg-white border border-slate-150 rounded-[20px] p-4 shadow-sm flex flex-col justify-between h-[210px]">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-primary" />
                        <h4 className="text-[12px] font-extrabold text-slate-800">OPD Lobby Queue</h4>
                      </div>
                      <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full font-bold text-slate-500">
                        {queueList.filter(p => p.status === "Waiting").length} Waiting
                      </span>
                    </div>

                    <div className="space-y-1.5 max-h-[120px] overflow-hidden">
                      {queueList.map((patient) => (
                        <div
                          key={patient.id}
                          className={`flex items-center justify-between p-2 rounded-[12px] border text-[11px] transition-all duration-300 ${
                            patient.status === "In Consult"
                              ? "bg-primary/5 border-primary/20 font-bold"
                              : patient.status === "Billed"
                              ? "bg-slate-50 border-slate-100 opacity-60 text-slate-400 line-through"
                              : "bg-white border-slate-100"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black ${
                              patient.status === "In Consult"
                                ? "bg-primary text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}>
                              {patient.token}
                            </span>
                            <span className="truncate max-w-[80px]">{patient.name}</span>
                          </div>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            patient.status === "In Consult"
                              ? "bg-primary/10 text-primary"
                              : patient.status === "Billed"
                              ? "bg-slate-100 text-slate-400"
                              : "bg-yellow-50 text-yellow-600"
                          }`}>
                            {patient.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-slate-100 mt-2">
                    <button
                      onClick={advanceQueue}
                      className="flex-1 bg-primary text-white text-[10px] font-bold py-1.5 rounded-[10px] hover:bg-primary/95 transition-all text-center flex items-center justify-center gap-1 focus:outline-none"
                    >
                      <Sparkles className="w-3 h-3" />
                      Call Next
                    </button>
                    <button
                      onClick={addWalkIn}
                      className="px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold py-1.5 rounded-[10px] transition-all flex items-center justify-center focus:outline-none"
                      title="Add Walk-In Patient"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Micro Invoice billing calculator widget */}
                <div className="bg-white border border-slate-150 rounded-[20px] p-4 shadow-sm flex flex-col justify-between h-[210px]">
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <CreditCard className="w-4 h-4 text-primary" />
                      <h4 className="text-[12px] font-extrabold text-slate-800">GST Invoice Generator</h4>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10.5px]">
                        <span className="text-slate-500">Consultation Fee</span>
                        <input
                          type="number"
                          value={consultationFee}
                          onChange={(e) => setConsultationFee(Number(e.target.value))}
                          className="w-16 h-6 border border-slate-200 rounded-[6px] text-right px-1 font-bold text-slate-700 focus:outline-none focus:border-primary text-[10.5px]"
                        />
                      </div>
                      <div className="flex justify-between items-center text-[10.5px]">
                        <span className="text-slate-500">Diagnostics / Lab</span>
                        <input
                          type="number"
                          value={diagnosticsFee}
                          onChange={(e) => setDiagnosticsFee(Number(e.target.value))}
                          className="w-16 h-6 border border-slate-200 rounded-[6px] text-right px-1 font-bold text-slate-700 focus:outline-none focus:border-primary text-[10.5px]"
                        />
                      </div>
                      <div className="flex justify-between items-center text-[10.5px]">
                        <span className="text-slate-500">Discount (₹)</span>
                        <input
                          type="number"
                          value={discountAmount}
                          onChange={(e) => setDiscountAmount(Number(e.target.value))}
                          className="w-16 h-6 border border-slate-200 rounded-[6px] text-right px-1 font-bold text-slate-700 focus:outline-none focus:border-primary text-[10.5px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-2 mt-2">
                    <div className="flex justify-between text-[9px] text-slate-400 font-semibold mb-0.5">
                      <span>CGST (9%) / SGST (9%)</span>
                      <span>₹{cgst.toFixed(0)} / ₹{sgst.toFixed(0)}</span>
                    </div>
                    <div className="flex justify-between text-[12px] font-black text-slate-900">
                      <span>Grand Total</span>
                      <span className="text-primary-emerald font-black">₹{grandTotal.toFixed(0)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating metrics inside mockup */}
              <div className="mt-4 flex gap-4">
                <div className="flex-1 bg-primary/5 rounded-[16px] p-3 border border-primary/10 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-black">Daily Collection</span>
                    <span className="text-[13px] font-extrabold text-slate-800">₹24,800</span>
                  </div>
                </div>
                <div className="flex-1 bg-secondary/5 rounded-[16px] p-3 border border-secondary/10 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-black">Average Wait Time</span>
                    <span className="text-[13px] font-extrabold text-slate-800">11 Mins</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Premium small floating elements with layered shadows */}
            <div className="absolute -top-6 -right-6 bg-white border border-slate-200 shadow-xl rounded-[18px] p-3.5 flex items-center gap-3.5 max-w-[200px] animate-bounce-slow">
              <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center text-green-500 shadow-inner">
                <MessageSquare className="w-4.5 h-4.5" />
              </div>
              <div>
                <h5 className="text-[11px] font-black text-slate-900 leading-tight">Prescription Sent!</h5>
                <span className="text-[9px] text-slate-400 font-bold block mt-0.5">Instant WhatsApp PDF</span>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-6 bg-white border border-slate-200 shadow-xl rounded-[18px] p-3.5 flex items-center gap-3.5 max-w-[210px]">
              <div className="w-9 h-9 rounded-full bg-sky-50 flex items-center justify-center text-secondary">
                <Calendar className="w-4.5 h-4.5" />
              </div>
              <div>
                <h5 className="text-[11px] font-black text-slate-900 leading-tight">SMS Alert Confirmed</h5>
                <span className="text-[9px] text-slate-400 font-bold block mt-0.5">Appointment reminder synced</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-12 bg-white border-y border-slate-200/50">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <p className="text-[10.5px] uppercase tracking-widest text-slate-400 font-extrabold mb-8">
            TRUSTED BY LEADING IN-PATIENT CLINICS, OPDs AND DIAGNOSTIC CARE NETWORKS
          </p>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 items-center justify-center opacity-65 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
            {/* Apollo Clinic Logo representation */}
            <div className="flex items-center justify-center gap-2 font-bold text-slate-500 tracking-wider">
              <Building className="w-5 h-5" />
              <span>APOLLO CLINICS</span>
            </div>
            {/* Manipal Care Logo representation */}
            <div className="flex items-center justify-center gap-2 font-bold text-slate-500 tracking-wider">
              <Stethoscope className="w-5 h-5" />
              <span>MANIPAL OPD</span>
            </div>
            {/* Fortis Care representation */}
            <div className="flex items-center justify-center gap-2 font-bold text-slate-500 tracking-wider">
              <Activity className="w-5 h-5" />
              <span>FORTIS CENTER</span>
            </div>
            {/* Max Health representation */}
            <div className="flex items-center justify-center gap-2 font-bold text-slate-500 tracking-wider">
              <Shield className="w-5 h-5" />
              <span>MAX CARE</span>
            </div>
            {/* Medanta representative */}
            <div className="flex items-center justify-center gap-2 font-bold text-slate-500 tracking-wider">
              <Users className="w-5 h-5" />
              <span>MEDANTA CLINIQ</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12 pt-8 border-t border-slate-100 text-left max-w-5xl mx-auto">
            <div>
              <span className="block text-3xl font-black text-slate-900">5,000+</span>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mt-1">Active Doctors</span>
            </div>
            <div>
              <span className="block text-3xl font-black text-slate-900">2.4 Million+</span>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mt-1">Consultations Logs</span>
            </div>
            <div>
              <span className="block text-3xl font-black text-slate-900">14 Mins Avg.</span>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mt-1">Wait Time Saved</span>
            </div>
            <div>
              <span className="block text-3xl font-black text-slate-900">99.98%</span>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mt-1">WhatsApp Uptime</span>
            </div>
          </div>
        </div>
      </section>

      {/* Doctor Pain Point Section (Before vs After) */}
      <section id="pain-points" className="py-20 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-500/5 border border-red-500/10 rounded-full w-max mb-3">
            <AlertCircle className="w-3.5 h-3.5 text-red-500 stroke-[2.5]" />
            <span className="text-[10px] text-red-500 font-bold uppercase tracking-widest">
              OPD Stress Checker
            </span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Stop Fighting Paper Files and Disorganized Queues
          </h2>
          <p className="text-[14px] text-slate-500 mt-3 leading-relaxed">
            Paper prescriptions get lost, receptionists get overwhelmed during peak rush, and calculating GST taxes manually is a billing headache. Here is how ClinicCare changes your day-to-day.
          </p>

          <div className="flex items-center justify-center gap-2 mt-8 bg-slate-100 p-1.5 rounded-[12px] w-fit mx-auto border border-slate-200">
            <button
              onClick={() => setBeforeAfterActive("before")}
              className={`px-4 py-2 rounded-[8px] text-[11.5px] font-bold transition-all focus:outline-none ${
                beforeAfterActive === "before"
                  ? "bg-white text-red-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              The Traditional Way (Chaos)
            </button>
            <button
              onClick={() => setBeforeAfterActive("after")}
              className={`px-4 py-2 rounded-[8px] text-[11.5px] font-bold transition-all focus:outline-none ${
                beforeAfterActive === "after"
                  ? "bg-gradient-to-r from-primary to-secondary text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Aegis OS (Stress-Free)
            </button>
          </div>
        </div>

        {/* Before vs After Cards Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          <AnimatePresence mode="wait">
            {beforeAfterActive === "before" ? (
              <>
                <motion.div
                  key="before-1"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-white border border-slate-200 shadow-sm rounded-[24px] p-6 hover:shadow-md transition-shadow"
                >
                  <div className="w-10 h-10 rounded-[12px] bg-red-50 flex items-center justify-center text-red-500 font-bold mb-4">
                    1
                  </div>
                  <h4 className="text-[15px] font-black text-slate-900 mb-2">Crowded Waiting Rooms</h4>
                  <p className="text-[12.5px] text-slate-500 leading-relaxed">
                    Patients gather around the reception desk, questioning their wait order. Receptionists waste valuable hours sorting manual tokens and pacifying anxious walk-ins.
                  </p>
                </motion.div>

                <motion.div
                  key="before-2"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-white border border-slate-200 shadow-sm rounded-[24px] p-6 hover:shadow-md transition-shadow"
                  transition={{ delay: 0.05 }}
                >
                  <div className="w-10 h-10 rounded-[12px] bg-red-50 flex items-center justify-center text-red-500 font-bold mb-4">
                    2
                  </div>
                  <h4 className="text-[15px] font-black text-slate-900 mb-2">Handwritten Paper Rx Pad</h4>
                  <p className="text-[12.5px] text-slate-500 leading-relaxed">
                    Scribbled prescriptions are hard for pharmacists to read and are frequently misplaced by patients, causing repetitive calls to your clinic to retrieve prescription records.
                  </p>
                </motion.div>

                <motion.div
                  key="before-3"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-white border border-slate-200 shadow-sm rounded-[24px] p-6 hover:shadow-md transition-shadow"
                  transition={{ delay: 0.1 }}
                >
                  <div className="w-10 h-10 rounded-[12px] bg-red-50 flex items-center justify-center text-red-500 font-bold mb-4">
                    3
                  </div>
                  <h4 className="text-[15px] font-black text-slate-900 mb-2">Complicated manual GST billing</h4>
                  <p className="text-[12.5px] text-slate-500 leading-relaxed">
                    Calculating CGST, SGST, and custom copay allocations on scrap sheets causes mistakes, slows billing checkout speeds, and creates complex reporting files at month-end.
                  </p>
                </motion.div>
              </>
            ) : (
              <>
                <motion.div
                  key="after-1"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-[#ECFDF5] border border-emerald-250 shadow-sm rounded-[24px] p-6 hover:shadow-md transition-shadow"
                >
                  <div className="w-10 h-10 rounded-[12px] bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold mb-4">
                    ✓
                  </div>
                  <h4 className="text-[15px] font-black text-slate-900 mb-2">Live Lobby TV Monitor</h4>
                  <p className="text-[12.5px] text-slate-500 leading-relaxed">
                    Tokens are automatically distributed. A clear screen displays estimated wait times, allowing patients to wait comfortably, and reducing front desk questions by 75%.
                  </p>
                </motion.div>

                <motion.div
                  key="after-2"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-[#ECFDF5] border border-emerald-250 shadow-sm rounded-[24px] p-6 hover:shadow-md transition-shadow"
                  transition={{ delay: 0.05 }}
                >
                  <div className="w-10 h-10 rounded-[12px] bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold mb-4">
                    ✓
                  </div>
                  <h4 className="text-[15px] font-black text-slate-900 mb-2">Smart Digital Rx Engine</h4>
                  <p className="text-[12.5px] text-slate-500 leading-relaxed">
                    Create clean, digital prescriptions with standard letterhead branding in 30 seconds. Automatically matches drug databases and tracks patient medication histories.
                  </p>
                </motion.div>

                <motion.div
                  key="after-3"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-[#ECFDF5] border border-emerald-250 shadow-sm rounded-[24px] p-6 hover:shadow-md transition-shadow"
                  transition={{ delay: 0.1 }}
                >
                  <div className="w-10 h-10 rounded-[12px] bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold mb-4">
                    ✓
                  </div>
                  <h4 className="text-[15px] font-black text-slate-900 mb-2">1-Click Invoice & UPI Scan</h4>
                  <p className="text-[12.5px] text-slate-500 leading-relaxed">
                    Automatically computes CGST/SGST breakdowns and generates dynamic UPI QR codes on-screen, ensuring instant checkouts and zero accounting slip-ups.
                  </p>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Interactive Connected Workflow Section */}
      <section id="workflow" className="py-20 bg-slate-50 border-y border-slate-200/40">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-[10px] text-primary font-bold uppercase tracking-widest">
              Clinic Operations Simplified
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
              From Registration to Prescription in 6 Steps
            </h2>
            <p className="text-[14px] text-slate-500 mt-2.5">
              Click through the timeline to see how Aegis OS connects patient registration, doctor consults, prescriptions, automated billing, and WhatsApp delivery.
            </p>
          </div>

          <div className="grid md:grid-cols-12 gap-8 items-center">
            {/* Left Steps Navigator */}
            <div className="md:col-span-5 flex flex-col gap-3">
              {workflowSteps.map((step) => {
                const isActive = activeWorkflow === step.id;
                return (
                  <button
                    key={step.id}
                    onClick={() => setActiveWorkflow(step.id)}
                    className={`flex items-start gap-4 p-4 rounded-[20px] border text-left transition-all duration-300 focus:outline-none ${
                      isActive
                        ? "bg-white border-primary shadow-md shadow-primary/5 scale-[1.02]"
                        : "bg-white/50 border-slate-200/50 hover:bg-white hover:border-slate-350"
                    }`}
                  >
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-[12px] flex-shrink-0 transition-colors ${
                      isActive ? "bg-primary text-white" : "bg-slate-100 text-slate-500"
                    }`}>
                      {step.id}
                    </span>
                    <div>
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{step.badge}</span>
                      <h4 className="text-[13.5px] font-extrabold text-slate-900 mt-0.5">{step.title}</h4>
                      <p className="text-[11.5px] text-slate-400 mt-1 leading-snug">{step.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Side Visual Workflow Mockups */}
            <div className="md:col-span-7 relative h-[450px]">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-secondary/10 rounded-[28px] blur-xl" />

              <div className="bg-white border border-slate-200 shadow-xl rounded-[28px] w-full h-full p-6 flex flex-col justify-between relative overflow-hidden backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-[9px]">
                      {activeWorkflow}
                    </span>
                    <span className="text-[11px] font-extrabold text-slate-700">
                      {workflowSteps.find(s => s.id === activeWorkflow)?.title} Mockup
                    </span>
                  </div>
                  <span className="text-[9.5px] text-primary font-extrabold uppercase tracking-widest bg-primary/10 px-2.5 py-0.5 rounded-full">
                    Aegis OS Module
                  </span>
                </div>

                <div className="flex-1 flex items-center justify-center py-6">
                  {/* Step 1 Mockup: Registration */}
                  {activeWorkflow === 1 && (
                    <div className="w-full max-w-sm space-y-4">
                      <div className="text-center mb-2">
                        <span className="text-[10px] text-slate-400 font-bold block">PATIENT REGISTRAR</span>
                        <h4 className="text-[14px] font-bold text-slate-800">Add New Walk-In</h4>
                      </div>
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[8px] font-bold text-slate-400 uppercase">First Name</label>
                            <div className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-[10px] text-[11px] font-bold text-slate-700 flex items-center">Amit</div>
                          </div>
                          <div>
                            <label className="block text-[8px] font-bold text-slate-400 uppercase">Last Name</label>
                            <div className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-[10px] text-[11px] font-bold text-slate-700 flex items-center">Patel</div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[8px] font-bold text-slate-400 uppercase">Mobile Number</label>
                          <div className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-[10px] text-[11px] font-bold text-slate-700 flex items-center">+91 95432 10987</div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[8px] font-bold text-slate-400 uppercase">Age</label>
                            <div className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-[10px] text-[11px] font-bold text-slate-700 flex items-center">42 Yrs</div>
                          </div>
                          <div>
                            <label className="block text-[8px] font-bold text-slate-400 uppercase">Gender</label>
                            <div className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-[10px] text-[11px] font-bold text-slate-700 flex items-center">Male</div>
                          </div>
                        </div>
                      </div>
                      <div className="h-10 bg-primary/20 text-primary border border-primary/25 text-[11px] font-bold rounded-[12px] flex items-center justify-center">
                        Generated Token: #05 (Assigned to General OPD)
                      </div>
                    </div>
                  )}

                  {/* Step 2 Mockup: Lobby Queue */}
                  {activeWorkflow === 2 && (
                    <div className="w-full max-w-sm bg-slate-900 text-white rounded-[20px] p-5 shadow-2xl relative overflow-hidden border border-slate-800">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                        <div className="flex items-center gap-2">
                          <Activity className="w-4.5 h-4.5 text-primary animate-pulse" />
                          <span className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">Apollo Clinic Lobby</span>
                        </div>
                        <span className="text-[9px] bg-red-500/20 text-red-400 border border-red-500/35 px-2 py-0.5 rounded-full font-bold uppercase">TV Mode</span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between bg-primary/10 border border-primary/20 p-3 rounded-[12px]">
                          <div>
                            <span className="text-[8px] uppercase font-black text-primary">Now Consulting</span>
                            <h4 className="text-[13px] font-black text-white mt-0.5">Rahul Verma (Token #01)</h4>
                          </div>
                          <span className="text-[10px] text-slate-400">Room 3 - Dr. Connor</span>
                        </div>

                        <div className="flex items-center justify-between bg-slate-850 p-2.5 rounded-[12px] border border-slate-800 text-[11.5px] opacity-80">
                          <div className="flex items-center gap-2.5">
                            <span className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center text-[9px] font-bold text-slate-400">#02</span>
                            <span>Ananya Iyer</span>
                          </div>
                          <span className="text-[9.5px] text-yellow-500 font-bold">Waiting (10m)</span>
                        </div>

                        <div className="flex items-center justify-between bg-slate-850 p-2.5 rounded-[12px] border border-slate-800 text-[11.5px] opacity-80">
                          <div className="flex items-center gap-2.5">
                            <span className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center text-[9px] font-bold text-slate-400">#03</span>
                            <span>Karan Johar</span>
                          </div>
                          <span className="text-[9.5px] text-yellow-500 font-bold">Waiting (22m)</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 3 Mockup: Consult Rx Pad */}
                  {activeWorkflow === 3 && (
                    <div className="w-full max-w-sm border border-slate-150 rounded-[16px] bg-white p-4 shadow-sm text-[11px]">
                      <div className="flex justify-between items-start border-b border-slate-100 pb-2.5 mb-3">
                        <div>
                          <h4 className="text-[12px] font-bold text-slate-900">Dr. Sarah Connor, MD</h4>
                          <span className="text-[8.5px] text-slate-400 uppercase tracking-widest font-black block">CARDIOLOGIST • REG 48293</span>
                        </div>
                        <span className="text-[9px] text-slate-400">Date: 27-05-2026</span>
                      </div>

                      <div className="space-y-2 mb-3">
                        <div>
                          <span className="text-[8px] font-bold text-slate-400 uppercase">Patient Details</span>
                          <p className="font-bold text-slate-800">Amit Patel, 42 Yrs, Male</p>
                        </div>
                        <div>
                          <span className="text-[8px] font-bold text-slate-400 uppercase">Diagnosis / Symptoms</span>
                          <div className="flex gap-1.5 flex-wrap mt-0.5">
                            <span className="px-2 py-0.5 bg-slate-100 rounded-full font-semibold">Tachycardia</span>
                            <span className="px-2 py-0.5 bg-slate-100 rounded-full font-semibold">Mild Hypertension</span>
                          </div>
                        </div>
                        <div className="border-t border-slate-100 pt-2">
                          <span className="text-[9px] font-black text-primary block mb-1">Rx Prescribed Medications</span>
                          <div className="bg-slate-50 border border-slate-200/60 rounded-[10px] p-2 space-y-1">
                            <div className="flex justify-between font-bold text-slate-700">
                              <span>1. Metoprolol 25mg</span>
                              <span className="text-slate-400">1-0-1 (5 Days)</span>
                            </div>
                            <div className="flex justify-between font-bold text-slate-700">
                              <span>2. Atorvastatin 10mg</span>
                              <span className="text-slate-400">0-0-1 (10 Days)</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2.5 border-t border-slate-100">
                        <span className="text-[8px] text-slate-400">Aegis Rx sync enabled</span>
                        <div className="w-16 h-5 border-b border-slate-300 flex items-end justify-center font-serif italic text-slate-500 text-[10px]">
                          SarahConnor
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 4 Mockup: Billing */}
                  {activeWorkflow === 4 && (
                    <div className="w-full max-w-xs border border-slate-200/80 rounded-[20px] bg-slate-50 p-4 shadow-sm text-[11px] text-slate-700">
                      <div className="text-center pb-2.5 border-b border-dashed border-slate-200 mb-3">
                        <h4 className="font-extrabold text-slate-900">APOLLO HEALTH CENTER</h4>
                        <span className="text-[8px] text-slate-400">GSTIN: 29AAAAA0000A1Z2</span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between">
                          <span>Consultation Charge</span>
                          <span className="font-bold text-slate-950">₹500.00</span>
                        </div>
                        <div className="flex justify-between">
                          <span>ECG Diagnostics Fee</span>
                          <span className="font-bold text-slate-950">₹800.00</span>
                        </div>
                        <div className="flex justify-between text-red-600">
                          <span>Special Discount</span>
                          <span className="font-bold">-₹100.00</span>
                        </div>
                        <div className="border-t border-slate-250 my-1 pt-1.5 flex justify-between text-[9.5px]">
                          <span>CGST (9%)</span>
                          <span>₹108.00</span>
                        </div>
                        <div className="flex justify-between text-[9.5px] pb-1.5 border-b border-dashed border-slate-200">
                          <span>SGST (9%)</span>
                          <span>₹108.00</span>
                        </div>
                        <div className="flex justify-between font-black text-slate-950 text-[12px] pt-1">
                          <span>Total Collected</span>
                          <span className="text-primary-emerald font-black">₹1,416.00</span>
                        </div>
                      </div>

                      {/* Micro UPI QR mockup */}
                      <div className="mt-3 flex items-center justify-between bg-white border border-slate-200 rounded-[12px] p-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-slate-900 rounded-[6px] flex flex-wrap p-1 gap-0.5 justify-center items-center">
                            <span className="w-2.5 h-2.5 bg-white rounded-sm" />
                            <span className="w-2.5 h-2.5 bg-white rounded-sm" />
                            <span className="w-2.5 h-2.5 bg-white rounded-sm" />
                            <span className="w-2.5 h-2.5 bg-white rounded-sm" />
                          </div>
                          <div>
                            <span className="block text-[8px] text-slate-400 font-bold uppercase">BHIM UPI QR</span>
                            <span className="text-[9px] font-black text-slate-800 leading-none">Scan to Pay</span>
                          </div>
                        </div>
                        <span className="text-[8px] text-primary font-black uppercase bg-primary/5 px-2 py-0.5 rounded-full">
                          Integrated
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Step 5 Mockup: WhatsApp Screen */}
                  {activeWorkflow === 5 && (
                    <div className="w-full max-w-[260px] bg-slate-950 text-white rounded-[28px] border-[6px] border-slate-800 p-3 h-[250px] shadow-2xl relative flex flex-col justify-between font-sans">
                      {/* Notch */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-4 bg-slate-800 rounded-b-xl" />
                      
                      {/* Chat Header */}
                      <div className="flex items-center gap-2 border-b border-slate-850 pb-2 mb-2 pt-2.5">
                        <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center font-bold text-[9px] text-white">CC</div>
                        <div>
                          <h5 className="text-[10px] font-black text-white leading-none">ClinicCare Alerts</h5>
                          <span className="text-[7.5px] text-emerald-400 font-bold block mt-0.5">Verified Business</span>
                        </div>
                      </div>

                      {/* Chat Messages */}
                      <div className="flex-1 flex flex-col justify-end gap-2 pb-2">
                        <div className="bg-slate-850 border border-slate-800 rounded-[12px] p-2.5 text-[10.5px] max-w-[85%] self-start text-slate-200">
                          Hello Amit, your consult records from Apollo Clinic are ready. 
                          <span className="block mt-1 font-bold text-emerald-400">📄 Rx_Amit_Patel.pdf</span>
                          <span className="block font-bold text-emerald-400">🧾 Invoice_CC_482.pdf</span>
                        </div>
                      </div>

                      {/* Bottom Input Area */}
                      <div className="h-7 bg-slate-900 border border-slate-800 rounded-full flex items-center px-3 justify-between">
                        <span className="text-[8px] text-slate-400">Prescription received</span>
                        <CheckCheck className="w-3.5 h-3.5 text-secondary stroke-[2.5]" />
                      </div>
                    </div>
                  )}

                  {/* Step 6 Mockup: Follow-up Scheduler */}
                  {activeWorkflow === 6 && (
                    <div className="w-full max-w-sm space-y-3">
                      <div className="text-center mb-1">
                        <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">REVISITING PARAMETERS</span>
                        <h4 className="text-[13.5px] font-extrabold text-slate-800">Auto-Scheduled Reminders</h4>
                      </div>

                      <div className="space-y-2">
                        <div className="bg-white border border-slate-200 rounded-[14px] p-3 shadow-sm flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-[10px] bg-primary/10 flex items-center justify-center text-primary">
                              <Calendar className="w-4 h-4" />
                            </div>
                            <div>
                              <h5 className="text-[11.5px] font-bold text-slate-800 leading-none">Hypertension Review</h5>
                              <span className="text-[9px] text-slate-400 mt-1 block">Scheduled: 04-06-2026</span>
                            </div>
                          </div>
                          <span className="text-[9px] text-primary-emerald font-black uppercase bg-primary-emerald/10 px-2 py-0.5 rounded-full">
                            Active
                          </span>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-[14px] p-3 shadow-sm flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-[10px] bg-secondary/10 flex items-center justify-center text-secondary">
                              <MessageSquare className="w-4 h-4" />
                            </div>
                            <div>
                              <h5 className="text-[11.5px] font-bold text-slate-800 leading-none">WhatsApp Alert Offset</h5>
                              <span className="text-[9px] text-slate-400 mt-1 block">Trigger: 24 Hours Prior</span>
                            </div>
                          </div>
                          <span className="text-[9px] text-slate-400 font-bold uppercase bg-slate-100 px-2 py-0.5 rounded-full">
                            Configured
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                  <span>Interactive Walkthrough</span>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5, 6].map((idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-2 rounded-full transition-colors ${
                          activeWorkflow === idx ? "bg-primary" : "bg-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Premium Features Section */}
      <section id="features" className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[10px] text-primary font-bold uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full">
            Complete Suite Overview
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-3">
            Designed for Speed, Configured for Indian Clinics
          </h2>
          <p className="text-[14px] text-slate-500 mt-2.5">
            A comprehensive list of healthcare features built in consultation with active medical centers and clinics to eliminate administrative overhead.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Card 1: Appointments */}
          <div className="bg-white border border-slate-200/80 shadow-sm rounded-[24px] p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group">
            <div className="w-10 h-10 rounded-[12px] bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors mb-5">
              <Calendar className="w-5 h-5" />
            </div>
            <h4 className="text-[15.5px] font-black text-slate-900 mb-2">Smart Appointments</h4>
            <p className="text-[12px] text-slate-500 leading-relaxed mb-4">
              Schedule consults dynamically. Sync multi-doctor availability lists, calculate slot congestion scales, and trigger confirmation templates.
            </p>
            <span className="text-[10px] text-primary font-extrabold flex items-center gap-1 group-hover:underline">
              Learn workflow <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 2: Lobby Queue */}
          <div className="bg-white border border-slate-200/80 shadow-sm rounded-[24px] p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group">
            <div className="w-10 h-10 rounded-[12px] bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors mb-5">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="text-[15.5px] font-black text-slate-900 mb-2">Live Token Queue</h4>
            <p className="text-[12px] text-slate-500 leading-relaxed mb-4">
              Organize walk-in crowds and booked appointments. Present live status logs on lobby monitors and estimate consultation delays dynamically.
            </p>
            <span className="text-[10px] text-primary font-extrabold flex items-center gap-1 group-hover:underline">
              Learn workflow <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 3: GST Invoices */}
          <div className="bg-white border border-slate-200/80 shadow-sm rounded-[24px] p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group">
            <div className="w-10 h-10 rounded-[12px] bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors mb-5">
              <CreditCard className="w-5 h-5" />
            </div>
            <h4 className="text-[15.5px] font-black text-slate-900 mb-2">GST Billing & UPI QR</h4>
            <p className="text-[12px] text-slate-500 leading-relaxed mb-4">
              Generate invoices with automatically calculated CGST/SGST percentages. Present customized on-screen UPI QR codes to collect immediate payments.
            </p>
            <span className="text-[10px] text-primary font-extrabold flex items-center gap-1 group-hover:underline">
              Learn workflow <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 4: Prescription Pad */}
          <div className="bg-white border border-slate-200/80 shadow-sm rounded-[24px] p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group">
            <div className="w-10 h-10 rounded-[12px] bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors mb-5">
              <FileText className="w-5 h-5" />
            </div>
            <h4 className="text-[15.5px] font-black text-slate-900 mb-2">Digital prescription (Rx)</h4>
            <p className="text-[12px] text-slate-500 leading-relaxed mb-4">
              Quickly draft medication list templates using standard dosages, frequencies, and digital signatures. Reduces prescription time by 60%.
            </p>
            <span className="text-[10px] text-primary font-extrabold flex items-center gap-1 group-hover:underline">
              Learn workflow <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 5: WhatsApp Sync */}
          <div className="bg-white border border-slate-200/80 shadow-sm rounded-[24px] p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group">
            <div className="w-10 h-10 rounded-[12px] bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors mb-5">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h4 className="text-[15.5px] font-black text-slate-900 mb-2">WhatsApp Automation</h4>
            <p className="text-[12px] text-slate-500 leading-relaxed mb-4">
              Send PDF prescriptions, invoices, and diagnostic summaries instantly. Sends automated revisiting reminder templates prior to consultation.
            </p>
            <span className="text-[10px] text-primary font-extrabold flex items-center gap-1 group-hover:underline">
              Learn workflow <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 6: Patient Records */}
          <div className="bg-white border border-slate-200/80 shadow-sm rounded-[24px] p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group">
            <div className="w-10 h-10 rounded-[12px] bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors mb-5">
              <Activity className="w-5 h-5" />
            </div>
            <h4 className="text-[15.5px] font-black text-slate-900 mb-2">Unified Patient Timelines</h4>
            <p className="text-[12px] text-slate-500 leading-relaxed mb-4">
              Access entire patient files, including vitals history, allergy logs, diagnostics files, and previous checkups in a timeline folder.
            </p>
            <span className="text-[10px] text-primary font-extrabold flex items-center gap-1 group-hover:underline">
              Learn workflow <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </section>

      {/* Premium Dashboard Preview */}
      <section className="py-20 bg-slate-50 border-y border-slate-200/40 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-12 gap-12 items-center">
            <div className="md:col-span-5 flex flex-col gap-6">
              <div className="w-12 h-12 rounded-[16px] bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-6 h-6 stroke-[2.5]" />
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Designed for Doctors, Loved by Receptionists
              </h2>
              <p className="text-[14px] text-slate-500 leading-relaxed">
                ClinicCare operates as a fast web shell compatible with desktops, tablets, and mobile devices. It manages your lobby queues, automates prescription printing, and collects invoices without any complicated setup.
              </p>

              <div className="space-y-3.5">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <p className="text-[12.5px] text-slate-600 font-medium">
                    <strong className="text-slate-800 block">Tablet & iPad Optimized</strong> Easy consultation edits directly from hand-held tablets while conducting rounds.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <p className="text-[12.5px] text-slate-600 font-medium">
                    <strong className="text-slate-800 block">Print Prescription Ready</strong> Generate clean headers matching your existing physical letterhead presets.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <p className="text-[12.5px] text-slate-600 font-medium">
                    <strong className="text-slate-800 block">Offline Safe Queue</strong> Session state caching protects patient consultation queue lists if connection drops.
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-[28px] blur-xl" />
              
              {/* Premium Dashboard Frame representation */}
              <div className="bg-white border border-slate-200/80 rounded-[28px] p-6 shadow-2xl relative backdrop-blur-sm">
                <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span className="text-[11px] font-black text-slate-800">Aegis OS Configuration Suite</span>
                  </div>
                  <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider">Apollo Main Branch</span>
                </div>

                <div className="space-y-4">
                  {/* Doctor Card Mock */}
                  <div className="bg-slate-50 border border-slate-200 rounded-[20px] p-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-[13px]">
                        SC
                      </div>
                      <div>
                        <h4 className="text-[12.5px] font-bold text-slate-800">Dr. Sarah Connor, MD</h4>
                        <span className="text-[9.5px] text-slate-400 block mt-0.5">Cardiology Head • OPD Room A</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">
                      Active Consulting
                    </span>
                  </div>

                  {/* Operational Settings panel replica */}
                  <div className="bg-slate-50 border border-slate-200 rounded-[20px] p-4 space-y-2">
                    <h5 className="text-[10px] uppercase font-black tracking-widest text-slate-400 mb-2">Automated Triggers</h5>
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-100 text-[11px] font-bold text-slate-700">
                      <span>WhatsApp Prescription Dispatches</span>
                      <span className="text-primary">✓ Enabled</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-100 text-[11px] font-bold text-slate-700">
                      <span>Automatic SGST/CGST calculations (18%)</span>
                      <span className="text-primary">✓ Enabled</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 text-[11px] font-bold text-slate-700">
                      <span>24-Hour Follow-up alerts</span>
                      <span className="text-primary">✓ Enabled</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WhatsApp & Mobile Spotlight */}
      <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-12 gap-12 items-center">
          {/* Mobile phone mock */}
          <div className="md:col-span-5 relative flex justify-center">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/15 to-secondary/15 rounded-full blur-[100px] pointer-events-none -z-10" />

            <div className="w-[280px] bg-slate-900 border-[8px] border-slate-850 rounded-[44px] shadow-2xl overflow-hidden relative p-3 h-[520px] flex flex-col justify-between font-sans text-white border-slate-950">
              {/* Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-950 rounded-b-2xl" />

              {/* Chat screen */}
              <div className="flex-1 flex flex-col justify-between pt-4">
                <div className="flex items-center gap-2 border-b border-slate-800/60 pb-2.5 mb-2">
                  <div className="w-7 h-7 rounded-full bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center">CC</div>
                  <div>
                    <h5 className="text-[11px] font-bold leading-none">ClinicCare Alerts</h5>
                    <span className="text-[8px] text-emerald-400 font-bold block mt-0.5">Verified Business Account</span>
                  </div>
                </div>

                <div className="space-y-3 flex-1 flex flex-col justify-end pb-4 px-1">
                  <div className="bg-slate-800/80 border border-slate-750 p-3 rounded-[16px] text-[11.5px] text-slate-200 max-w-[85%] self-start shadow-sm">
                    Hi Amit, thank you for visiting Apollo Clinic today. 
                  </div>
                  
                  <div className="bg-slate-800/80 border border-slate-750 p-3 rounded-[16px] text-[11.5px] text-slate-200 max-w-[85%] self-start shadow-sm">
                    Here are your digital medical records:
                    <div className="mt-2 space-y-1.5">
                      <div className="bg-slate-900 p-2 rounded-[10px] flex items-center gap-2 border border-slate-800">
                        <FileText className="w-4 h-4 text-emerald-400" />
                        <div>
                          <span className="block text-[9.5px] font-bold truncate">Rx_Amit_Patel.pdf</span>
                          <span className="text-[8px] text-slate-400">142 KB • Medical Prescription</span>
                        </div>
                      </div>
                      <div className="bg-slate-900 p-2 rounded-[10px] flex items-center gap-2 border border-slate-800">
                        <CreditCard className="w-4 h-4 text-emerald-400" />
                        <div>
                          <span className="block text-[9.5px] font-bold truncate">Invoice_CC_482.pdf</span>
                          <span className="text-[8px] text-slate-400">98 KB • GST Invoice Receipt</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-800/80 border border-slate-750 p-3 rounded-[16px] text-[11.5px] text-slate-200 max-w-[85%] self-start shadow-sm">
                    Your follow-up is scheduled with Dr. Sarah Connor for <strong>04-June-2026</strong>. An alert reminder will be sent 24 hours prior.
                  </div>
                </div>
              </div>

              {/* Chat Input */}
              <div className="h-8 bg-slate-850 rounded-full border border-slate-800 px-3 flex items-center justify-between text-[10px] text-slate-400">
                <span>Prescriptions & Invoices Syncing</span>
                <CheckCheck className="w-4 h-4 text-emerald-400 stroke-[2.5]" />
              </div>
            </div>
          </div>

          {/* Right text panel */}
          <div className="md:col-span-7 flex flex-col gap-6">
            <div className="w-12 h-12 rounded-[16px] bg-primary/10 flex items-center justify-center text-primary">
              <Smartphone className="w-6 h-6" />
            </div>

            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Auto-Dispatch Invoices and Prescriptions on WhatsApp
            </h2>

            <p className="text-[14px] text-slate-500 leading-relaxed">
              Ditch printing paper, sorting records, and writing manually. The moment you save a prescription or invoice bill inside Aegis OS, it automatically converts to PDF format and dispatches via a verified WhatsApp business profile.
            </p>

            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              <div>
                <h4 className="text-[14px] font-extrabold text-slate-800">99.9% Open Rate</h4>
                <p className="text-[11.5px] text-slate-400 mt-1 leading-snug">
                  Patients lose SMS links but access prescriptions and billing records instantly inside WhatsApp chats.
                </p>
              </div>
              <div>
                <h4 className="text-[14px] font-extrabold text-slate-800">Zero Patient Calls</h4>
                <p className="text-[11.5px] text-slate-400 mt-1 leading-snug">
                  Reduces incoming front desk phone calls by 60% since patients always have their files saved on chat.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Calculator Section */}
      <section id="pricing" className="py-24 bg-slate-50 border-y border-slate-200/40 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-[10px] text-primary font-bold uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full">
              Simple Pricing Plan
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-3">
              Simple, Transparent Pricing for Indian Clinics
            </h2>
            <p className="text-[14px] text-slate-500 mt-2.5">
              Choose the plan that matches your practice size. Start your 14-day free trial instantly. Cancel anytime.
            </p>

            <div className="flex items-center justify-center gap-2 mt-8 bg-slate-200 p-1 rounded-[12px] w-fit mx-auto border border-slate-250">
              <button
                onClick={() => setIsYearly(false)}
                className={`px-4 py-2 rounded-[9px] text-[11px] font-bold transition-all focus:outline-none ${
                  !isYearly ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Monthly Billing
              </button>
              <button
                onClick={() => setIsYearly(true)}
                className={`px-4 py-2 rounded-[9px] text-[11px] font-bold transition-all focus:outline-none flex items-center gap-1.5 ${
                  isYearly ? "bg-gradient-to-r from-primary to-secondary text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Yearly Billing
                <span className="bg-white/20 text-[9px] px-1.5 py-0.5 rounded-full font-black">
                  Save 20%
                </span>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
            {/* Starter Plan */}
            <div className="bg-white border border-slate-200 rounded-[28px] p-8 flex flex-col justify-between shadow-sm relative overflow-hidden">
              <div>
                <h4 className="text-[14px] font-black text-slate-400 uppercase tracking-wider">Starter Clinic</h4>
                <p className="text-[12px] text-slate-500 mt-1">For independent single practitioners and consulting clinics.</p>

                <div className="my-6">
                  <span className="text-4xl font-black text-slate-900">
                    ₹{isYearly ? "1,199" : "1,499"}
                  </span>
                  <span className="text-[12px] text-slate-400 font-bold ml-1">/ Month</span>
                  {isYearly && <span className="block text-[10px] text-primary-emerald font-bold mt-1">Billed annually (₹14,388)</span>}
                </div>

                <div className="space-y-3.5 border-t border-slate-100 pt-6">
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Single Doctor Account</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Unlimited Patients & Logs</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Smart Booking Appointments</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>GST Invoices Generator</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Digital Rx Pad Creator</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-400 line-through">
                    <span>Lobby TV Queue Mode</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-400 line-through">
                    <span>WhatsApp Prescription Sync</span>
                  </div>
                </div>
              </div>

              <Link
                href="/dashboard"
                className="mt-8 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12.5px] font-bold text-center py-3 rounded-[12px] transition-colors focus:outline-none"
              >
                Start Free Trial
              </Link>
            </div>

            {/* Pro Plan (Recommended) */}
            <div className="bg-white border-[2.2px] border-primary rounded-[28px] p-8 flex flex-col justify-between shadow-lg relative overflow-hidden shadow-primary/5 transform md:-translate-y-2">
              <div className="absolute top-4 right-4 bg-primary text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                Most Popular
              </div>

              <div>
                <h4 className="text-[14px] font-black text-primary uppercase tracking-wider">Pro Clinic</h4>
                <p className="text-[12px] text-slate-500 mt-1">For busy OPD centers, laboratories, and specialized single-doctor clinics.</p>

                <div className="my-6">
                  <span className="text-4xl font-black text-slate-900">
                    ₹{isYearly ? "2,399" : "2,999"}
                  </span>
                  <span className="text-[12px] text-slate-400 font-bold ml-1">/ Month</span>
                  {isYearly && <span className="block text-[10px] text-primary-emerald font-bold mt-1">Billed annually (₹28,788)</span>}
                </div>

                <div className="space-y-3.5 border-t border-slate-100 pt-6">
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Up to 3 Doctor Roster Slots</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Unlimited Patients & Logs</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Live Token Queue Lobby Display</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>GST Invoices & dynamic UPI QR codes</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Digital prescriptions with Custom Brand Letterhead</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Automated WhatsApp Prescription & Bill Delivery</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Revisiting Reminder Alerts Scheduler</span>
                  </div>
                </div>
              </div>

              <Link
                href="/dashboard"
                className="mt-8 bg-gradient-to-r from-primary to-secondary text-white text-[12.5px] font-bold text-center py-3 rounded-[12px] shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 transition-all focus:outline-none"
              >
                Start Free Trial
              </Link>
            </div>

            {/* Enterprise/Multi-Doctor Plan */}
            <div className="bg-white border border-slate-200 rounded-[28px] p-8 flex flex-col justify-between shadow-sm relative overflow-hidden">
              <div>
                <h4 className="text-[14px] font-black text-slate-400 uppercase tracking-wider">Multi-Doctor Setup</h4>
                <p className="text-[12px] text-slate-500 mt-1">For polyclinics, diagnostic chains, and medical centers.</p>

                <div className="my-6">
                  <span className="text-4xl font-black text-slate-900">
                    ₹{isYearly ? "4,799" : "5,999"}
                  </span>
                  <span className="text-[12px] text-slate-400 font-bold ml-1">/ Month</span>
                  {isYearly && <span className="block text-[10px] text-primary-emerald font-bold mt-1">Billed annually (₹57,588)</span>}
                </div>

                <div className="space-y-3.5 border-t border-slate-100 pt-6">
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Unlimited Doctor Accounts</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Unlimited Patients, Bills & Prescriptions</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Multi-Doctor Lobby Queue Management</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>GST Invoices, UPI, & Net-Banking integrations</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Advanced Permissions Matrix (Staff & Doctor Roles)</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Custom WhatsApp templates & branding</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[12px] font-bold text-slate-700">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Dedicated Support Manager & API access</span>
                  </div>
                </div>
              </div>

              <Link
                href="/dashboard"
                className="mt-8 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12.5px] font-bold text-center py-3 rounded-[12px] transition-colors focus:outline-none"
              >
                Start Free Trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[10px] text-primary font-bold uppercase tracking-widest bg-primary/5 px-3 py-1 rounded-full">
            Real Reviews
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-3">
            What Active Doctors Say About ClinicCare
          </h2>
          <p className="text-[14px] text-slate-500 mt-2.5">
            Hear from leading specialists across India who restructured their clinic workflow using Aegis OS.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Review 1 */}
          <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm flex flex-col justify-between">
            <p className="text-[12.5px] text-slate-500 leading-relaxed italic">
              &ldquo;The Live Lobby token list reduced reception desk stress completely. Patients wait peacefully while viewing token numbers, and my consultation timing calculations are fully accurate.&rdquo;
            </p>
            <div className="flex items-center gap-3.5 mt-6 pt-4 border-t border-slate-100">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-[12.5px] text-slate-700">
                DR
              </div>
              <div>
                <h5 className="text-[12.5px] font-bold text-slate-900 leading-none">Dr. Sarah Connor</h5>
                <span className="text-[9.5px] text-slate-400 mt-1 block">Chief Cardiologist, Apollo Clinic</span>
              </div>
            </div>
          </div>

          {/* Review 2 */}
          <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm flex flex-col justify-between">
            <p className="text-[12.5px] text-slate-500 leading-relaxed italic">
              &ldquo;GST billing calculations and dynamic QR codes made checking out simple. Reception checkout speed decreased from 4 minutes to 30 seconds. And monthly accounts reports are generated in 1 click.&rdquo;
            </p>
            <div className="flex items-center gap-3.5 mt-6 pt-4 border-t border-slate-100">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-[12.5px] text-slate-700">
                SM
              </div>
              <div>
                <h5 className="text-[12.5px] font-bold text-slate-900 leading-none">Dr. Shaun Murphy</h5>
                <span className="text-[9.5px] text-slate-400 mt-1 block">Pediatrician, St. Bonaventure OPD</span>
              </div>
            </div>
          </div>

          {/* Review 3 */}
          <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm flex flex-col justify-between">
            <p className="text-[12.5px] text-slate-500 leading-relaxed italic">
              &ldquo;Prescriptions on WhatsApp are a massive hit! Patients no longer carry or misplace paper Rx sheets. The medical logs are saved securely, and old records are loaded immediately on subsequent consults.&rdquo;
            </p>
            <div className="flex items-center gap-3.5 mt-6 pt-4 border-t border-slate-100">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-[12.5px] text-slate-700">
                GH
              </div>
              <div>
                <h5 className="text-[12.5px] font-bold text-slate-900 leading-none">Dr. Gregory House</h5>
                <span className="text-[9.5px] text-slate-400 mt-1 block">Director of OPD Care, Princeton Diagnostics</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Bottom Banner */}
      <section className="py-20 px-6 max-w-6xl mx-auto text-center relative">
        <div className="bg-gradient-to-r from-primary to-secondary text-white rounded-[32px] p-8 md:p-12 shadow-xl shadow-primary/10 relative overflow-hidden">
          {/* Decorative interior details */}
          <div className="absolute inset-0 bg-white/5 opacity-40 pointer-events-none" />
          <div className="absolute -top-12 -left-12 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -right-12 w-45 h-45 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight relative z-10 leading-tight">
            Ready to Modernize Your Clinic?
          </h2>
          <p className="text-[14px] text-white/80 max-w-xl mx-auto mt-4 relative z-10 leading-relaxed">
            Join 5,000+ medical specialists using ClinicCare to eliminate lobby rush, speed up prescription workflows, and simplify manual GST billing transactions.
          </p>

          <div className="mt-8 flex flex-wrap justify-center items-center gap-4 relative z-10">
            <Link
              href="/dashboard"
              className="bg-white text-primary font-bold text-[13.5px] px-8 py-4 rounded-[14px] shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all focus:outline-none"
            >
              Start Your Free Trial
            </Link>
            <a
              href="#pricing"
              className="bg-primary/20 text-white border border-white/20 font-bold text-[13.5px] px-7 py-4 rounded-[14px] hover:bg-primary/30 transition-all focus:outline-none"
            >
              Request Call Back
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-16 px-6 md:px-12 mt-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Left panel logo */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[10px] bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white">
                <Activity className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-[15.5px] font-black text-white leading-none">ClinicCare</h4>
                <span className="text-[9px] text-primary font-bold uppercase tracking-widest leading-none block mt-0.5">Aegis OS</span>
              </div>
            </div>
            <p className="text-[11.5px] leading-relaxed text-slate-500">
              A premium, high-speed clinic operating system built specifically to simplify lobby queue management, digital prescriptions, GST billing, and WhatsApp messaging for Indian doctors.
            </p>
          </div>

          {/* Core Modules links */}
          <div>
            <h5 className="text-[11.5px] font-black text-white uppercase tracking-wider mb-4">Product Suite</h5>
            <ul className="space-y-2 text-[12px] font-bold">
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">Overview Dashboard</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">Patients Registrar</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">Appointments Planner</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">Consultations pad</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">GST Invoices Suite</Link></li>
            </ul>
          </div>

          {/* Legal references */}
          <div>
            <h5 className="text-[11.5px] font-black text-white uppercase tracking-wider mb-4">Security & Legal</h5>
            <ul className="space-y-2 text-[12px] font-bold text-slate-500">
              <li><span className="hover:text-slate-400 cursor-pointer">EHR Encryption Standards</span></li>
              <li><span className="hover:text-slate-400 cursor-pointer">HIPAA & DISHA Compliant</span></li>
              <li><span className="hover:text-slate-400 cursor-pointer">Terms of Service</span></li>
              <li><span className="hover:text-slate-400 cursor-pointer">Privacy & Cookie Policies</span></li>
              <li><span className="hover:text-slate-400 cursor-pointer">Uptime Service Agreement</span></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h5 className="text-[11.5px] font-black text-white uppercase tracking-wider mb-4">Contact & Support</h5>
            <ul className="space-y-2 text-[12px] font-bold text-slate-500">
              <li>Email: <a href="mailto:support@cliniccare.in" className="text-slate-400 hover:text-primary">support@cliniccare.in</a></li>
              <li>Phone: <span className="text-slate-400">+91 (80) 4920-4002</span></li>
              <li>Address: <span className="block mt-1 font-normal text-[11px]">82, 4th Block, Koramangala,<br />Bengaluru, Karnataka 560034</span></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-slate-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between text-[11px] text-slate-600 font-bold">
          <span>&copy; 2026 ClinicCare Health. All rights reserved.</span>
          <div className="flex gap-4 mt-4 md:mt-0">
            <span className="hover:underline cursor-pointer">LinkedIn</span>
            <span className="hover:underline cursor-pointer">Twitter</span>
            <span className="hover:underline cursor-pointer">YouTube Demo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
