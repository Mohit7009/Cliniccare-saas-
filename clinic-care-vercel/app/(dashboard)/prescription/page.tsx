"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { db, DBWhatsAppLog } from "@/lib/db";
import { generatePDFFromElement, printElement } from "@/lib/pdfHelper";
import CreateBillModal from "@/components/modals/CreateBillModal";
import {
  Pill,
  Search,
  Plus,
  Printer,
  Download,
  MessageSquare,
  X,
  FileText,
  User,
  Activity,
  CheckCircle,
  Eye,
  ArrowRight,
  TrendingUp,
  MapPin,
  ChevronRight,
  Send,
  Check,
  AlertCircle,
  CreditCard
} from "lucide-react";

// Mock Issued Prescriptions Database Archive
const initialPrescriptions = [
  {
    invoiceNo: "INV-2026-902",
    date: "May 27, 2026 • 10:30 AM",
    id: "PT-4829",
    name: "Aarav Sharma",
    age: "42 Yrs",
    gender: "Male",
    phone: "+91 98765 43210",
    condition: "Type-2 Diabetes",
    vitals: { bp: "120/80 mmHg", spo2: "98%", temp: "98.6 °F", pulse: "76 bpm" },
    medicines: [
      { name: "Tab. Glycomet GP 1mg", dose: "1-0-1", timing: "After Meal", duration: "30 Days", qty: 60 },
      { name: "Tab. Telma 40mg", dose: "1-0-0", timing: "Before Meal", duration: "30 Days", qty: 30 }
    ],
    advice: "Drink plenty of warm fluids. Check blood sugar level weekly.",
    status: "Delivered", // WhatsApp state
    channel: "WhatsApp",
    fee: "₹450"
  },
  {
    invoiceNo: "INV-2026-891",
    date: "May 25, 2026 • 11:00 AM",
    id: "PT-9021",
    name: "Priyanshi Sen",
    age: "29 Yrs",
    gender: "Female",
    phone: "+91 99123 45678",
    condition: "Chronic Asthma",
    vitals: { bp: "115/75 mmHg", spo2: "95%", temp: "99.1 °F", pulse: "84 bpm" },
    medicines: [
      { name: "Syr. Ascoril LS (10ml)", dose: "1-1-1", timing: "After Meal", duration: "5 Days", qty: 15 },
      { name: "Budecort Inhaler 200mcg", dose: "1-0-1", timing: "Before Meal", duration: "15 Days", qty: 30 }
    ],
    advice: "Calibrate inhaler doses. Complete spirometry lung review next week.",
    status: "Delivered",
    channel: "WhatsApp",
    fee: "₹350"
  },
  {
    invoiceNo: "INV-2026-804",
    date: "May 20, 2026 • 11:30 AM",
    id: "PT-7718",
    name: "Rajesh Patel",
    age: "61 Yrs",
    gender: "Male",
    phone: "+91 97890 12345",
    condition: "Hypertension",
    vitals: { bp: "145/95 mmHg", spo2: "97%", temp: "98.4 °F", pulse: "70 bpm" },
    medicines: [
      { name: "Tab. Cilacar 10mg", dose: "0-0-1", timing: "After Meal", duration: "30 Days", qty: 30 }
    ],
    advice: "Strict sodium control in meals. Weekly blood pressure Holter check.",
    status: "Sent",
    channel: "SMS",
    fee: "₹600"
  },
  {
    invoiceNo: "INV-2026-788",
    date: "May 15, 2026 • 09:00 AM",
    id: "PT-1038",
    name: "Anjali Gupta",
    age: "34 Yrs",
    gender: "Female",
    phone: "+91 96543 21098",
    condition: "Pregnancy Routine",
    vitals: { bp: "110/70 mmHg", spo2: "99%", temp: "98.6 °F", pulse: "78 bpm" },
    medicines: [
      { name: "Tab. Folvite 5mg", dose: "1-0-0", timing: "After Meal", duration: "90 Days", qty: 90 }
    ],
    advice: "Iron and calcium supplement followups. Keep hydration levels optimal.",
    status: "Pending",
    channel: "None",
    fee: "₹1,200"
  }
];

