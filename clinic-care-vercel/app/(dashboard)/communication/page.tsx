"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { db, DBWhatsAppLog, DBPatient, DBBill, DBPrescription } from "@/lib/db";
import {
  MessageSquare,
  Search,
  Send,
  Check,
  Clock,
  User,
  RefreshCw,
  Eye,
  Printer,
  Download,
  Building,
  AlertCircle,
  Calendar,
  CheckCircle,
  X,
  FileText
} from "lucide-react";

// Default templates
const DEFAULT_TEMPLATES = {
  appointment: "Hi [Patient], your appointment is confirmed at [Time] with [Doctor] at [Clinic].",
  followup: "Hi [Patient], this is a reminder for your follow-up checkup with [Doctor] on [Date].",
  payment: "Hi [Patient], pending payment of [Dues] is due for [Invoice]. Clear via UPI: [Link].",
  prescription: "Hi [Patient], your digital Rx prescription from [Doctor] is ready: [Link].",
  report: "Hi [Patient], your medical test report ([Report]) is ready. View here: [Link]."
};

export default function CommunicationPage() {
  const { user } = useAuth();
  
  // App States
  const [activeTab, setActiveTab] = useState<"composer" | "templates" | "logs">("composer");
  const [patients, setPatients] = useState<DBPatient[]>([]);
  const [prescriptions, setPrescriptions] = useState<DBPrescription[]>([]);
  const [bills, setBills] = useState<DBBill[]>([]);
  const [logs, setLogs] = useState<DBWhatsAppLog[]>([]);
  const [templates, setTemplates] = useState<typeof DEFAULT_TEMPLATES>(DEFAULT_TEMPLATES);
  
  // Notifications
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  
  // Composer Form States
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [messageType, setMessageType] = useState<"appointment" | "followup" | "payment" | "prescription" | "report">("prescription");
  const [messageText, setMessageText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState<"pending" | "sent" | "delivered">("pending");
  
  // Logs Search & Filters
  const [logsSearch, setLogsSearch] = useState("");
  const [logsTypeFilter, setLogsTypeFilter] = useState("All");

  const triggerBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 4000);
  };

  // Load Data
  useEffect(() => {
    const loadAllData = async () => {
      const clinicId = user?.clinic_id || "default";
      
      // Load Patients
      const ptList = await db.patients.list(clinicId);
      setPatients(ptList);
      if (ptList.length > 0) {
        setSelectedPatientId(ptList[0].patient_id);
        setRecipientPhone(ptList[0].phone);
      }
      
      // Load Prescriptions & Invoices
      const rxList = await db.prescriptions.list(clinicId);
      setPrescriptions(rxList);
      
      const billList = await db.bills.list(clinicId);
      setBills(billList);

      // Load WhatsApp Logs
      const wLogs = await db.whatsappLogs.list(clinicId);
      setLogs(wLogs);

      // Load Templates
      const savedTemplates = localStorage.getItem("aegis_msg_templates");
      if (savedTemplates) {
        try {
          setTemplates(JSON.parse(savedTemplates));
        } catch (e) {
          setTemplates(DEFAULT_TEMPLATES);
        }
      } else {
        localStorage.setItem("aegis_msg_templates", JSON.stringify(DEFAULT_TEMPLATES));
      }
    };
    loadAllData();
  }, [user]);

  // Synchronize Phone when Patient changes
  useEffect(() => {
    const pt = patients.find(p => p.patient_id === selectedPatientId);
    if (pt) {
      setRecipientPhone(pt.phone);
    }
  }, [selectedPatientId, patients]);

  // Selected Patient Details Object
  const activePatient = useMemo(() => {
    return patients.find(p => p.patient_id === selectedPatientId) || patients[0];
  }, [selectedPatientId, patients]);

  // Selected Patient Last Prescription
  const activePrescription = useMemo(() => {
    if (!selectedPatientId) return null;
    return prescriptions.find(p => p.patient_id === selectedPatientId || p.patient_name === activePatient?.name) || null;
  }, [selectedPatientId, prescriptions, activePatient]);

  // Selected Patient Last Bill
  const activeBill = useMemo(() => {
    if (!selectedPatientId) return null;
    return bills.find(b => b.patient_id === selectedPatientId || b.patient_name === activePatient?.name) || null;
  }, [selectedPatientId, bills, activePatient]);

  // Build message dynamically based on selected template and active record details
  const getCompiledMessage = (type: string) => {
    const template = templates[type as keyof typeof DEFAULT_TEMPLATES] || DEFAULT_TEMPLATES[type as keyof typeof DEFAULT_TEMPLATES];
    if (!activePatient) return template;

    let text = template
      .replace(/\[Patient\]/g, activePatient.name)
      .replace(/\[Clinic\]/g, "APOLLO CLINIC")
      .replace(/\[Doctor\]/g, activePrescription?.doctor_name || "Dr. Sarah Connor")
      .replace(/\[Link\]/g, `https://aegis-health.in/${type === "prescription" ? "rx" : type === "payment" ? "pay" : "report"}/${activePatient.patient_id}`);

    if (type === "appointment") {
      text = text.replace(/\[Time\]/g, "11:00 AM Today");
    } else if (type === "followup") {
      const followUpDateStr = activePrescription?.follow_up_date || "Jun 02, 2026";
      text = text.replace(/\[Date\]/g, followUpDateStr);
    } else if (type === "payment") {
      const duesStr = activeBill ? `₹${activeBill.balance_due}` : "₹450";
      const invoiceNo = activeBill ? activeBill.invoice_no : "INV-2026-902";
      text = text
        .replace(/\[Dues\]/g, duesStr)
        .replace(/\[Invoice\]/g, invoiceNo);
    } else if (type === "report") {
      text = text.replace(/\[Report\]/g, "HbA1c Blood Glucose Report");
    }

    return text;
  };

  // Synchronize compiled message whenever patient, type, or templates change
  useEffect(() => {
    if (activePatient) {
      setMessageText(getCompiledMessage(messageType));
      setDeliveryStatus("pending");
    }
  }, [selectedPatientId, messageType, templates, patients, prescriptions, bills]);

  // Handle WhatsApp Dispatch
  const handleOutreachDispatch = async () => {
    if (!recipientPhone.trim()) {
      triggerBanner("Please enter a recipient phone number.");
      return;
    }

    setIsSending(true);
    setDeliveryStatus("sent");
    triggerBanner("WhatsApp message payload pushed to Aegis Outgoing Queue.");

    const clinicId = user?.clinic_id || "default";
    const logPayload: DBWhatsAppLog = {
      recipient_phone: recipientPhone,
      message_type: messageType.charAt(0).toUpperCase() + messageType.slice(1),
      status: "sent",
      sent_by: user?.name || "OPD Front Desk",
      payload: {
        patient_name: activePatient?.name || "Unknown Patient",
        message_text: messageText,
        document_id: messageType === "prescription" 
          ? (activePrescription?.id || "Rx-Mock") 
          : messageType === "payment" 
          ? (activeBill?.invoice_no || "INV-Mock") 
          : "Doc-Mock"
      }
    };

    try {
      const newLog = await db.whatsappLogs.create(clinicId, logPayload);
      
      // Add to local state
      setLogs(prev => [newLog, ...prev]);

      // Simulate Delivery updates
      setTimeout(async () => {
        setDeliveryStatus("delivered");
        triggerBanner(`WhatsApp outreach delivered to ${activePatient?.name || recipientPhone} (Double Checked).`);
        
        // Update database log status
        if (newLog.id) {
          await db.whatsappLogs.updateStatus(clinicId, newLog.id, "delivered");
          setLogs(prev => prev.map(l => l.id === newLog.id ? { ...l, status: "delivered" } : l));
        }
        setIsSending(false);
      }, 2500);

    } catch (e) {
      console.error(e);
      triggerBanner("Error sending message.");
      setIsSending(false);
    }
  };

  // Resend history items
  const handleResendLog = async (log: DBWhatsAppLog) => {
    triggerBanner(`Resending ${log.message_type} reminder to ${log.recipient_phone}...`);
    
    const clinicId = user?.clinic_id || "default";
    const resendPayload: DBWhatsAppLog = {
      recipient_phone: log.recipient_phone,
      message_type: log.message_type,
      status: "sent",
      sent_by: user?.name || "OPD Front Desk",
      payload: { ...log.payload }
    };

    try {
      const newLog = await db.whatsappLogs.create(clinicId, resendPayload);
      setLogs(prev => [newLog, ...prev]);

      setTimeout(async () => {
        if (newLog.id) {
          await db.whatsappLogs.updateStatus(clinicId, newLog.id, "delivered");
          setLogs(prev => prev.map(l => l.id === newLog.id ? { ...l, status: "delivered" } : l));
        }
        triggerBanner(`Resent WhatsApp message successfully delivered.`);
      }, 2000);
    } catch (e) {
      console.error(e);
    }
  };

  // Save modified templates
  const handleSaveTemplates = () => {
    localStorage.setItem("aegis_msg_templates", JSON.stringify(templates));
    triggerBanner("Outreach templates saved successfully. Live dispatch strings updated.");
  };

  const handleTemplateChange = (key: keyof typeof DEFAULT_TEMPLATES, val: string) => {
    setTemplates(prev => ({ ...prev, [key]: val }));
  };

  // Filter logs list
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const q = logsSearch.toLowerCase().trim();
      const patientName = log.payload?.patient_name || "";
      const matchesSearch = 
        log.recipient_phone.includes(q) ||
        patientName.toLowerCase().includes(q) ||
        log.message_type.toLowerCase().includes(q) ||
        (log.sent_by && log.sent_by.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (logsTypeFilter === "All") return true;
      return log.message_type.toLowerCase() === logsTypeFilter.toLowerCase();
    });
  }, [logs, logsSearch, logsTypeFilter]);

  return (
    <div className="space-y-6 pb-16 relative">
      {/* Toast banner notification */}
      {bannerMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-slate-900 border border-slate-800 text-white text-[12.5px] font-bold rounded-full shadow-xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4.5 h-4.5 text-primary" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {/* TOP HUB HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/70 border border-slate-200/50 p-5 rounded-[20px] glass-card select-none">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-slate-100 text-text-sub flex items-center justify-center flex-shrink-0">
            <MessageSquare className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-[15.5px] font-extrabold text-text-main leading-tight">WhatsApp Communication Center</h2>
            <span className="text-[10px] text-text-muted font-bold block mt-0.5">Send prescription receipts, invoices, lab reports, and tokens instantly</span>
          </div>
        </div>

        {/* Action Tabs Navigation */}
        <div className="flex bg-slate-100 p-1 rounded-[12px] border border-slate-200 self-start md:self-center">
          <button
            onClick={() => setActiveTab("composer")}
            className={`px-4 py-1.5 text-[11px] font-extrabold rounded-[8px] transition-all focus:outline-none ${
              activeTab === "composer" ? "bg-white text-primary shadow-sm" : "text-text-muted hover:text-text-sub"
            }`}
          >
            Direct Outreach
          </button>
          <button
            onClick={() => setActiveTab("templates")}
            className={`px-4 py-1.5 text-[11px] font-extrabold rounded-[8px] transition-all focus:outline-none ${
              activeTab === "templates" ? "bg-white text-primary shadow-sm" : "text-text-muted hover:text-text-sub"
            }`}
          >
            Message Templates
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`px-4 py-1.5 text-[11px] font-extrabold rounded-[8px] transition-all focus:outline-none ${
              activeTab === "logs" ? "bg-white text-primary shadow-sm" : "text-text-muted hover:text-text-sub"
            }`}
          >
            Outreach History logs
          </button>
        </div>
      </div>

      {/* ==========================================
          TAB 1: DIRECT OUTREACH COMPOSER + LIVE PDF PREVIEW
         ========================================== */}
      {activeTab === "composer" && (
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Outgoing Message Composer Sheet */}
          <div className="xl:col-span-2 space-y-6">
            <div className="glass-card p-5 rounded-[24px] bg-white border border-slate-200/60 space-y-4 text-[11px] font-bold text-text-sub">
              <span className="block text-[12px] font-black text-text-main uppercase tracking-wider pb-1 border-b border-slate-100">Draft WhatsApp Dispatch</span>

              {/* Patient Dropdown */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Recipient Patient</label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-text-main focus:outline-none focus:bg-white"
                >
                  {patients.map(p => (
                    <option key={p.patient_id} value={p.patient_id}>{p.name} ({p.patient_id})</option>
                  ))}
                  {patients.length === 0 && <option value="">No patients registered</option>}
                </select>
              </div>

              {/* Phone override Input */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Mobile Phone</label>
                <input
                  type="text"
                  placeholder="+91 XXXXX XXXXX"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white transition-all shadow-inner"
                />
              </div>

              {/* Message Type Selector */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Outreach Message Category</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: "prescription", label: "Prescription Shared" },
                    { id: "payment", label: "Payment Reminder" },
                    { id: "report", label: "Report Ready" },
                    { id: "appointment", label: "Appt Confirmation" },
                    { id: "followup", label: "Follow-up Callback" }
                  ].map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMessageType(item.id as any)}
                      className={`py-2 rounded-lg border text-center text-[10px] font-extrabold focus:outline-none transition-all ${
                        messageType === item.id 
                          ? "bg-primary/10 border-primary/20 text-primary" 
                          : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Textarea Composer */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Message Text Draft</label>
                <textarea
                  rows={5}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-[14px] text-[11.5px] text-text-main focus:outline-none focus:border-primary/80 focus:bg-white transition-all shadow-inner leading-relaxed"
                />
              </div>

              {/* Status display */}
              <div className="bg-slate-50 p-3.5 border border-slate-150 rounded-xl flex items-center justify-between">
                <span>Transmission Stage:</span>
                <span className={`px-2.5 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider flex items-center gap-1 ${
                  deliveryStatus === "delivered" 
                    ? "bg-success/10 text-success border border-success/15" 
                    : deliveryStatus === "sent"
                    ? "bg-primary/10 text-primary border border-primary/15 animate-pulse"
                    : "bg-slate-100 text-text-muted border border-slate-200"
                }`}>
                  {deliveryStatus === "delivered" ? (
                    <>✓✓ Delivered & Read</>
                  ) : deliveryStatus === "sent" ? (
                    <>✓ Sent (In Transit)</>
                  ) : (
                    <>Unsent Draft</>
                  )}
                </span>
              </div>

              {/* Dispatch Action */}
              <button
                onClick={handleOutreachDispatch}
                disabled={isSending || patients.length === 0}
                className="w-full h-11 bg-success hover:bg-success/95 text-white text-[12px] font-extrabold rounded-[12px] hover:shadow-md hover:shadow-success/15 transition-all flex items-center justify-center gap-2 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4.5 h-4.5" />
                {deliveryStatus !== "pending" ? "Resend Outreach Message" : "WhatsApp Dispatch Document"}
              </button>
            </div>
          </div>

          {/* Premium PDF / Live Interactive Document Preview Panel */}
          <div className="xl:col-span-3 space-y-6">
            <div className="glass-card p-5 rounded-[24px] bg-white border border-slate-200/60 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest">
                  Live Premium Document Preview ({messageType.toUpperCase()})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => triggerBanner("Simulating print job dispatch...")}
                    className="p-1.5 hover:bg-slate-100 rounded text-text-sub focus:outline-none"
                    title="Print Document"
                  >
                    <Printer className="w-4 h-4 text-text-muted" />
                  </button>
                  <button
                    onClick={() => triggerBanner("Downloaded document PDF file.")}
                    className="p-1.5 hover:bg-slate-100 rounded text-text-sub focus:outline-none"
                    title="Download PDF"
                  >
                    <Download className="w-4 h-4 text-text-muted" />
                  </button>
                </div>
              </div>

              {/* Inner Printable Document Area */}
              <div className="bg-slate-50 border border-slate-200/50 p-6 sm:p-8 rounded-[18px] max-h-[500px] overflow-y-auto bg-white font-sans text-slate-800 shadow-inner">
                {activePatient ? (
                  <>
                    {/* PRESCRIPTION PREVIEW STYLE */}
                    {messageType === "prescription" && (
                      <div className="space-y-6 text-[11px] font-bold text-text-sub">
                        {/* Header Letterhead */}
                        <div className="flex justify-between items-start border-b-[2.5px] border-[#14B8A6] pb-4">
                          <div>
                            <h1 className="text-[17px] font-black text-text-main tracking-tight">APOLLO CLINIC</h1>
                            <span className="text-[9.5px] text-text-muted font-bold block">14, Outer Ring Road, Indiranagar, Bengaluru</span>
                            <span className="text-[8.5px] text-text-muted font-semibold block mt-0.5">Phone: +91 80 4920 1200 | GSTIN: 29AAAAA0000A1Z5</span>
                          </div>
                          <div className="text-right">
                            <h2 className="text-[13px] font-black text-text-main">Dr. Sarah Connor</h2>
                            <span className="text-[9.5px] text-primary font-bold block">MD, Chief Cardiologist</span>
                            <span className="text-[8px] text-text-muted font-semibold block mt-0.5">KMC Reg No: 89201-B</span>
                          </div>
                        </div>

                        {/* Demographics */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-3 border border-slate-100 rounded-[12px]">
                          <div>
                            <span className="text-text-muted block text-[8px] uppercase">Patient ID</span>
                            <span className="text-text-main block">{activePatient.patient_id}</span>
                          </div>
                          <div>
                            <span className="text-text-muted block text-[8px] uppercase">Patient Name</span>
                            <span className="text-text-main block">{activePatient.name}</span>
                          </div>
                          <div>
                            <span className="text-text-muted block text-[8px] uppercase">Age / Gender</span>
                            <span className="text-text-main block">{activePatient.age || "42 Yrs"} • {activePatient.gender || "Male"}</span>
                          </div>
                          <div>
                            <span className="text-text-muted block text-[8px] uppercase">OPD Date</span>
                            <span className="text-text-main block">May 27, 2026</span>
                          </div>
                        </div>

                        {/* Prescribed Meds Table */}
                        <div className="space-y-3">
                          <span className="text-[12px] font-black text-text-main border-b border-slate-150 pb-0.5 block">R<sub>x</sub> Prescriptions</span>
                          <table className="w-full text-left text-[10.5px]">
                            <thead>
                              <tr className="border-b border-slate-200 text-text-muted text-[8px] uppercase">
                                <th className="py-1">#</th>
                                <th className="py-1">Medicine Details</th>
                                <th className="py-1">Dosage</th>
                                <th className="py-1">Timing</th>
                                <th className="py-1">Duration</th>
                                <th className="py-1 text-right">Qty</th>
                              </tr>
                            </thead>
                            <tbody>
                              {activePrescription ? (
                                activePrescription.medicines.map((med, index) => (
                                  <tr key={index} className="border-b border-slate-100/50">
                                    <td className="py-2.5 font-black text-primary">{index + 1}</td>
                                    <td className="py-2.5 text-text-main">{med.name}</td>
                                    <td className="py-2.5"><span className="px-1.5 py-0.5 bg-slate-100 rounded text-text-main font-black tracking-widest">{med.dose}</span></td>
                                    <td className="py-2.5 text-text-muted">{med.timing}</td>
                                    <td className="py-2.5">{med.duration}</td>
                                    <td className="py-2.5 text-right text-text-main">{med.qty} tabs</td>
                                  </tr>
                                ))
                              ) : (
                                <>
                                  <tr className="border-b border-slate-100/50">
                                    <td className="py-2.5 font-black text-primary">1</td>
                                    <td className="py-2.5 text-text-main">Tab. Paracetamol 650mg (Dolo)</td>
                                    <td className="py-2.5"><span className="px-1.5 py-0.5 bg-slate-100 rounded text-text-main font-black tracking-widest">1-0-1</span></td>
                                    <td className="py-2.5 text-text-muted">After Meal</td>
                                    <td className="py-2.5">5 Days</td>
                                    <td className="py-2.5 text-right text-text-main">10 tabs</td>
                                  </tr>
                                  <tr className="border-b border-slate-100/50">
                                    <td className="py-2.5 font-black text-primary">2</td>
                                    <td className="py-2.5 text-text-main">Cap. Pantocid 40mg</td>
                                    <td className="py-2.5"><span className="px-1.5 py-0.5 bg-slate-100 rounded text-text-main font-black tracking-widest">1-0-0</span></td>
                                    <td className="py-2.5 text-text-muted">Before Meal</td>
                                    <td className="py-2.5">5 Days</td>
                                    <td className="py-2.5 text-right text-text-main">5 tabs</td>
                                  </tr>
                                </>
                              )}
                            </tbody>
                          </table>
                        </div>

                        {/* Advice Section */}
                        <div className="bg-slate-50 border border-slate-150 p-3 rounded-[12px] space-y-1">
                          <span className="text-[9px] text-text-muted uppercase">Advice & Instructions</span>
                          <p className="text-text-main font-semibold leading-relaxed">
                            {activePrescription?.advice || "Drink plenty of warm fluids. Complete rest for 3 days."}
                          </p>
                          <span className="block text-[8.5px] text-primary font-bold mt-1">
                            Follow-up: {activePrescription?.follow_up_days || 5} Days ({activePrescription?.follow_up_date || "Jun 02, 2026"}) • OPD Visit
                          </span>
                        </div>

                        {/* Footer Signature */}
                        <div className="flex justify-between items-end border-t border-slate-100 pt-4 mt-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-12 h-12 border border-slate-200/80 bg-slate-50 rounded flex items-center justify-center p-1 shadow-inner">
                              <svg className="w-full h-full text-slate-800" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
                                <rect x="5" y="5" width="25" height="25" /><rect x="10" y="10" width="15" height="15" fill="currentColor" />
                                <rect x="70" y="5" width="25" height="25" /><rect x="75" y="10" width="15" height="15" fill="currentColor" />
                                <rect x="5" y="70" width="25" height="25" /><rect x="10" y="75" width="15" height="15" fill="currentColor" />
                                <path d="M45,15 L55,15 L55,25 L45,25 Z M45,45 L55,45 M15,45 L25,45 M75,45 L85,45 M45,75 L55,75" />
                              </svg>
                            </div>
                            <div>
                              <span className="block text-[8px] text-text-muted uppercase">Scan to Verify</span>
                              <span className="block text-[10px] font-black text-text-main">Aegis EHR Secure</span>
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="h-7 mb-1 relative">
                              <svg viewBox="0 0 100 30" className="w-20 h-7 text-slate-700 mx-auto" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <path d="M10,18 C20,10 35,5 45,20 C50,28 65,15 80,10" />
                              </svg>
                            </div>
                            <span className="block text-[10px] font-black text-text-main leading-none">Dr. Sarah Connor</span>
                            <span className="block text-[8px] text-text-muted mt-0.5 uppercase tracking-widest font-black">Authorized Signatory</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* GST BILLING INVOICE PREVIEW STYLE */}
                    {messageType === "payment" && (
                      <div className="space-y-6 text-[11px] font-bold text-text-sub">
                        {/* Header Letterhead */}
                        <div className="flex justify-between items-start border-b-[2.5px] border-[#14B8A6] pb-4">
                          <div>
                            <h1 className="text-[17px] font-black text-text-main tracking-tight">APOLLO CLINIC</h1>
                            <span className="text-[9.5px] text-text-muted font-bold block">14, Outer Ring Road, Indiranagar, Bengaluru</span>
                            <span className="text-[8.5px] text-text-muted font-semibold block mt-0.5">GSTIN: 29AAAAA0000A1Z5</span>
                          </div>
                          <div className="text-right">
                            <h2 className="text-[12.5px] font-black text-text-main">Tax Invoice Receipt</h2>
                            <span className="text-[9.5px] text-text-muted block mt-1">Invoice: <b>{activeBill?.invoice_no || "INV-2026-902"}</b></span>
                            <span className="text-[8.5px] text-text-muted block mt-0.5">Date: May 27, 2026</span>
                          </div>
                        </div>

                        {/* Demographics */}
                        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 border border-slate-100 rounded-[12px]">
                          <div>
                            <span className="text-text-muted block text-[8.5px] uppercase">Billed Patient</span>
                            <span className="text-text-main block">{activePatient.name}</span>
                            <span className="text-text-muted block text-[9px] mt-0.5">ID: {activePatient.patient_id}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-text-muted block text-[8.5px] uppercase">Consulting Physician</span>
                            <span className="text-text-main block">{activePrescription?.doctor_name || "Dr. Sarah Connor"}</span>
                            <span className="text-text-muted block text-[9px] mt-0.5">Cardiology OPD</span>
                          </div>
                        </div>

                        {/* Itemized Table */}
                        <div className="space-y-3">
                          <span className="text-[12px] font-black text-text-main border-b border-slate-150 pb-0.5 block">Itemized Services</span>
                          <table className="w-full text-left text-[10.5px]">
                            <thead>
                              <tr className="border-b border-slate-200 text-text-muted text-[8px] uppercase">
                                <th className="py-1">Service Description</th>
                                <th className="py-1 text-right">Standard Fee</th>
                              </tr>
                            </thead>
                            <tbody>
                              {activeBill ? (
                                <>
                                  {activeBill.consultation_fee > 0 && (
                                    <tr className="border-b border-slate-100/50">
                                      <td className="py-2.5">OPD Medical Consultation Fee</td>
                                      <td className="py-2.5 text-right text-text-main">₹{activeBill.consultation_fee}</td>
                                    </tr>
                                  )}
                                  {activeBill.medicine_charge > 0 && (
                                    <tr className="border-b border-slate-100/50">
                                      <td className="py-2.5">Prescribed Pharmacy Medications</td>
                                      <td className="py-2.5 text-right text-text-main">₹{activeBill.medicine_charge}</td>
                                    </tr>
                                  )}
                                  {activeBill.lab_charge > 0 && (
                                    <tr className="border-b border-slate-100/50">
                                      <td className="py-2.5">Diagnostic Lab & ECG Tests</td>
                                      <td className="py-2.5 text-right text-text-main">₹{activeBill.lab_charge}</td>
                                    </tr>
                                  )}
                                  {activeBill.procedure_charge > 0 && (
                                    <tr className="border-b border-slate-100/50">
                                      <td className="py-2.5">Nebulisation / Clinical Procedures</td>
                                      <td className="py-2.5 text-right text-text-main">₹{activeBill.procedure_charge}</td>
                                    </tr>
                                  )}
                                </>
                              ) : (
                                <>
                                  <tr className="border-b border-slate-100/50">
                                    <td className="py-2.5">OPD Medical Consultation Fee</td>
                                    <td className="py-2.5 text-right text-text-main">₹300</td>
                                  </tr>
                                  <tr className="border-b border-slate-100/50">
                                    <td className="py-2.5">Prescribed Pharmacy Medications</td>
                                    <td className="py-2.5 text-right text-text-main">₹150</td>
                                  </tr>
                                </>
                              )}
                            </tbody>
                          </table>
                        </div>

                        {/* Breakdown Totals */}
                        <div className="flex justify-between items-start gap-6 border-t border-slate-150 pt-3">
                          <div className="text-[9px] text-text-muted space-y-1 flex-1 leading-normal">
                            <span>GST Summary (Rule 29 - Bengaluru Hub):</span>
                            {(activeBill?.gst_enabled ?? true) ? (
                              <span className="block">Intra-State CGST (9%) + SGST (9%) applied on subtotal.</span>
                            ) : (
                              <span className="block">Exempted from CGST/SGST Taxes under Section 11 of GST Act.</span>
                            )}
                          </div>
                          <div className="w-[180px] space-y-1.5 text-right text-[10.5px]">
                            <div className="flex justify-between">
                              <span className="text-text-muted">Subtotal:</span>
                              <span className="text-text-main">₹{activeBill?.subtotal || 450}</span>
                            </div>
                            {(activeBill?.discount ?? 0) > 0 && (
                              <div className="flex justify-between text-success">
                                <span>Discount:</span>
                                <span>-₹{activeBill?.discount}</span>
                              </div>
                            )}
                            {(activeBill?.gst_enabled ?? true) && (
                              <>
                                <div className="flex justify-between text-[9px] text-text-muted">
                                  <span>CGST (9%):</span>
                                  <span>₹{activeBill?.cgst || 40.5}</span>
                                </div>
                                <div className="flex justify-between text-[9px] text-text-muted">
                                  <span>SGST (9%):</span>
                                  <span>₹{activeBill?.sgst || 40.5}</span>
                                </div>
                              </>
                            )}
                            <div className="flex justify-between border-t border-slate-200 pt-1.5 text-[11px] font-black">
                              <span className="text-text-main">Grand Total:</span>
                              <span className="text-primary">₹{activeBill?.grand_total || 531}</span>
                            </div>
                            {activeBill && activeBill.balance_due > 0 && (
                              <div className="flex justify-between text-danger font-black text-[10px]">
                                <span>Balance Dues:</span>
                                <span>₹{activeBill.balance_due}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Footer UPI Pay */}
                        <div className="flex justify-between items-end border-t border-slate-100 pt-4 mt-2">
                          <div className="flex items-center gap-3">
                            {activeBill?.status === "Paid" ? (
                              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-success/15 border border-success/30 rounded-lg text-success text-[10px] font-black uppercase">
                                <Check className="w-4 h-4 stroke-[2.5]" />
                                <span>Invoice Cleared</span>
                              </div>
                            ) : (
                              <>
                                <div className="w-14 h-14 border border-slate-200/80 bg-slate-50 rounded flex items-center justify-center p-1 shadow-inner">
                                  <svg className="w-full h-full text-slate-800" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
                                    <rect x="5" y="5" width="25" height="25" /><rect x="10" y="10" width="15" height="15" fill="currentColor" />
                                    <rect x="70" y="5" width="25" height="25" /><rect x="75" y="10" width="15" height="15" fill="currentColor" />
                                    <rect x="5" y="70" width="25" height="25" /><rect x="10" y="75" width="15" height="15" fill="currentColor" />
                                    <path d="M45,15 L55,15 L55,25 L45,25 Z M45,45 M15,45 M75,45 M45,75 M75,75" />
                                  </svg>
                                </div>
                                <div>
                                  <span className="block text-[8px] text-text-muted uppercase">UPI GPay Co-pay QR</span>
                                  <span className="block text-[10px] font-black text-text-main">₹{activeBill?.balance_due || 531} Outstanding</span>
                                </div>
                              </>
                            )}
                          </div>
                          <div className="text-center">
                            <span className="block text-[10px] font-black text-text-main leading-none">Anjali Sharma</span>
                            <span className="block text-[8px] text-text-muted mt-0.5 uppercase tracking-widest font-black">OPD Billing Desk</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PATHOLOGY DIAGNOSTIC REPORT PREVIEW STYLE */}
                    {messageType === "report" && (
                      <div className="space-y-5 text-[11px] font-bold text-text-sub">
                        <div className="flex justify-between items-center pb-2.5 border-b border-slate-150">
                          <div>
                            <h4 className="text-[13px] font-extrabold text-text-main">Pathology Labs Diagnostics</h4>
                            <span className="text-[8.5px] text-text-muted uppercase block mt-0.5">Apollo Diagnostics Registry</span>
                          </div>
                          <span className="px-2.5 py-0.5 bg-danger/10 text-danger text-[9.5px] rounded border border-danger/15 font-black uppercase">
                            Critical Alert
                          </span>
                        </div>

                        <div className="space-y-2 bg-slate-50 border border-slate-100 p-3.5 rounded-xl">
                          <div className="flex justify-between border-b border-slate-200/50 pb-1.5">
                            <span className="text-text-muted">Test Parameter:</span>
                            <span className="text-text-main">HbA1c Glycated Hemoglobin</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-200/50 pb-1.5">
                            <span className="text-text-muted">Observed Value:</span>
                            <span className="text-danger font-black">7.2 % (High)</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-200/50 pb-1.5">
                            <span className="text-text-muted">Biological Reference:</span>
                            <span className="text-text-sub">4.0 - 5.6 %</span>
                          </div>
                          <div className="flex justify-between pt-1">
                            <span className="text-text-muted">Clinical Interpretation:</span>
                            <span className="text-text-main font-black">Diabetic Zone - Review Suggested</span>
                          </div>
                        </div>

                        <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-[10.5px] text-amber-800 leading-normal flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                          <span><b>Physician Warning:</b> Patient glycemic levels exceed baseline. Digital follow-up reminders check dispatched. Suggest scheduling immediate dosage review.</span>
                        </div>
                      </div>
                    )}

                    {/* APPOINTMENT CARD PREVIEW STYLE */}
                    {(messageType === "appointment" || messageType === "followup") && (
                      <div className="space-y-5 text-[11px] font-bold text-text-sub">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-150">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-primary" />
                            <div>
                              <span className="block text-[12px] font-black text-text-main uppercase">OPD Visit Ticket</span>
                              <span className="block text-[8px] text-text-muted tracking-widest mt-0.5">Token: #01</span>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 bg-primary/10 text-primary text-[9px] rounded font-black border border-primary/20">
                            Scheduled
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-100 p-3.5 rounded-xl">
                          <div>
                            <span className="block text-text-muted text-[8px] uppercase">Consulting Patient</span>
                            <span className="block text-text-main font-extrabold mt-0.5">{activePatient.name}</span>
                          </div>
                          <div>
                            <span className="block text-text-muted text-[8px] uppercase">Visiting Doctor</span>
                            <span className="block text-text-main font-extrabold mt-0.5">{activePrescription?.doctor_name || "Dr. Sarah Connor"}</span>
                          </div>
                          <div className="border-t border-slate-200/50 pt-2">
                            <span className="block text-text-muted text-[8px] uppercase">Date & Timing</span>
                            <span className="block text-text-main font-extrabold mt-0.5">
                              {messageType === "appointment" ? "Today • 11:00 AM" : activePrescription?.follow_up_date || "Jun 02, 2026"}
                            </span>
                          </div>
                          <div className="border-t border-slate-200/50 pt-2">
                            <span className="block text-text-muted text-[8px] uppercase">OPD Channel</span>
                            <span className="block text-text-main font-extrabold mt-0.5">OPD Doctor Revisit</span>
                          </div>
                        </div>

                        <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-text-muted leading-relaxed text-[10px]">
                          Please arrive 10 minutes prior to your time slot. Present this digital ticket at the front reception desk for instant check-in.
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-center text-text-muted py-12">No patient data loaded.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          TAB 2: OUTREACH MESSAGE TEMPLATES EDIT SHEET
         ========================================== */}
      {activeTab === "templates" && (
        <div className="glass-card p-6 rounded-[24px] bg-white border border-slate-200/60 space-y-6 text-[11px] font-bold text-text-sub">
          <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
            <div>
              <span className="block text-[13px] font-black text-text-main uppercase tracking-wider">Configure WhatsApp Message Presets</span>
              <span className="block text-[9.5px] text-text-muted mt-0.5 font-bold">Customize placeholders: [Patient], [Doctor], [Clinic], [Time], [Date], [Dues], [Invoice], [Link], [Report]</span>
            </div>
            <button
              onClick={handleSaveTemplates}
              className="px-4.5 h-9 bg-primary hover:bg-primary/95 text-white text-[11.5px] font-black rounded-[12px] transition-all flex items-center justify-center gap-1.5 focus:outline-none hover:shadow-md"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              Save Templates
            </button>
          </div>

          <div className="space-y-4">
            {/* 1. Appointment */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-text-muted uppercase">1. Appointment Confirmation</label>
              <textarea
                rows={2}
                value={templates.appointment}
                onChange={(e) => handleTemplateChange("appointment", e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white leading-relaxed font-semibold"
              />
            </div>

            {/* 2. Follow-up */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-text-muted uppercase">2. Follow-up Check-up Reminder</label>
              <textarea
                rows={2}
                value={templates.followup}
                onChange={(e) => handleTemplateChange("followup", e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white leading-relaxed font-semibold"
              />
            </div>

            {/* 3. Payment */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-text-muted uppercase">3. Payment Due Reminder</label>
              <textarea
                rows={2}
                value={templates.payment}
                onChange={(e) => handleTemplateChange("payment", e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white leading-relaxed font-semibold"
              />
            </div>

            {/* 4. Prescription */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-text-muted uppercase">4. Prescription Shared Alert</label>
              <textarea
                rows={2}
                value={templates.prescription}
                onChange={(e) => handleTemplateChange("prescription", e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white leading-relaxed font-semibold"
              />
            </div>

            {/* 5. Report */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-text-muted uppercase">5. Test Report Ready Alert</label>
              <textarea
                rows={2}
                value={templates.report}
                onChange={(e) => handleTemplateChange("report", e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white leading-relaxed font-semibold"
              />
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          TAB 3: COMMUNICATION logs & delivery tracker
         ========================================== */}
      {activeTab === "logs" && (
        <div className="space-y-6">
          {/* Logs Toolbar filter */}
          <div className="glass-card p-4 rounded-[18px] flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-200/50 shadow-sm select-none">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                placeholder="Search history by patient, phone, sender staff..."
                value={logsSearch}
                onChange={(e) => setLogsSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-4 bg-white border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 transition-all shadow-inner"
              />
            </div>

            {/* Category Filter dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-text-muted uppercase">Filter Type:</span>
              <select
                value={logsTypeFilter}
                onChange={(e) => setLogsTypeFilter(e.target.value)}
                className="h-10 px-3 bg-white border border-slate-200 rounded-[12px] text-[11px] font-bold text-text-main focus:outline-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Prescription">Prescription</option>
                <option value="Payment">Billing Invoice</option>
                <option value="Report">Test Reports</option>
                <option value="Appointment">Appointments</option>
                <option value="Followup">Follow-ups</option>
              </select>
            </div>
          </div>

          {/* Logs History Table */}
          <div className="glass-card rounded-[20px] overflow-hidden border border-slate-200/50 shadow-sm">
            <div className="overflow-x-auto animate-in fade-in duration-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[9.5px] font-black uppercase tracking-widest text-text-muted">
                    <th className="px-6 py-4">Timestamp</th>
                    <th className="px-6 py-4">Recipient Patient</th>
                    <th className="px-6 py-4">Message Category</th>
                    <th className="px-6 py-4">Message Text Dispatch</th>
                    <th className="px-6 py-4">Staff Sender</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Outreach Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150/40 text-[11.5px] font-bold text-text-sub">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-text-muted text-[11px]">
                        No communication dispatches recorded matching query.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-6 py-4">
                          <span className="text-[10px] text-text-muted font-bold block">
                            {new Date(log.created_at || "").toLocaleDateString("en-IN", { day: "numeric", month: "short" })} • {new Date(log.created_at || "").toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <span className="block text-text-main leading-tight">{log.payload?.patient_name || "Aarav Sharma"}</span>
                            <span className="block text-[9.5px] text-text-muted font-bold mt-0.5">{log.recipient_phone}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-primary font-black uppercase text-[10px] tracking-wide">{log.message_type}</span>
                        </td>
                        <td className="px-6 py-4 max-w-[220px]">
                          <span className="block truncate text-text-main font-semibold leading-relaxed" title={log.payload?.message_text || ""}>
                            {log.payload?.message_text || "Automated checkin token alert"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-text-muted font-semibold">{log.sent_by || "System Dispatch"}</td>
                        
                        {/* Delivery Ticks status */}
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider flex items-center gap-0.5 w-fit ${
                            log.status === "delivered"
                              ? "bg-success/10 text-success border border-success/15"
                              : "bg-primary/10 text-primary border border-primary/15 animate-pulse"
                          }`}>
                            {log.status === "delivered" ? (
                              <>
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                                <span>Read</span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3 stroke-[2.5]" />
                                <span>Sent</span>
                              </>
                            )}
                          </span>
                        </td>
                        
                        {/* Resend actions */}
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleResendLog(log)}
                            className="px-2.5 py-1.5 bg-primary/10 hover:bg-primary text-primary hover:text-white rounded-[8px] text-[10.5px] font-black transition-all flex items-center gap-1 focus:outline-none ml-auto shadow-sm"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Resend
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
