"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import {
  Settings,
  Check,
  Building,
  User,
  ShieldAlert,
  Clock,
  MessageSquare,
  TrendingUp,
  X,
  Upload,
  Sparkles,
  CheckCircle,
  Eye,
  Activity,
  CreditCard,
  Trash2,
  Users2,
  Lock,
  Plus,
  Search,
  Smartphone,
  AlertTriangle,
  Fingerprint
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/db";

// Initial Doctor list
const initialDoctors = [
  {
    id: "doc-1",
    name: "Dr. Sarah Connor",
    specialty: "Cardiology",
    regNo: "89201-B",
    fee: 450,
    timings: "10:00 AM - 02:00 PM",
    active: true,
    experience: "14 Yrs",
    languages: "English, Kannada"
  },
  {
    id: "doc-2",
    name: "Dr. Shaun Murphy",
    specialty: "Pediatrics",
    regNo: "77391-A",
    fee: 350,
    timings: "11:00 AM - 03:00 PM",
    active: true,
    experience: "8 Yrs",
    languages: "English, Hindi"
  },
  {
    id: "doc-3",
    name: "Dr. Gregory House",
    specialty: "Internal Med",
    regNo: "66204-C",
    fee: 600,
    timings: "02:00 PM - 06:00 PM",
    active: true,
    experience: "22 Yrs",
    languages: "English, Tamil"
  },
  {
    id: "doc-4",
    name: "Dr. Meredith Grey",
    specialty: "Gynecology",
    regNo: "55392-D",
    fee: 400,
    timings: "09:00 AM - 01:00 PM",
    active: false,
    experience: "10 Yrs",
    languages: "English, Hindi, Kannada"
  }
];

// Initial Staff list
const initialStaff = [
  { name: "Nurse Priya", role: "Assistant", active: true },
  { name: "Admin Rajesh", role: "Admin", active: true },
  { name: "Receptionist Anjali", role: "Receptionist", active: true }
];