export default function PrescriptionPage() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [selectedRx, setSelectedRx] = useState<any | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState("");
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [createBillOpen, setCreateBillOpen] = useState(false);
  const [billingPatientId, setBillingPatientId] = useState("");
  const [signatureData, setSignatureData] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSignatureData(localStorage.getItem("aegis_doc_signature_data"));
    }
  }, []);

  const handlePrintRx = (rx: any) => {
    setSelectedRx(rx);
    setTimeout(() => {
      printElement("print-prescription-area");
    }, 150);
  };

  const handleDownloadPrescriptionPDF = async (rx: any) => {
    if (!rx) return;
    const formattedName = (rx.name || "Patient").replace(/\s+/g, "_");
    const filename = `Prescription-${rx.invoiceNo || rx.id}-${formattedName}.pdf`;
    setPdfError(null);

    try {
      await generatePDFFromElement("print-prescription-area", {
        filename,
        onStart: () => {
          setGeneratingPdf(true);
          setPdfProgress("Preparing layout sandbox...");
          triggerBanner("Generating high-resolution Prescription PDF...");
        },
        onProgress: (step: string) => {
          setPdfProgress(step);
        },
        onSuccess: () => {
          setGeneratingPdf(false);
          setPdfProgress("");
          triggerBanner("Prescription PDF downloaded successfully!");
        },
        onError: (err) => {
          setGeneratingPdf(false);
          setPdfProgress("");
          setPdfError("Canvas rendering failed. Please try print fallback.");
          triggerBanner("Failed to generate PDF. Retrying...");
          console.error("PDF generation error:", err);
        }
      });
    } catch (err) {
      setGeneratingPdf(false);
      setPdfProgress("");
      setPdfError("Download blocked by client browser policies.");
      triggerBanner("Download failed. Please try printing or reload.");
    }
  };

  // WhatsApp Dialog States
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [whatsappMsg, setWhatsappMsg] = useState("");
  const [whatsappTargetName, setWhatsappTargetName] = useState("");
  const [whatsappTargetPhone, setWhatsappTargetPhone] = useState("");
  const [whatsappDeliveryStatus, setWhatsappDeliveryStatus] = useState<"pending" | "sent" | "delivered">("pending");
  const [activeOutreachRx, setActiveOutreachRx] = useState<any | null>(null);

  const triggerBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 4000);
  };

  useEffect(() => {
    const loadPrescriptions = async () => {
      const clinicId = user?.clinic_id || "";
      const pts = await db.patients.list(clinicId);
      const list = await db.prescriptions.list(clinicId);
      setPrescriptions(mapList(list, pts));
    };

    const mapList = (list: any[], pts: any[]) => {
      return list.map((p: any) => {
        const matchedPt = pts.find((pt: any) => pt.patient_id === p.patient_id || pt.id === p.patient_id);
        const phone = matchedPt?.phone || p.phone || "+91 98765 43210";
        const age = matchedPt?.age || p.age || "42 Yrs";
        const gender = matchedPt?.gender || p.gender || "Male";
        
        return {
          invoiceNo: p.id || "Rx-Mock",
          date: p.created_at ? new Date(p.created_at).toLocaleDateString("en-IN", {
            day: "numeric", month: "short", year: "numeric"
          }) + " • " + new Date(p.created_at).toLocaleTimeString("en-IN", {
            hour: "2-digit", minute: "2-digit"
          }) : "May 27, 2026 • 10:30 AM",
          id: p.patient_id || "PT-4829",
          name: p.patient_name || matchedPt?.name || "Aarav Sharma",
          age,
          gender,
          phone,
          condition: p.diagnoses && p.diagnoses.length > 0 ? p.diagnoses.join(", ") : (p.condition || "General Consultation"),
          vitals: p.vitals || { bp: "120/80 mmHg", spo2: "98%", temp: "98.6 °F", pulse: "76 bpm" },
          medicines: p.medicines || [],
          advice: p.advice || "",
          status: p.whatsapp_status || "Delivered",
          channel: p.channel || "WhatsApp",
          fee: p.fee || "₹450",
          doctor_name: p.doctor_name || "Dr. Sarah Connor",
          rawCreatedAt: p.created_at
        };
      });
    };

    loadPrescriptions();

    window.addEventListener("aegis_data_synced", loadPrescriptions);
    return () => {
      window.removeEventListener("aegis_data_synced", loadPrescriptions);
    };
  }, [user]);

  useEffect(() => {
    const targetPrescription = sessionStorage.getItem("aegis_select_prescription");
    if (targetPrescription && prescriptions.length > 0) {
      const match = prescriptions.find(p => p.invoiceNo === targetPrescription || p.id === targetPrescription);
      if (match) {
        setSelectedRx(match);
        sessionStorage.removeItem("aegis_select_prescription");
      }
    }
  }, [prescriptions]);

  const handleWhatsAppOutreach = (rx: any) => {
    setActiveOutreachRx(rx);
    setWhatsappTargetName(rx.name);
    setWhatsappTargetPhone(rx.phone);
    setWhatsappDeliveryStatus("pending");

    // Load message template
    let templatesStr = localStorage.getItem("aegis_msg_templates");
    let templates = {
      prescription: "Hi [Patient], your digital Rx prescription from [Doctor] is ready: [Link]."
    };
    if (templatesStr) {
      try {
        const parsed = JSON.parse(templatesStr);
        if (parsed.prescription) templates.prescription = parsed.prescription;
      } catch (e) {}
    }

    const msg = templates.prescription
      .replace(/\[Patient\]/g, rx.name)
      .replace(/\[Clinic\]/g, "APOLLO CLINIC")
      .replace(/\[Doctor\]/g, rx.doctor_name || "Dr. Sarah Connor")
      .replace(/\[Link\]/g, `https://aegis-health.in/rx/${rx.id || rx.invoiceNo}`);

    setWhatsappMsg(msg);
    setWhatsappModalOpen(true);
  };

  const handleDispatchWhatsApp = async () => {
    if (!activeOutreachRx) return;
    setWhatsappDeliveryStatus("sent");
    triggerBanner("WhatsApp payload dispatched via Aegis Gateway.");

    const clinicId = user?.clinic_id || "default";
    const logPayload: DBWhatsAppLog = {
      recipient_phone: whatsappTargetPhone,
      message_type: "Prescription",
      status: "sent",
      sent_by: user?.name || "OPD Front Desk",
      payload: {
        patient_name: whatsappTargetName,
        message_text: whatsappMsg,
        document_id: activeOutreachRx.invoiceNo || "Rx-Mock"
      }
    };

    try {
      const newLog = await db.whatsappLogs.create(clinicId, logPayload);
      window.dispatchEvent(new Event("aegis_data_synced"));

      setTimeout(async () => {
        setWhatsappDeliveryStatus("delivered");
        triggerBanner("WhatsApp message read by patient (Double blue checkmarks).");

        if (newLog.id) {
          await db.whatsappLogs.updateStatus(clinicId, newLog.id, "delivered");
        }

        // Update prescription status in view
        setPrescriptions(prev => prev.map(p => p.invoiceNo === activeOutreachRx.invoiceNo ? { ...p, status: "Delivered", channel: "WhatsApp" } : p));
        window.dispatchEvent(new Event("aegis_data_synced"));
      }, 2000);
    } catch (e) {
      console.error(e);
      triggerBanner("Error sending WhatsApp message.");
    }
  };

  const filteredRx = prescriptions.filter((rx) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      rx.name.toLowerCase().includes(q) ||
      rx.id.toLowerCase().includes(q) ||
      rx.phone.includes(q) ||
      rx.condition.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeTab === "All") return true;
    if (activeTab === "Today") {
      const todayStr = new Date().toDateString();
      const rxDate = rx.rawCreatedAt ? new Date(rx.rawCreatedAt) : new Date();
      return rxDate.toDateString() === todayStr;
    }
    if (activeTab === "Sent") return rx.status === "Sent" || rx.status === "Delivered";
    if (activeTab === "Pending") return rx.status === "Pending";
    return true;
  });

  const totalTodayRx = useMemo(() => {
    const todayStr = new Date().toDateString();
    return prescriptions.filter((rx) => {
      const rxDate = rx.rawCreatedAt ? new Date(rx.rawCreatedAt) : new Date();
      return rxDate.toDateString() === todayStr;
    }).length;
  }, [prescriptions]);

  const dispatchRate = useMemo(() => {
    if (prescriptions.length === 0) return 0;
    const dispatched = prescriptions.filter(p => p.status === "Sent" || p.status === "Delivered").length;
    return Math.round((dispatched / prescriptions.length) * 100);
  }, [prescriptions]);

  const avgMeds = useMemo(() => {
    if (prescriptions.length === 0) return "0.0";
    const totalMeds = prescriptions.reduce((sum, rx) => sum + (rx.medicines?.length || 0), 0);
    return (totalMeds / prescriptions.length).toFixed(1);
  }, [prescriptions]);

  return (
    <div className="space-y-6 pb-16 relative">
      {/* Toast Banner */}
      {bannerMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-slate-900 border border-slate-800 text-white text-[12px] font-bold rounded-full shadow-xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-primary" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {/* Analytics widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-4 rounded-[16px] flex flex-col justify-between h-[90px]">
          <div>
            <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">Total Rx Issued (Today)</span>
            <span className="block text-[18px] font-black text-text-main mt-1">{totalTodayRx} Prescriptions</span>
          </div>
          <span className="text-[9.5px] text-text-muted font-semibold">
            Realtime database synced
          </span>
        </div>

        <div className="glass-card p-4 rounded-[16px] flex flex-col justify-between h-[90px]">
          <div>
            <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">Digital Dispatch Rate</span>
            <span className="block text-[18px] font-black text-text-main mt-1">{dispatchRate}%</span>
          </div>
          <span className="text-[9.5px] text-text-muted font-bold">Via automated WhatsApp Aegis sync</span>
        </div>

        <div className="glass-card p-4 rounded-[16px] flex flex-col justify-between h-[90px]">
          <div>
            <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">Average Medications</span>
            <span className="block text-[18px] font-black text-text-main mt-1">{avgMeds} drugs / visit</span>
          </div>
          <span className="text-[9.5px] text-text-muted font-bold">Optimized to reduce patient side-effects</span>
        </div>
      </div>

      {/* Main Search & New Prescription Trigger */}
      <div className="glass-card p-4 rounded-[18px] flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-200/50 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search issued prescriptions by name, ID, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-white border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 transition-all shadow-inner"
          />
        </div>

        {user?.role !== "receptionist" && (
          <Link
            href="/consultation"
            className="px-4 h-10 bg-primary hover:bg-primary/95 text-white text-[11.5px] font-extrabold rounded-[12px] transition-all flex items-center justify-center gap-1.5 focus:outline-none hover:shadow-md hover:shadow-primary/10"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Create Prescription
          </Link>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {["All", "Today", "Sent", "Pending"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 text-[11px] font-extrabold rounded-[10px] border whitespace-nowrap focus:outline-none transition-all ${
              activeTab === tab
                ? "bg-primary/10 border-primary/20 text-primary"
                : "bg-white border-slate-200 text-text-sub hover:border-slate-300"
            }`}
          >
            {tab} Prescriptions
          </button>
        ))}
      </div>

      {/* Prescription Registry Table card wrapper */}
      <div className="glass-card rounded-[20px] overflow-hidden border border-slate-200/50 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-black uppercase tracking-widest text-text-muted">
                <th className="px-6 py-4">Prescription Date</th>
                <th className="px-6 py-4">Patient Profile</th>
                <th className="px-6 py-4">Clinical Diagnosis</th>
                <th className="px-6 py-4">Prescribed Drugs</th>
                <th className="px-6 py-4">Dispatch Status</th>
                <th className="px-6 py-4 text-right">Archived Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150/40 text-[11.5px] font-bold text-text-sub">
              {filteredRx.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted text-[11px]">
                    No issued prescriptions found matching query.
                  </td>
                </tr>
              ) : (
                filteredRx.map((rx, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary-emerald" />
                        <span>{rx.date}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div>
                        <span className="block text-text-main leading-tight">{rx.name}</span>
                        <span className="block text-[9.5px] text-text-muted font-bold mt-0.5">{rx.id} • {rx.phone}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-primary font-black uppercase text-[10px] tracking-wide">{rx.condition}</span>
                    </td>

                    <td className="px-6 py-4">
                      <span>{rx.medicines.length} Medicines ({rx.medicines.reduce((s: number, m: any) => s + (m.qty || 0), 0)} Units)</span>
                    </td>

                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider ${
                        rx.status === "Delivered"
                          ? "bg-success/10 text-success border border-success/20"
                          : rx.status === "Sent"
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "bg-warning/10 text-warning border border-warning/20"
                      }`}>
                        {rx.status} {rx.channel !== "None" && `via ${rx.channel}`}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedRx(rx)}
                          className="px-2.5 py-1.5 bg-primary/10 hover:bg-primary text-primary hover:text-white rounded-[8px] text-[10.5px] font-black transition-all flex items-center gap-1 focus:outline-none shadow-sm"
                          title="View Prescription"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                        <button
                          onClick={() => {
                            setBillingPatientId(rx.id);
                            setCreateBillOpen(true);
                          }}
                          className="px-2.5 py-1.5 bg-success/10 hover:bg-success text-success hover:text-white rounded-[8px] text-[10.5px] font-black transition-all flex items-center gap-1 focus:outline-none shadow-sm"
                          title="Generate Bill"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          Bill
                        </button>
                        <button
                          onClick={() => handlePrintRx(rx)}
                          className="p-1.5 hover:bg-slate-100 rounded text-text-sub transition-colors focus:outline-none"
                          title="Print"
                        >
                          <Printer className="w-4 h-4 text-primary" />
                        </button>
                        <button
                          onClick={() => handleWhatsAppOutreach(rx)}
                          className="p-1.5 hover:bg-slate-100 rounded text-text-sub transition-colors focus:outline-none"
                          title="WhatsApp"
                        >
                          <MessageSquare className="w-4 h-4 text-success" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ==========================================
          DYNAMIC PRESCRIPTION LETTERHEAD PREVIEW MODAL
         ========================================== */}
      {selectedRx && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Modal Actions bar */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-primary" />
                <h3 className="text-[13px] font-extrabold text-text-main uppercase tracking-wider">Archived Letterhead Prescription Preview</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownloadPrescriptionPDF(selectedRx)}
                  disabled={generatingPdf}
                  className="px-2.5 h-8 bg-white border border-slate-200 text-text-sub text-[10px] font-extrabold rounded-md transition-colors flex items-center gap-1 focus:outline-none disabled:opacity-50"
                >
                  {generatingPdf ? (
                    <span className="animate-spin text-[10px] mr-0.5">⌛</span>
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  {generatingPdf ? "Processing..." : "PDF"}
                </button>
                <button 
                  onClick={() => {
                    setSelectedRx(null);
                    setPdfError(null);
                  }}
                  className="p-1 hover:bg-slate-200 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Download Status & Fallback Alerts */}
            {generatingPdf && (
              <div className="px-6 py-2 bg-primary/10 border-b border-primary/20 text-primary text-[11px] font-bold flex items-center gap-2">
                <span className="animate-spin text-[12px]">⌛</span>
                <span>PDF Pipeline Progress: <b>{pdfProgress}</b></span>
              </div>
            )}
            {pdfError && (
              <div className="px-6 py-3 bg-red-500/10 border-b border-red-500/20 text-danger text-[11px] font-bold flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-danger" />
                  <span>Export Failure: {pdfError}</span>
                </div>
                <div className="flex gap-2 mt-1">
                  <button 
                    onClick={() => handleDownloadPrescriptionPDF(selectedRx)}
                    className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black uppercase focus:outline-none transition-colors"
                  >
                    Retry Download
                  </button>
                  <button 
                    onClick={() => {
                      printElement("print-prescription-area");
                      setPdfError(null);
                    }}
                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-text-sub rounded text-[10px] font-black uppercase focus:outline-none transition-colors"
                  >
                    Use Alternative Print Path
                  </button>
                </div>
              </div>
            )}

            {/* Printable Letterhead Area */}
            <div id="print-prescription-area" className="p-8 space-y-6 max-h-[500px] overflow-y-auto bg-white font-sans text-slate-800">
              
              {/* Header Letterhead */}
              <div className="flex justify-between items-start border-b-[2.5px] border-primary pb-4">
                <div>
                  <h1 className="text-[18px] font-black text-text-main tracking-tight">
                    APOLLO CLINIC
                  </h1>
                  <span className="text-[9.5px] text-text-muted font-bold block">14, Outer Ring Road, Indiranagar, Bengaluru</span>
                  <span className="text-[9px] text-text-muted font-semibold block mt-0.5">Phone: +91 80 4920 1200 | GSTIN: 29AAAAA0000A1Z5</span>
                </div>
                <div className="text-right">
                  <h2 className="text-[13.5px] font-black text-text-main">Dr. Sarah Connor</h2>
                  <span className="text-[9.5px] text-primary font-bold block">MD, Chief Cardiologist</span>
                  <span className="text-[8.5px] text-text-muted font-semibold block mt-0.5">KMC Reg No: 89201-B</span>
                </div>
              </div>

              {/* Patient Demographics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-4 border border-slate-100 rounded-[14px] text-[11px] font-bold text-text-sub leading-normal">
                <div>
                  <span className="text-text-muted block text-[9.5px] uppercase font-medium">Patient ID</span>
                  <span className="text-text-main block">{selectedRx.id}</span>
                </div>
                <div>
                  <span className="text-text-muted block text-[9.5px] uppercase font-medium">Patient Name</span>
                  <span className="text-text-main block">{selectedRx.name}</span>
                </div>
                <div>
                  <span className="text-text-muted block text-[9.5px] uppercase font-medium">Age / Gender</span>
                  <span className="text-text-main block">{selectedRx.age} • {selectedRx.gender}</span>
                </div>
                <div>
                  <span className="text-text-muted block text-[9.5px] uppercase font-medium">OPD Date</span>
                  <span className="text-text-main block">{selectedRx.date.split(" • ")[0]}</span>
                </div>
              </div>

              {/* R/x Medicines Area */}
              <div className="space-y-4">
                <span className="text-[13px] font-black text-text-main border-b border-slate-100 pb-1 block">R<sub>x</sub> Prescriptions</span>
                
                <table className="w-full text-left text-[11px] font-bold text-text-sub border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-text-muted text-[9px] uppercase tracking-wider">
                      <th className="py-2">#</th>
                      <th className="py-2">Medicine Details</th>
                      <th className="py-2">Dosage Pattern</th>
                      <th className="py-2">Timing Meal</th>
                      <th className="py-2 font-semibold">Duration</th>
                      <th className="py-2 text-right">Total Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-text-sub">
                    {selectedRx.medicines.map((med: any, index: number) => (
                      <tr key={index}>
                        <td className="py-3 font-extrabold text-primary">{index + 1}</td>
                        <td className="py-3">
                          <span className="text-text-main block">{med.name}</span>
                        </td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 bg-slate-100 text-text-main rounded font-black tracking-widest text-[9.5px]">{med.dose}</span>
                        </td>
                        <td className="py-3 text-text-muted font-medium">{med.timing}</td>
                        <td className="py-3 font-semibold">{med.duration}</td>
                        <td className="py-3 text-right text-text-main">{med.qty} tabs</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Advice Notes */}
              <div className="bg-slate-50/50 border border-slate-150 p-4 rounded-[16px] space-y-2 text-[11px] font-bold">
                <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Doctor's Advice & Directions</span>
                <p className="text-text-main leading-relaxed font-semibold">{selectedRx.advice}</p>
                <div className="flex gap-4 pt-1.5 text-text-sub text-[9.5px]">
                  <span>Payment status: <b>Cleared (UPI Success)</b></span>
                </div>
              </div>

              {/* Dynamic QR Dynamic Payments + Signature layout footer */}
              <div className="flex justify-between items-end border-t border-slate-100 pt-6">
                
                {/* Dynamic UPI QR Code box placeholder */}
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 border border-slate-200/80 bg-slate-50 rounded-lg flex items-center justify-center p-1.5 shadow-inner">
                    <svg className="w-full h-full text-slate-800" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
                      <rect x="5" y="5" width="25" height="25" />
                      <rect x="10" y="10" width="15" height="15" fill="currentColor" />
                      <rect x="70" y="5" width="25" height="25" />
                      <rect x="75" y="10" width="15" height="15" fill="currentColor" />
                      <rect x="5" y="70" width="25" height="25" />
                      <rect x="10" y="75" width="15" height="15" fill="currentColor" />
                      <path d="M45,15 L55,15 L55,25 L45,25 Z M45,45 L55,45 M15,45 L25,45 M75,45 L85,45 M45,75 L55,75 M75,75 L85,75" />
                    </svg>
                  </div>
                  <div>
                    <span className="block text-[8px] text-text-muted uppercase font-bold">Fee Status</span>
                    <span className="block text-[10.5px] font-black text-success">Cleared (GPay/PhonePe)</span>
                    <span className="block text-[8px] text-text-muted font-medium mt-0.5">Clears direct to Clinic A/C</span>
                  </div>
                </div>

                {/* Doctor signature section */}
                <div className="text-center">
                  <div className="h-9 opacity-85 select-none relative mb-1.5 flex items-center justify-center">
                    {signatureData ? (
                      <img src={signatureData} alt="Signature" className="h-9 object-contain mx-auto" />
                    ) : (
                      /* Simulated elegant handwritten-style svg stroke signature */
                      <svg viewBox="0 0 100 30" className="w-24 h-9 text-slate-700 mx-auto" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M10,18 C20,10 35,5 45,20 C50,28 65,15 80,10 M35,12 C45,12 60,12 70,12" />
                      </svg>
                    )}
                  </div>
                  <span className="block text-[11px] font-extrabold text-text-main leading-none">Dr. Sarah Connor</span>
                  <span className="block text-[8px] text-text-muted mt-1 uppercase tracking-widest font-black">Authorized Signatory</span>
                </div>
              </div>

            </div>

            {/* Modal footer print action */}
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => {
                  setSelectedRx(null);
                  setPdfError(null);
                }}
                className="px-3.5 h-9 border border-slate-200 hover:bg-slate-100 text-text-sub text-[10.5px] font-bold rounded-[8px] transition-colors focus:outline-none"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  printElement("print-prescription-area");
                }}
                className="px-4 h-9 bg-primary text-white text-[10.5px] font-extrabold rounded-[8px] hover:shadow-md hover:shadow-primary/10 transition-all focus:outline-none"
              >
                Print Document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          WHATSAPP DIALOG MESSAGE PREVIEW MODAL
         ========================================== */}
      {whatsappModalOpen && activeOutreachRx && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-3xl w-full overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-success" />
                <h3 className="text-[14px] font-extrabold text-text-main">WhatsApp Prescription Outreach</h3>
              </div>
              <button 
                onClick={() => setWhatsappModalOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 2-Column Body with PDF preview */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-150">
              
              {/* Left Column: Form & Composer */}
              <div className="p-6 space-y-4 text-[11px] font-bold text-text-sub flex flex-col justify-between">
                <div className="space-y-4">
                  <div>
                    <span className="text-[9.5px] text-text-muted uppercase block mb-1">Recipient Patient</span>
                    <span className="text-text-main text-[12.5px] font-black">{whatsappTargetName} ({whatsappTargetPhone})</span>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[9.5px] text-text-muted uppercase block">Message Text Draft</label>
                    <textarea
                      rows={4}
                      value={whatsappMsg}
                      onChange={(e) => setWhatsappMsg(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[11.5px] text-text-main focus:outline-none focus:border-primary/80 focus:bg-white transition-all shadow-inner leading-relaxed"
                    />
                  </div>

                  {/* Delivery Tracker */}
                  <div className="bg-slate-50 p-3.5 border border-slate-150 rounded-xl flex items-center justify-between">
                    <span>Outreach Dispatch Status:</span>
                    <span className={`px-2 py-0.5 rounded text-[9.5px] uppercase tracking-wider flex items-center gap-0.5 ${
                      whatsappDeliveryStatus === "delivered" 
                        ? "bg-success/10 text-success border border-success/20" 
                        : whatsappDeliveryStatus === "sent"
                        ? "bg-primary/10 text-primary border border-primary/20 animate-pulse"
                        : "bg-slate-100 text-text-muted"
                    }`}>
                      {whatsappDeliveryStatus === "delivered" ? (
                        <>
                          <Check className="w-3.5 h-3.5 stroke-[3] text-success" />
                          <span>Delivered</span>
                        </>
                      ) : whatsappDeliveryStatus === "sent" ? (
                        <span>Sent</span>
                      ) : (
                        <span>Pending</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    onClick={() => setWhatsappModalOpen(false)}
                    className="px-3.5 h-9 border border-slate-200 hover:bg-slate-100 text-text-sub text-[10.5px] font-bold rounded-[8px] transition-colors focus:outline-none"
                  >
                    Close
                  </button>
                  <button
                    onClick={handleDispatchWhatsApp}
                    className="px-4 h-9 bg-success text-white text-[10.5px] font-extrabold rounded-[8px] hover:shadow-md hover:shadow-success/10 transition-all flex items-center gap-1.5 focus:outline-none"
                  >
                    <Send className="w-3.5 h-3.5 animate-pulse" />
                    {whatsappDeliveryStatus !== "pending" ? "Resend Message" : "Send WhatsApp"}
                  </button>
                </div>
              </div>

              {/* Right Column: Live Document PDF Preview */}
              <div className="p-6 bg-slate-50/50 space-y-4 max-h-[460px] overflow-y-auto">
                <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest border-b border-slate-150 pb-1">
                  Live Prescription PDF Preview
                </span>
                
                <div className="bg-white border border-slate-200 p-4 rounded-xl text-[9.5px] text-text-sub space-y-3 shadow-sm">
                  <div className="flex justify-between border-b pb-1.5 border-primary/40">
                    <div>
                      <span className="block font-black text-text-main text-[11px]">APOLLO CLINIC</span>
                      <span className="block text-[8px] text-text-muted">KMC Reg: 89201-B</span>
                    </div>
                    <span className="text-right block font-black text-text-main text-[10px]">{activeOutreachRx.doctor_name || "Dr. Sarah Connor"}</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded text-[8px] space-y-0.5">
                    <div>Patient: <b>{activeOutreachRx.name}</b> • Age: <b>{activeOutreachRx.age}</b></div>
                    <div>Condition: <b>{activeOutreachRx.condition}</b></div>
                  </div>
                  <div className="space-y-1">
                    <span className="font-black text-text-main block">R<sub>x</sub> Medicines:</span>
                    <table className="w-full text-left text-[8px]">
                      <thead>
                        <tr className="border-b text-text-muted">
                          <th>Medicine</th>
                          <th>Dose</th>
                          <th className="text-right">Qty</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeOutreachRx.medicines && activeOutreachRx.medicines.map((m: any, idx: number) => (
                          <tr key={idx} className="border-b border-slate-100">
                            <td className="py-1">{m.name}</td>
                            <td>{m.dose} ({m.timing || ""})</td>
                            <td className="text-right">{m.qty}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="border-t pt-2 flex justify-between items-center text-[7.5px] text-text-muted">
                    <span>Follow-up: 7 Days</span>
                    <span>Signatory: {activeOutreachRx.doctor_name || "Dr. Sarah Connor"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Create Bill Modal */}
      <CreateBillModal
        isOpen={createBillOpen}
        onClose={() => setCreateBillOpen(false)}
        defaultPatientId={billingPatientId}
        onSuccess={(bill) => {
          triggerBanner(`Invoice ${bill.invoiceNo} successfully generated for ${bill.patientName}.`);
        }}
      />
    </div>
  );
}