export default function SettingsPage() {
  const { user } = useAuth();
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  
  // Settings tab configurations
  const settingsTabs = [
    { id: "general", name: "General Settings", icon: Building, keywords: ["logo", "branding", "color", "address", "phone", "email", "header", "letterhead", "doctor", "roster", "timings", "fee", "kmc", "languages", "availability", "multi-doctor", "timeout", "sessions", "devices", "login history", "audit log", "active sessions", "security"] },
    { id: "billing", name: "Billing & GST", icon: CreditCard, keywords: ["gst", "billing", "invoice", "prefix", "cgst", "sgst", "tax", "rate"] },
    { id: "queue", name: "Queue & OPD Rules", icon: Clock, keywords: ["starting token", "rules", "slots", "revisit", "timings", "duration", "token prefix"] },
    { id: "whatsapp", name: "WhatsApp Alerts", icon: MessageSquare, keywords: ["whatsapp", "templates", "reminders", "dues", "confirms", "preferences", "auto-send"] },
    { id: "staff", name: "Staff Directory", icon: Users2, keywords: ["staff", "permissions", "privileges", "access", "assistant", "receptionist", "deactivate"] }
  ];

  const [settingsSearch, setSettingsSearch] = useState("");
  const [activeTab, setActiveTab] = useState("general");

  // Dynamic filter for sidebar tab configurations
  const filteredTabs = useMemo(() => {
    const q = settingsSearch.toLowerCase().trim();
    if (!q) return settingsTabs;
    return settingsTabs.filter(tab => 
      tab.name.toLowerCase().includes(q) ||
      tab.keywords.some(k => k.includes(q))
    );
  }, [settingsSearch]);

  // Adjust active tab if current tab is filtered out
  useEffect(() => {
    if (filteredTabs.length > 0 && !filteredTabs.some(t => t.id === activeTab)) {
      setActiveTab(filteredTabs[0].id);
    }
  }, [filteredTabs, activeTab]);

  // Clinic Branding States
  const [clinicName, setClinicName] = useState("APOLLO CLINIC");
  const [clinicTagline, setClinicTagline] = useState("EHR SECURE SYSTEM & OPD OPERATIONS");
  const [clinicAddress, setClinicAddress] = useState("14, Outer Ring Road, Indiranagar, Bengaluru");
  const [clinicGST, setClinicGST] = useState("29AAAAA0000A1Z5");
  const [clinicPhone, setClinicPhone] = useState("+91 80 4920 1200");
  const [clinicEmail, setClinicEmail] = useState("support@apolloclinic.in");
  const [primaryColor, setPrimaryColor] = useState("Teal"); // Teal, Blue, Emerald, Violet
  const [logoPreview, setLogoPreview] = useState<string | null>("/logo-mock.png");
  const [invoiceFooterMsg, setInvoiceFooterMsg] = useState("Thank you for choosing Aegis Care. Get well soon!");
  const [showLetterhead, setShowLetterhead] = useState(true);

  // Doctors State
  const [doctors, setDoctors] = useState(initialDoctors);
  const [selectedDoctorId, setSelectedDoctorId] = useState("doc-1");

  // Staff Permissions State
  const [permBilling, setPermBilling] = useState(true);
  const [permRegistry, setPermRegistry] = useState(true);
  const [permConsult, setPermConsult] = useState(false);

  // Operational Rules States
  const [tokenStart, setTokenStart] = useState("01");
  const [tokenPrefix, setTokenPrefix] = useState("#");
  const [autoResetToken, setAutoResetToken] = useState(true);
  const [slotDuration, setSlotDuration] = useState("15 Mins");
  const [revisitInterval, setRevisitInterval] = useState("7 Days");
  
  // Invoice / Prescription formatting states
  const [invoicePrefix, setInvoicePrefix] = useState("INV-");
  const [invoiceStartNo, setInvoiceStartNo] = useState("1001");
  const [gstRate, setGstRate] = useState("18%");
  const [prescriptionHeaderStyle, setPrescriptionHeaderStyle] = useState("Split-topbar"); // Centered, Split-topbar, Letterhead only
  const [prescriptionFooterSigner, setPrescriptionFooterSigner] = useState("Dr. Sarah Connor");

  // WhatsApp reminder templates & auto-send preferences
  const [msgConfirm, setMsgConfirm] = useState("Hi [Patient], your appointment is confirmed at [Time] with [Doctor] at [Clinic].");
  const [msgTokenReady, setMsgTokenReady] = useState("Hi [Patient], your live token is [Token] for [Doctor]. Estimated wait is [Wait].");
  const [msgPaymentDue, setMsgPaymentDue] = useState("Hi [Patient], pending payment of [Dues] is due for [Invoice]. Clear via UPI link.");
  const [autoSendConfirm, setAutoSendConfirm] = useState(true);
  const [autoSendToken, setAutoSendToken] = useState(true);
  const [autoSendDues, setAutoSendDues] = useState(false);

  // Security session states
  const [sessionTimeout, setSessionTimeout] = useState("30 Mins");
  const [loginHistory, setLoginHistory] = useState([
    { timestamp: "2026-05-28 10:30 AM", user: "Dr. Sarah Connor", device: "Chrome / Windows 11", ip: "192.168.1.45 (Local)", status: "Success" },
    { timestamp: "2026-05-28 09:15 AM", user: "Receptionist Anjali", device: "Safari / iPadOS 19", ip: "192.168.1.102 (Local)", status: "Success" },
    { timestamp: "2026-05-27 06:12 PM", user: "Dr. Sarah Connor", device: "Chrome / Windows 11", ip: "192.168.1.45 (Local)", status: "Success" },
    { timestamp: "2026-05-27 11:20 AM", user: "Unknown Triage", device: "Firefox / Linux", ip: "203.0.113.88 (Flagged)", status: "Blocked Attempt" }
  ]);
  const [activeSessions, setActiveSessions] = useState([
    { id: "sess-1", device: "Chrome / Windows 11 (This Device)", location: "OPD Room 1", activeSince: "Today, 10:30 AM" },
    { id: "sess-2", device: "Safari / iPadOS 19", location: "Triage Front Desk", activeSince: "Today, 09:15 AM" }
  ]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Role checking for access control
  const isReceptionist = user?.role === "receptionist";
  const isDoctor = user?.role === "doctor";

  // Fetch configurations on mount/auth load
  useEffect(() => {
    const loadClinicSettings = async () => {
      const clinicId = user?.clinic_id || "";
      const settings = await db.clinics.get(clinicId);
      if (settings) {
        setClinicName(settings.name || "");
        setClinicTagline(settings.tagline || "");
        setClinicAddress(settings.address || "");
        setClinicGST(settings.gstin || "");
        setClinicPhone(settings.phone || "");
        setClinicEmail(settings.email || "");
        setPrimaryColor(settings.primary_color || "Teal");
        setLogoPreview(settings.logo_url || null);
        setInvoiceFooterMsg(settings.invoice_footer_msg || localStorage.getItem("aegis_invoice_footer") || "Thank you for choosing Aegis Care. Get well soon!");
        setShowLetterhead(settings.show_letterhead !== undefined ? settings.show_letterhead : (localStorage.getItem("aegis_show_letterhead") !== "false"));
        setTokenStart(settings.token_start || "01");
        setTokenPrefix(settings.token_prefix || "#");
        setAutoResetToken(settings.auto_reset_token !== undefined ? settings.auto_reset_token : true);
        setSlotDuration(settings.slot_duration || "15 Mins");
        setRevisitInterval(settings.revisit_interval || "7 Days");
        setInvoicePrefix(settings.invoice_prefix || "INV-");
        setInvoiceStartNo(settings.invoice_start_no || "1001");
        setGstRate(settings.gst_rate || "18%");
        setPrescriptionHeaderStyle(settings.prescription_header_style || "Split-topbar");
        setPrescriptionFooterSigner(settings.prescription_footer_signer || "Dr. Sarah Connor");
        setAutoSendConfirm(settings.auto_send_confirm !== undefined ? settings.auto_send_confirm : true);
        setAutoSendToken(settings.auto_send_token !== undefined ? settings.auto_send_token : true);
        setAutoSendDues(settings.auto_send_dues !== undefined ? settings.auto_send_dues : false);
        setSessionTimeout(settings.session_timeout || "30 Mins");
      }

      // Load doctors list
      const localDocs = localStorage.getItem("aegis_doctors_roster");
      if (localDocs) {
        try {
          setDoctors(JSON.parse(localDocs));
        } catch (e) {
          console.error(e);
        }
      }

      // Load role permissions
      const localPerms = localStorage.getItem("aegis_role_permissions");
      if (localPerms) {
        try {
          const parsed = JSON.parse(localPerms);
          setPermBilling(parsed.permBilling !== undefined ? parsed.permBilling : true);
          setPermRegistry(parsed.permRegistry !== undefined ? parsed.permRegistry : true);
          setPermConsult(parsed.permConsult !== undefined ? parsed.permConsult : false);
        } catch (e) {
          console.error(e);
        }
      }

      // Load active sessions
      const localSessions = localStorage.getItem("aegis_active_sessions");
      if (localSessions) {
        try {
          setActiveSessions(JSON.parse(localSessions));
        } catch (e) {
          console.error(e);
        }
      }
    };
    loadClinicSettings();
  }, [user]);

  const triggerBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 4000);
  };

  const handleSaveSettings = async () => {
    const clinicId = user?.clinic_id || "";
    try {
      await db.clinics.update(clinicId, {
        name: clinicName,
        tagline: clinicTagline,
        address: clinicAddress,
        gstin: clinicGST,
        phone: clinicPhone,
        email: clinicEmail,
        primary_color: primaryColor,
        logo_url: logoPreview,
        invoice_footer_msg: invoiceFooterMsg,
        show_letterhead: showLetterhead,
        token_start: tokenStart,
        token_prefix: tokenPrefix,
        auto_reset_token: autoResetToken,
        slot_duration: slotDuration,
        revisit_interval: revisitInterval,
        invoice_prefix: invoicePrefix,
        invoice_start_no: invoiceStartNo,
        gst_rate: gstRate,
        prescription_header_style: prescriptionHeaderStyle,
        prescription_footer_signer: prescriptionFooterSigner,
        auto_send_confirm: autoSendConfirm,
        auto_send_token: autoSendToken,
        auto_send_dues: autoSendDues,
        session_timeout: sessionTimeout
      });

      // Save doctors roster & permissions & sessions
      localStorage.setItem("aegis_doctors_roster", JSON.stringify(doctors));
      localStorage.setItem("aegis_role_permissions", JSON.stringify({
        permBilling,
        permRegistry,
        permConsult
      }));
      localStorage.setItem("aegis_active_sessions", JSON.stringify(activeSessions));
      localStorage.setItem("aegis_invoice_footer", invoiceFooterMsg);
      localStorage.setItem("aegis_show_letterhead", showLetterhead ? "true" : "false");
      localStorage.setItem("aegis_accent_color", primaryColor);
      
      // Dispatch a custom theme update event
      window.dispatchEvent(new Event("aegis_theme_changed"));

      // Seed audit log
      await db.activities.create(clinicId, {
        staff_name: user?.name || "Clinic Admin",
        action_type: "Settings Saved",
        detail: `Updated configurations for ${clinicName}`
      });

      triggerBanner("Clinic settings saved successfully. EHR layout models updated.");
      
      if (localStorage.getItem("aegis_first_time") === "true") {
        if (clinicGST) {
          localStorage.setItem("aegis_task_configure_gst", "true");
        }
        localStorage.setItem("aegis_task_upload_logo", "true");
        window.dispatchEvent(new Event("checklist_update"));
      }
    } catch (err) {
      console.error(err);
      triggerBanner("Error saving configurations.");
    }
  };

  const toggleDoctorActive = (id: string) => {
    if (isReceptionist) {
      triggerBanner("Error: Only Doctors or Administrators can change roster availability.");
      return;
    }
    setDoctors(prev => prev.map(d => {
      if (d.id === id) {
        const nextState = !d.active;
        triggerBanner(`${d.name} availability status toggled to ${nextState ? "Active" : "Inactive"}.`);
        return { ...d, active: nextState };
      }
      return d;
    }));
  };

  // Simulated logo upload
  const triggerLogoUpload = () => {
    if (isDoctor) {
      triggerBanner("Branding restricted: Doctors cannot edit clinic branding assets.");
      return;
    }
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isDoctor) return;
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const base64String = event.target.result as string;
          setLogoPreview(base64String);
          triggerBanner("Clinic letterhead logo updated successfully.");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Revoke device session
  const handleRevokeSession = (id: string) => {
    const updated = activeSessions.filter(s => s.id !== id);
    setActiveSessions(updated);
    localStorage.setItem("aegis_active_sessions", JSON.stringify(updated));
    triggerBanner("Device session revoked successfully.");
  };

  const activeDoc = doctors.find(d => d.id === selectedDoctorId) || doctors[0];

  return (
    <div className="space-y-6 pb-16 relative font-sans">
      
      {/* Toast banner notifier */}
      {bannerMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-slate-900 border border-slate-800 text-white text-[12.5px] font-bold rounded-full shadow-xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4.5 h-4.5 text-primary" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {/* TOP CONFIGURATION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/70 border border-slate-200/50 p-5 rounded-[20px] glass-card">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 rounded-[14px] bg-slate-100 text-text-sub flex items-center justify-center flex-shrink-0">
            <Settings className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-[15.5px] font-extrabold text-text-main leading-tight">Clinic Operating Settings</h2>
            <span className="text-[10px] text-text-muted font-bold block mt-0.5">Customize letterheads, GSTIN, doctor shifts, and security timeouts</span>
          </div>
        </div>

        {/* Global Tab Search */}
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search settings (e.g. GST, logo)..."
            value={settingsSearch}
            onChange={(e) => setSettingsSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[11px] font-bold text-text-main focus:outline-none focus:ring-1 focus:ring-primary placeholder-slate-400"
          />
        </div>

        <button
          onClick={handleSaveSettings}
          className="px-4.5 h-9 bg-primary hover:bg-primary/95 text-white text-[11.5px] font-black rounded-[12px] transition-all flex items-center justify-center gap-1.5 focus:outline-none hover:shadow-md hover:shadow-primary/10 flex-shrink-0"
        >
          <Check className="w-4 h-4 stroke-[2.5]" />
          Save Changes
        </button>
      </div>

      {/* 2-COLUMN SETTINGS PANEL */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* ==========================================
            LEFT SIDE: Form configuration area
           ========================================== */}
        <div className="xl:col-span-2 space-y-6">
          <div className="glass-card rounded-[24px] overflow-hidden flex flex-col sm:flex-row min-h-[550px] bg-white border border-slate-200/60">
            
            {/* Sidebar navigation for tabs with Search */}
            <div className="w-full sm:w-[220px] bg-slate-50/50 border-r border-slate-150/40 p-4 space-y-3.5 select-none flex-shrink-0">
              
              {/* Tab search input */}
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Find setting..."
                  value={settingsSearch}
                  onChange={(e) => setSettingsSearch(e.target.value)}
                  className="w-full h-8 pl-8.5 pr-2.5 bg-white border border-slate-200 rounded-[10px] text-[10.5px] font-bold text-text-main focus:outline-none placeholder-slate-400"
                />
              </div>

              <div className="space-y-1">
                <span className="block text-[9px] text-text-muted font-black uppercase tracking-wider mb-2 px-2">Config Modules</span>
                
                {filteredTabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full text-left px-3 py-2 text-[11.5px] font-extrabold rounded-[10px] transition-all flex items-center gap-2.5 focus:outline-none ${
                      activeTab === tab.id 
                        ? "bg-primary/10 text-primary border border-primary/15" 
                        : "text-text-sub hover:bg-slate-100/50"
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.name}
                  </button>
                ))}
                {filteredTabs.length === 0 && (
                  <span className="block text-[10.5px] text-text-muted text-center py-4 font-semibold">
                    No setting matching search.
                  </span>
                )}
              </div>
            </div>

            {/* Active section form */}
            <div className="flex-1 p-6 text-[11px] font-bold text-text-sub space-y-4 max-h-[600px] overflow-y-auto">
              
              {/* 1. GENERAL SETTINGS (Branding & timetables & Doctor roster + security settings inside progressive details) */}
              {activeTab === "general" && (
                <div className="space-y-4">
                  {isDoctor && (
                    <div className="p-3 bg-amber-50 border border-amber-250 text-amber-800 rounded-[12px] flex items-center gap-2 text-[10.5px]">
                      <AlertTriangle className="w-4.5 h-4.5 text-amber-600 flex-shrink-0" />
                      <span>Role Restriction: Doctors cannot modify branding assets or clinic identity settings.</span>
                    </div>
                  )}
                  <span className="block text-[12px] font-black text-text-main uppercase tracking-wider pb-1.5 border-b border-slate-100">Clinic Branding & Letterhead</span>
                  
                  {/* Logo Upload Mockup */}
                  <div className="flex items-center gap-4 p-3 bg-slate-50 border border-slate-150 rounded-[14px]">
                    <div className="w-12 h-12 bg-white rounded-[10px] border border-slate-250 flex items-center justify-center overflow-hidden">
                      {logoPreview ? (
                        <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        <Building className="w-5 h-5 text-text-muted" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <span className="block text-[10.5px] text-text-main font-black">Clinic Logo Branding</span>
                      <div className="flex gap-2">
                        <button
                          onClick={triggerLogoUpload}
                          disabled={isDoctor}
                          className="px-2.5 py-1 bg-primary text-white rounded text-[9.5px] font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Upload Logo
                        </button>
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          onChange={handleLogoChange} 
                          accept="image/*"
                          className="hidden" 
                          disabled={isDoctor}
                        />
                        {logoPreview && (
                          <button
                            onClick={() => setLogoPreview(null)}
                            disabled={isDoctor}
                            className="px-2.5 py-1 bg-white border border-slate-200 text-danger rounded text-[9.5px] font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Remove Logo
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Clinic Name</label>
                    <input
                      type="text"
                      value={clinicName}
                      disabled={isDoctor}
                      onChange={(e) => setClinicName(e.target.value.toUpperCase())}
                      className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] font-extrabold text-text-main focus:outline-none focus:bg-white disabled:opacity-65"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Tagline / Subheading</label>
                    <input
                      type="text"
                      value={clinicTagline}
                      disabled={isDoctor}
                      onChange={(e) => setClinicTagline(e.target.value)}
                      className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] font-semibold text-text-main focus:outline-none focus:bg-white disabled:opacity-65"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Address Details</label>
                    <input
                      type="text"
                      value={clinicAddress}
                      disabled={isDoctor}
                      onChange={(e) => setClinicAddress(e.target.value)}
                      className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] font-semibold text-text-main focus:outline-none focus:bg-white disabled:opacity-65"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">Official Email</label>
                      <input
                        type="email"
                        value={clinicEmail}
                        disabled={isDoctor}
                        onChange={(e) => setClinicEmail(e.target.value)}
                        className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white disabled:opacity-65"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">Branding Color Accent</label>
                      <select
                        value={primaryColor}
                        disabled={isDoctor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="w-full h-9 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] focus:outline-none cursor-pointer disabled:opacity-65"
                      >
                        <option value="Teal">Mint Teal (#14B8A6)</option>
                        <option value="Blue">Sky Blue (#0EA5E9)</option>
                        <option value="Emerald">Forest Emerald (#10B981)</option>
                        <option value="Violet">Royal Violet (#8B5CF6)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Official Phone Number</label>
                    <input
                      type="text"
                      value={clinicPhone}
                      disabled={isDoctor}
                      onChange={(e) => setClinicPhone(e.target.value)}
                      className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white disabled:opacity-65"
                    />
                  </div>

                  {/* Doctors Roster section under General */}
                  <span className="block text-[12px] font-black text-text-main uppercase tracking-wider pt-4 pb-1.5 border-b border-slate-100">Multi-Doctor Registries & Fees</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
                    {doctors.map((doc) => (
                      <div 
                        key={doc.id} 
                        onClick={() => setSelectedDoctorId(doc.id)}
                        className={`p-3 bg-slate-50 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                          selectedDoctorId === doc.id ? "border-primary bg-primary/5/20 shadow-sm" : "border-slate-200/60"
                        }`}
                      >
                        <div>
                          <span className="block text-text-main leading-tight">{doc.name}</span>
                          <span className="block text-[9.5px] text-text-muted font-medium mt-0.5">{doc.specialty} • Fee: ₹{doc.fee}</span>
                        </div>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleDoctorActive(doc.id);
                          }}
                          className={`w-9 h-5 rounded-full transition-colors relative focus:outline-none border ${
                            doc.active ? "bg-success border-success/20" : "bg-slate-250 border-slate-350"
                          }`}
                        >
                          <span className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                            doc.active ? "left-4.5" : "left-0.5"
                          }`} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 pt-1.5 border-t border-slate-100">
                    <span className="block text-[10px] text-text-muted uppercase font-black">Configure Doctor Profile: {activeDoc.name}</span>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] text-text-muted uppercase">Consultation Fee (₹)</label>
                        <input
                          type="number"
                          value={activeDoc.fee}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setDoctors(prev => prev.map(d => d.id === activeDoc.id ? { ...d, fee: val } : d));
                          }}
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-text-muted uppercase">OPD Consultation Hours</label>
                        <input
                          type="text"
                          value={activeDoc.timings}
                          onChange={(e) => {
                            setDoctors(prev => prev.map(d => d.id === activeDoc.id ? { ...d, timings: e.target.value } : d));
                          }}
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none"
                          placeholder="e.g. 10:00 AM - 02:00 PM"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] text-text-muted uppercase">OPD Break Hours</label>
                        <input
                          type="text"
                          value={(activeDoc as any).breakTimings || "01:00 PM - 02:00 PM"}
                          onChange={(e) => {
                            setDoctors(prev => prev.map(d => d.id === activeDoc.id ? { ...d, breakTimings: e.target.value } : d));
                          }}
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none"
                          placeholder="e.g. 01:00 PM - 02:00 PM"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-text-muted uppercase">KMC Registration No.</label>
                        <input
                          type="text"
                          value={activeDoc.regNo}
                          onChange={(e) => {
                            setDoctors(prev => prev.map(d => d.id === activeDoc.id ? { ...d, regNo: e.target.value } : d));
                          }}
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Weekly availability days checkboxes */}
                    <div className="space-y-1.5 border-t border-slate-100 pt-2.5">
                      <label className="text-[10px] text-text-muted uppercase block">Weekly Consult Availability</label>
                      <div className="flex flex-wrap gap-2">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => {
                          const isAvailable = (activeDoc as any).weeklyAvailability ? ((activeDoc as any).weeklyAvailability as any)[day] !== false : true;
                          return (
                            <label key={day} className="flex items-center gap-1.5 cursor-pointer text-[10px] text-text-sub select-none bg-slate-50 hover:bg-slate-100/80 px-2 py-0.5 rounded-lg border border-slate-200/60">
                              <input
                                type="checkbox"
                                checked={isAvailable}
                                onChange={(e) => {
                                  setDoctors(prev => prev.map(d => {
                                    if (d.id === activeDoc.id) {
                                      const weekly = (d as any).weeklyAvailability ? { ...(d as any).weeklyAvailability } : { Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: true, Sun: true };
                                      (weekly as any)[day] = e.target.checked;
                                      return { ...d, weeklyAvailability: weekly };
                                    }
                                    return d;
                                  }));
                                }}
                                className="w-3.5 h-3.5 rounded text-primary focus:ring-primary border-slate-350 cursor-pointer"
                              />
                              <span>{day}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Leave Dates Management Roster */}
                    <div className="space-y-2 border-t border-slate-100 pt-2.5">
                      <label className="text-[10px] text-text-muted uppercase block">Leave Management & Vacation Blocks</label>
                      <div className="flex gap-2">
                        <input
                          type="date"
                          id="new_leave_date"
                          className="h-8 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const input = document.getElementById("new_leave_date") as HTMLInputElement;
                            if (input && input.value) {
                              const dateVal = input.value;
                              setDoctors(prev => prev.map(d => {
                                if (d.id === activeDoc.id) {
                                  const currentLeaves = (d as any).leavesRoster || [];
                                  if (currentLeaves.includes(dateVal)) {
                                    return d;
                                  }
                                  return { ...d, leavesRoster: [...currentLeaves, dateVal] };
                                }
                                return d;
                              }));
                              input.value = "";
                              triggerBanner(`Added leave block for ${activeDoc.name}`);
                            } else {
                              triggerBanner("Please select a valid leave date.");
                            }
                          }}
                          className="px-2.5 bg-slate-900 text-white rounded-lg text-[9.5px] font-bold hover:bg-slate-800 focus:outline-none"
                        >
                          Block Date
                        </button>
                      </div>

                      {/* Leaves list view */}
                      <div className="flex flex-wrap gap-1.5 max-h-[80px] overflow-y-auto pt-1">
                        {(!(activeDoc as any).leavesRoster || (activeDoc as any).leavesRoster.length === 0) ? (
                          <span className="text-[9.5px] text-text-muted font-bold italic">No upcoming leave dates scheduled.</span>
                        ) : (
                          (activeDoc as any).leavesRoster.map((dateStr: string) => (
                            <span key={dateStr} className="px-2 py-0.5 bg-red-50 text-danger border border-red-150 rounded-full text-[9px] font-bold flex items-center gap-1">
                              {dateStr}
                              <button
                                type="button"
                                onClick={() => {
                                  setDoctors(prev => prev.map(d => {
                                    if (d.id === activeDoc.id) {
                                      const currentLeaves = (d as any).leavesRoster || [];
                                      return { ...d, leavesRoster: currentLeaves.filter((l: string) => l !== dateStr) };
                                    }
                                    return d;
                                  }));
                                  triggerBanner(`Removed leave date ${dateStr}.`);
                                }}
                                className="text-red-500 hover:text-red-750 font-extrabold focus:outline-none ml-0.5"
                              >
                                ×
                              </button>
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-2.5">
                      <div className="space-y-1">
                        <label className="text-[10px] text-text-muted uppercase">Languages Spoken</label>
                        <input
                          type="text"
                          value={activeDoc.languages}
                          onChange={(e) => {
                            setDoctors(prev => prev.map(d => d.id === activeDoc.id ? { ...d, languages: e.target.value } : d));
                          }}
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-text-muted uppercase">Years of Experience</label>
                        <input
                          type="text"
                          value={activeDoc.experience}
                          onChange={(e) => {
                            setDoctors(prev => prev.map(d => d.id === activeDoc.id ? { ...d, experience: e.target.value } : d));
                          }}
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Letterhead configuration styles */}
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">Prescription Header Style</label>
                      <select
                        value={prescriptionHeaderStyle}
                        onChange={(e) => setPrescriptionHeaderStyle(e.target.value)}
                        className="w-full h-9 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] focus:outline-none cursor-pointer"
                      >
                        <option value="Centered">Centered Title header</option>
                        <option value="Split-topbar">Split Doctor/Clinic details</option>
                        <option value="Letterhead only">Prescription only (No header)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">Authorized Rx Signer</label>
                      <input
                        type="text"
                        value={prescriptionFooterSigner}
                        onChange={(e) => setPrescriptionFooterSigner(e.target.value)}
                        className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-150 rounded-[14px] mt-2">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={showLetterhead}
                        onChange={(e) => setShowLetterhead(e.target.checked)}
                        className="w-4 h-4 rounded text-primary focus:ring-primary border-slate-350 cursor-pointer"
                      />
                      <span className="text-[10.5px] font-bold text-text-sub">Include Clinic Logo and Contact details in Prescription Headers</span>
                    </label>
                  </div>

                  {/* PROGRESSIVE DISCLOSURE SECURITY DETAILS TAG */}
                  <details className="group border border-slate-200 rounded-[14px] p-4 bg-slate-50/50 mt-6 transition-all duration-300">
                    <summary className="cursor-pointer text-[11.5px] font-black text-text-main uppercase tracking-wider flex items-center justify-between select-none">
                      <span className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-primary" />
                        Advanced Security & Audit Footprints
                      </span>
                      <span className="px-2 py-0.5 bg-success/10 text-success border border-success/15 rounded-full text-[8.5px] uppercase tracking-wider font-black animate-pulse flex items-center gap-1">
                        <Fingerprint className="w-3 h-3" /> HIPAA Secured
                      </span>
                    </summary>
                    <div className="mt-4 space-y-4 pt-4 border-t border-slate-200/60 animate-in fade-in duration-200">
                      {/* Session timeout settings */}
                      <div className="space-y-1">
                        <label className="text-[10px] text-text-muted uppercase">Automatic Session Inactivity Timeout</label>
                        <select
                          value={sessionTimeout}
                          onChange={(e) => {
                            setSessionTimeout(e.target.value);
                            triggerBanner(`Auto logout timeout configured to: ${e.target.value}`);
                          }}
                          className="w-full h-9 px-2 bg-white border border-slate-200 rounded-lg text-[11px] focus:outline-none cursor-pointer"
                        >
                          <option value="15 Mins">15 Minutes of inactivity</option>
                          <option value="30 Mins">30 Minutes of inactivity</option>
                          <option value="1 Hour">1 Hour of inactivity</option>
                          <option value="Never">Never (Keep Session Alive)</option>
                        </select>
                      </div>

                      {/* Active devices lists */}
                      <div className="space-y-2 pt-2">
                        <div className="flex justify-between items-center">
                          <span className="block text-[10px] text-text-muted uppercase font-black">Logged in Device Sessions</span>
                          <button
                            onClick={() => {
                              setActiveSessions(prev => prev.filter(s => s.id === "sess-1"));
                              triggerBanner("All other devices sessions revoked successfully.");
                            }}
                            className="text-[9px] text-danger hover:underline font-black"
                          >
                            Force logout other devices
                          </button>
                        </div>

                        <div className="space-y-2">
                          {activeSessions.map(sess => (
                            <div key={sess.id} className="p-3 bg-white border border-slate-200 rounded-[12px] flex justify-between items-center text-[10px]">
                              <div>
                                <span className="block text-text-main font-bold leading-tight">{sess.device}</span>
                                <span className="block text-[8.5px] text-text-muted font-bold mt-0.5">Location: {sess.location} • Active since: {sess.activeSince}</span>
                              </div>
                              {sess.id !== "sess-1" && (
                                <button
                                  onClick={() => handleRevokeSession(sess.id)}
                                  className="px-2 py-0.5 border border-danger/20 hover:bg-danger hover:border-transparent text-danger hover:text-white rounded text-[9.5px] font-black focus:outline-none transition-all"
                                >
                                  Revoke
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Audit Logs */}
                      <div className="space-y-2 pt-2">
                        <span className="block text-[10px] text-text-muted uppercase font-black">Audit Login History logs</span>
                        <div className="overflow-x-auto border border-slate-200 rounded-[14px]">
                          <table className="w-full text-left border-collapse text-[9.5px]">
                            <thead>
                              <tr className="border-b border-slate-200 bg-slate-50 text-[8px] font-black uppercase tracking-widest text-text-muted">
                                <th className="px-3 py-2">Timestamp</th>
                                <th className="px-3 py-2">User Profile</th>
                                <th className="px-3 py-2">IP footprints</th>
                                <th className="px-3 py-2 text-right">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-150/40 font-semibold text-text-sub">
                              {loginHistory.map((hist, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/50">
                                  <td className="px-3 py-2 text-text-muted font-medium">{hist.timestamp}</td>
                                  <td className="px-3 py-2 text-text-main font-bold">{hist.user}</td>
                                  <td className="px-3 py-2 font-medium">{hist.ip}</td>
                                  <td className="px-3 py-2 text-right">
                                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${
                                      hist.status === "Success" ? "bg-success/10 text-success" : "bg-danger/10 text-danger animate-pulse"
                                    }`}>
                                      {hist.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </details>
                </div>
              )}

              {/* 2. BILLING & GST SETTINGS */}
              {activeTab === "billing" && (
                <div className="space-y-4">
                  {isReceptionist && (
                    <div className="p-3 bg-amber-50 border border-amber-250 text-amber-800 rounded-[12px] flex items-center gap-2 text-[10.5px]">
                      <AlertTriangle className="w-4.5 h-4.5 text-amber-600 flex-shrink-0" />
                      <span>Role Restriction: Receptionists cannot modify invoice prefixes, start numbers, or GST rates.</span>
                    </div>
                  )}
                  <span className="block text-[12px] font-black text-text-main uppercase tracking-wider pb-1.5 border-b border-slate-100">GST Registration & Tax Invoices</span>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Clinic GSTIN (15-Digit Reg No)</label>
                    <input
                      type="text"
                      value={clinicGST}
                      disabled={isReceptionist}
                      onChange={(e) => setClinicGST(e.target.value.toUpperCase())}
                      className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] font-extrabold text-text-main focus:outline-none focus:bg-white disabled:opacity-65"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">Invoice Code Prefix</label>
                      <input
                        type="text"
                        value={invoicePrefix}
                        disabled={isReceptionist}
                        onChange={(e) => setInvoicePrefix(e.target.value)}
                        className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white disabled:opacity-65"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">Starting Invoice Count</label>
                      <input
                        type="text"
                        value={invoiceStartNo}
                        disabled={isReceptionist}
                        onChange={(e) => setInvoiceStartNo(e.target.value)}
                        className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white disabled:opacity-65"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">SGST/CGST Combined Rate (%)</label>
                    <select
                      value={gstRate}
                      disabled={isReceptionist}
                      onChange={(e) => setGstRate(e.target.value)}
                      className="w-full h-9 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] focus:outline-none cursor-pointer disabled:opacity-65"
                    >
                      <option value="5%">5% Combined (2.5% CGST / 2.5% SGST)</option>
                      <option value="12%">12% Combined (6% CGST / 6% SGST)</option>
                      <option value="18%">18% Combined (9% CGST / 9% SGST)</option>
                      <option value="Exempt">GST Exempted / Zero Taxed</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Custom Invoice Footer Message</label>
                    <input
                      type="text"
                      value={invoiceFooterMsg}
                      onChange={(e) => setInvoiceFooterMsg(e.target.value)}
                      className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] font-semibold text-text-main focus:outline-none focus:bg-white"
                      placeholder="e.g. Thank you for choosing Aegis Care. Get well soon!"
                    />
                  </div>
                </div>
              )}

              {/* 3. QUEUE & OPD RULES */}
              {activeTab === "queue" && (
                <div className="space-y-4">
                  <span className="block text-[12px] font-black text-text-main uppercase tracking-wider pb-1.5 border-b border-slate-100">Lobby Tokens & Slot Offsets</span>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">Starting Token number</label>
                      <input
                        type="text"
                        value={tokenStart}
                        onChange={(e) => setTokenStart(e.target.value)}
                        className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">Token Prefix Key</label>
                      <input
                        type="text"
                        value={tokenPrefix}
                        onChange={(e) => setTokenPrefix(e.target.value)}
                        className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">Default Revisit Slot</label>
                      <select
                        value={revisitInterval}
                        onChange={(e) => setRevisitInterval(e.target.value)}
                        className="w-full h-9 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] focus:outline-none cursor-pointer"
                      >
                        <option value="7 Days">7 Days</option>
                        <option value="15 Days">15 Days</option>
                        <option value="30 Days">30 Days</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">OPD Consultation Duration</label>
                      <select
                        value={slotDuration}
                        onChange={(e) => setSlotDuration(e.target.value)}
                        className="w-full h-9 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] focus:outline-none cursor-pointer"
                      >
                        <option value="10 Mins">10 Minutes</option>
                        <option value="15 Mins">15 Minutes</option>
                        <option value="20 Mins">20 Minutes</option>
                        <option value="30 Mins">30 Minutes</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-150 rounded-[14px] space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={autoResetToken}
                        onChange={(e) => setAutoResetToken(e.target.checked)}
                        className="w-4 h-4 rounded text-primary focus:ring-primary border-slate-350 cursor-pointer"
                      />
                      <span className="text-[10.5px] font-bold text-text-sub">Automatically reset lobby tokens every morning (00:00)</span>
                    </label>
                  </div>
                </div>
              )}

              {/* 4. WHATSAPP ALERTS SETTINGS */}
              {activeTab === "whatsapp" && (
                <div className="space-y-4">
                  <span className="block text-[12px] font-black text-text-main uppercase tracking-wider pb-1.5 border-b border-slate-100">WhatsApp Notification Presets</span>
                  
                  {/* Preferences checkboxes */}
                  <div className="p-3 bg-slate-50 border border-slate-150 rounded-[14px] space-y-2.5">
                    <span className="block text-[9.5px] text-text-muted uppercase font-black">Auto-Dispatch outreach rules</span>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={autoSendConfirm}
                          onChange={(e) => setAutoSendConfirm(e.target.checked)}
                          className="w-4 h-4 rounded text-primary focus:ring-primary border-slate-350 cursor-pointer"
                        />
                        <span className="text-[10.5px] font-bold text-text-sub">Auto-send slot confirmations upon bookings</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={autoSendToken}
                          onChange={(e) => setAutoSendToken(e.target.checked)}
                          className="w-4 h-4 rounded text-primary focus:ring-primary border-slate-350 cursor-pointer"
                        />
                        <span className="text-[10.5px] font-bold text-text-sub">Auto-send token number when patient is checked-in</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={autoSendDues}
                          onChange={(e) => setAutoSendDues(e.target.checked)}
                          className="w-4 h-4 rounded text-primary focus:ring-primary border-slate-350 cursor-pointer"
                        />
                        <span className="text-[10.5px] font-bold text-text-sub">Auto-send payment links for outstanding co-pay bills</span>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Appointment confirmation template</label>
                    <textarea
                      rows={2}
                      value={msgConfirm}
                      onChange={(e) => setMsgConfirm(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Token Ready template</label>
                    <textarea
                      rows={2}
                      value={msgTokenReady}
                      onChange={(e) => setMsgTokenReady(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Outstanding Payments template</label>
                    <textarea
                      rows={2}
                      value={msgPaymentDue}
                      onChange={(e) => setMsgPaymentDue(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none focus:bg-white leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* 5. STAFF DIRECTORY & ROLES */}
              {activeTab === "staff" && (
                <div className="space-y-4">
                  <span className="block text-[12px] font-black text-text-main uppercase tracking-wider pb-1.5 border-b border-slate-100">Staff Roles & Access Privileges</span>
                  
                  <div className="space-y-2.5 pb-2.5 border-b border-slate-100">
                    <span className="block text-[10px] text-text-muted uppercase">Clinic Employees List</span>
                    {initialStaff.map((staff, index) => (
                      <div key={index} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-150 rounded-lg">
                        <span className="text-text-main">{staff.name}</span>
                        <span className={`px-2.5 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider ${
                          staff.role === "Admin"
                            ? "bg-danger/10 text-danger border border-danger/15"
                            : "bg-secondary/10 text-secondary border border-secondary/15"
                        }`}>
                          {staff.role}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 pt-1.5">
                    <span className="block text-[10px] text-text-muted uppercase">Receptionist Access Privileges</span>
                    
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-text-main">Enable Billing & GST Invoice creation</span>
                        <button
                          type="button"
                          onClick={() => {
                            setPermBilling(!permBilling);
                            triggerBanner(`Receptionist billing privilege set to ${!permBilling}`);
                          }}
                          className={`w-9 h-5 rounded-full transition-colors relative focus:outline-none border ${
                            permBilling ? "bg-primary border-primary/20" : "bg-slate-200 border-slate-350"
                          }`}
                        >
                          <span className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                            permBilling ? "left-4.5" : "left-0.5"
                          }`} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-text-main">Enable Patient Registration edits</span>
                        <button
                          type="button"
                          onClick={() => {
                            setPermRegistry(!permRegistry);
                            triggerBanner(`Receptionist registry privilege set to ${!permRegistry}`);
                          }}
                          className={`w-9 h-5 rounded-full transition-colors relative focus:outline-none border ${
                            permRegistry ? "bg-primary border-primary/20" : "bg-slate-200 border-slate-350"
                          }`}
                        >
                          <span className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                            permRegistry ? "left-4.5" : "left-0.5"
                          }`} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-text-main">Allow Access to clinical prescriptions builders</span>
                        <button
                          type="button"
                          onClick={() => {
                            setPermConsult(!permConsult);
                            triggerBanner(`Receptionist prescription builder privilege set to ${!permConsult}`);
                          }}
                          className={`w-9 h-5 rounded-full transition-colors relative focus:outline-none border ${
                            permConsult ? "bg-primary border-primary/20" : "bg-slate-200 border-slate-350"
                          }`}
                        >
                          <span className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                            permConsult ? "left-4.5" : "left-0.5"
                          }`} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>

        {/* ==========================================
            RIGHT SIDE: Live Interactive Preview Panel
           ========================================== */}
        <div className="xl:col-span-1 space-y-6">
          
          {/* Active section preview card */}
          <div className="glass-card p-5 rounded-[24px] space-y-4 bg-white border border-slate-200/60">
            
            {activeTab === "whatsapp" ? (
              // WhatsApp Message Preview card
              <div className="space-y-4 select-none">
                <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest">WhatsApp Message Preview</span>
                
                <div className="bg-[#E5DDD5] border border-slate-300 rounded-[18px] p-4 font-sans text-slate-800 space-y-3 relative overflow-hidden shadow-inner">
                  {/* Header */}
                  <div className="bg-[#075E54] text-white p-2.5 rounded-t-lg -mx-4 -mt-4 flex items-center justify-between">
                    <span className="text-[11px] font-bold">Apollo Clinic Alerts</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                  </div>

                  {/* Body bubbles */}
                  <div className="max-w-[200px] bg-white p-2 rounded-lg text-[10.5px] shadow-sm font-medium border border-slate-200/50">
                    <p className="leading-normal">{msgConfirm.replace("[Patient]", "Aarav").replace("[Time]", "10:30 AM").replace("[Doctor]", "Dr. Sarah Connor").replace("[Clinic]", clinicName)}</p>
                    <div className="text-right text-[8px] text-text-muted mt-1 flex justify-end items-center gap-0.5 font-bold">
                      <span>10:31 AM</span>
                      <CheckCircle className="w-2.5 h-2.5 text-[#34B7F1]" />
                    </div>
                  </div>

                  <div className="max-w-[200px] bg-white p-2 rounded-lg text-[10.5px] shadow-sm font-medium border border-slate-200/50 ml-auto bg-[#DCF8C6]">
                    <p className="leading-normal">{msgTokenReady.replace("[Patient]", "Aarav").replace("[Token]", `${tokenPrefix}01`).replace("[Doctor]", "Dr. Sarah Connor").replace("[Wait]", "5 Mins")}</p>
                    <div className="text-right text-[8px] text-text-muted mt-1 flex justify-end items-center gap-0.5 font-bold">
                      <span>10:45 AM</span>
                      <CheckCircle className="w-2.5 h-2.5 text-[#34B7F1]" />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              // Standard Letterhead Prescription branding preview
              <div className="space-y-4 select-none">
                <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest">Live Letterhead branding Preview</span>
                
                <div className="bg-white border border-slate-200 rounded-[18px] p-5 font-sans text-slate-800 space-y-4 shadow-sm">
                  
                  {/* Header Letterhead conditional rendering */}
                  {prescriptionHeaderStyle !== "Letterhead only" && showLetterhead && (
                    <div 
                      className={`flex justify-between items-start border-b pb-3 ${
                        prescriptionHeaderStyle === "Centered" ? "flex-col items-center text-center w-full" : ""
                      }`} 
                      style={{ borderBottomColor: primaryColor === "Blue" ? "#0EA5E9" : primaryColor === "Emerald" ? "#10B981" : primaryColor === "Violet" ? "#8B5CF6" : "#14B8A6" }}
                    >
                      <div className={prescriptionHeaderStyle === "Centered" ? "space-y-1" : ""}>
                        <div className="flex items-center gap-2">
                          {logoPreview && (
                            <img src={logoPreview} alt="Logo preview" className="w-6.5 h-6.5 object-cover rounded border border-slate-200" />
                          )}
                          <h4 className="text-[12.5px] font-black tracking-tight leading-none" style={{ color: primaryColor === "Blue" ? "#0EA5E9" : primaryColor === "Emerald" ? "#10B981" : primaryColor === "Violet" ? "#8B5CF6" : "#14B8A6" }}>
                            {clinicName || "APOLLO CLINIC"}
                          </h4>
                        </div>
                        <span className="text-[7.5px] text-text-muted font-bold block mt-0.5">{clinicTagline}</span>
                        <span className="text-[7px] text-text-muted font-semibold block mt-0.5 leading-none max-w-[150px]">{clinicAddress}</span>
                      </div>
                      <div className={prescriptionHeaderStyle === "Centered" ? "mt-2 pt-2 border-t border-slate-100 w-full" : "text-right"}>
                        <h5 className="text-[10px] font-extrabold text-text-main leading-none">{activeDoc.name}</h5>
                        <span className="text-[7.5px] text-text-muted font-bold block mt-0.5">{activeDoc.specialty}</span>
                        <span className="text-[7px] text-text-muted font-semibold block mt-0.5 leading-none">Reg No: {activeDoc.regNo}</span>
                      </div>
                    </div>
                  )}

                  {/* Body layout Rx */}
                  <div className="space-y-2 text-[10px] font-bold text-text-sub min-h-[80px]">
                    <span className="text-[11px] font-black text-primary" style={{ color: primaryColor === "Blue" ? "#0EA5E9" : primaryColor === "Emerald" ? "#10B981" : "#14B8A6" }}>
                      R<sub>x</sub>
                    </span>
                    <div className="space-y-1.5 pl-2 leading-none">
                      <div className="flex justify-between text-[9.5px]">
                        <span>Tab. Paracetamol 650mg (Dolo)</span>
                        <span className="text-text-muted font-medium">1-0-1 • 5 Days</span>
                      </div>
                      <div className="flex justify-between text-[9.5px]">
                        <span>Cap. Pantocid 40mg</span>
                        <span className="text-text-muted font-medium">1-0-0 • 5 Days</span>
                      </div>
                    </div>
                  </div>

                  {/* Signature block preview */}
                  <div className="flex justify-between items-end border-t border-slate-100 pt-3">
                    <div className="text-[7px] text-text-muted leading-tight font-medium">
                      <span>GSTIN: {clinicGST}</span>
                      <span className="block mt-0.5">Phone: {clinicPhone}</span>
                    </div>
                    <div className="text-center">
                      <div className="h-6 opacity-75 select-none relative mb-1">
                        <svg viewBox="0 0 100 30" className="w-16 h-6 text-slate-600 mx-auto" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                          <path d="M10,18 C20,10 35,5 45,20 C50,28 65,15 80,10" />
                        </svg>
                      </div>
                      <span className="block text-[8.5px] font-black text-text-main leading-none">{prescriptionFooterSigner}</span>
                      <span className="block text-[6.5px] text-text-muted mt-0.5 uppercase tracking-widest font-black">Authorized Signer</span>
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
