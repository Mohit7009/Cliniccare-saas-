"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/db";
import {
  Users,
  Calendar,
  DollarSign,
  Clock,
  Plus,
  Stethoscope,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  UserCheck,
  CheckCircle,
  MoreVertical,
  Activity,
  ChevronRight,
  UserPlus,
  ArrowRight,
  AlertCircle,
  MessageSquare,
  FileText,
  HelpCircle,
  Sparkles,
  CheckCheck,
  FileSpreadsheet,
  Search,
  Bell,
  Printer,
  Smartphone,
  Info,
  X,
  PlusCircle,
  Trash2,
  Lock,
  Upload,
  Pill,
  Settings,
  BarChart3
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function GuidedEmptyState({ clinicId, onAddPatient, onOpenWizard }: { clinicId: string, onAddPatient: () => void, onOpenWizard: () => void }) {
  const seedDemoData = async () => {
    await db.demo.seed(clinicId);
    alert("Sample clinic dataset successfully loaded! Clinic OS dashboard is now fully populated.");
    window.location.reload();
  };

  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-[24px] p-8 text-center space-y-6 py-12 animate-in zoom-in-95 duration-200">
      <div className="w-16 h-16 bg-primary/10 text-primary border border-primary/20 rounded-full flex items-center justify-center mx-auto shadow-inner animate-pulse">
        <Sparkles className="w-8 h-8" />
      </div>
      <div className="space-y-2 max-w-lg mx-auto">
        <h3 className="text-[17px] font-black text-slate-905 leading-tight">Welcome to Aegis Clinic OS!</h3>
        <p className="text-[12px] text-text-sub font-semibold leading-relaxed">
          Your active clinic database is currently empty. Test our lightning-fast OPD queue by registering a patient, loading a sandbox dataset, or custom tailoring fees.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto pt-4">
        <div className="bg-slate-50 border border-slate-200 rounded-[20px] p-5 text-left space-y-4 flex flex-col justify-between hover:shadow-md transition-all">
          <div className="space-y-1.5">
            <span className="text-[10px] text-primary font-black uppercase tracking-wider block">Option 1</span>
            <span className="text-[13px] font-black text-slate-800 block">Load Sandbox Dataset</span>
            <p className="text-[10.5px] text-slate-400 font-semibold leading-relaxed">Instantly populate realistic patient rosters, GST billings, and token lists for demo reviews.</p>
          </div>
          <button 
            onClick={seedDemoData}
            className="w-full h-9 bg-primary hover:bg-primary/95 text-white font-extrabold rounded-[10px] text-[11px] shadow-sm transition-all focus:outline-none"
          >
            Load Sample Data
          </button>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-[20px] p-5 text-left space-y-4 flex flex-col justify-between hover:shadow-md transition-all">
          <div className="space-y-1.5">
            <span className="text-[10px] text-primary font-black uppercase tracking-wider block">Option 2</span>
            <span className="text-[13px] font-black text-slate-800 block">Register a Walk-In</span>
            <p className="text-[10.5px] text-slate-400 font-semibold leading-relaxed">Add a new patient profile, generate a queue token slip, and experience receptionist workflows.</p>
          </div>
          <button 
            onClick={onAddPatient}
            className="w-full h-9 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-[10px] text-[11px] shadow-sm transition-all focus:outline-none"
          >
            Add Walk-in Patient
          </button>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-[20px] p-5 text-left space-y-4 flex flex-col justify-between hover:shadow-md transition-all">
          <div className="space-y-1.5">
            <span className="text-[10px] text-primary font-black uppercase tracking-wider block">Option 3</span>
            <span className="text-[13px] font-black text-slate-800 block">Quick Setup Wizard</span>
            <p className="text-[10.5px] text-slate-400 font-semibold leading-relaxed">Configure consultation rates, break hours, print settings, and branding themes in seconds.</p>
          </div>
          <button 
            onClick={onOpenWizard}
            className="w-full h-9 bg-white border border-slate-250 text-slate-700 hover:bg-slate-50 font-extrabold rounded-[10px] text-[11px] shadow-sm transition-all focus:outline-none"
          >
            Open Setup Wizard
          </button>
        </div>
      </div>
    </div>
  );
}

// Modals
import AddPatientModal from "@/components/modals/AddPatientModal";
import BookAppointmentModal from "@/components/modals/BookAppointmentModal";
import StartConsultationModal from "@/components/modals/StartConsultationModal";
import CreateBillModal from "@/components/modals/CreateBillModal";

// Interactive Patient Queue Mock Data
const initialQueue = [
  { id: "PT-4829", token: "#01", name: "Aarav Sharma", age: "42 Yrs", gender: "Male", doctor: "Dr. Sarah Connor", time: "10:30 AM", status: "In Consultation", urgency: "Critical", wait: "5 Mins", payment: "Paid", whatsapp: true, phone: "+91 98765 43210", allergy: "Penicillin", dues: "₹0", recalledCount: 0 },
  { id: "PT-9021", token: "#02", name: "Priyanshi Sen", age: "29 Yrs", gender: "Female", doctor: "Dr. Shaun Murphy", time: "11:00 AM", status: "Waiting", urgency: "Delayed", wait: "18 Mins", payment: "Pending", whatsapp: false, phone: "+91 99123 45678", allergy: "Sulfa Drugs", dues: "₹350", recalledCount: 0 },
  { id: "PT-7718", token: "#03", name: "Rajesh Patel", age: "61 Yrs", gender: "Male", doctor: "Dr. Gregory House", time: "11:30 AM", status: "Waiting", urgency: "Routine", wait: "8 Mins", payment: "Pending", whatsapp: false, phone: "+91 97890 12345", allergy: "None", dues: "₹0", recalledCount: 0 },
  { id: "PT-1038", token: "#04", name: "Anjali Gupta", age: "34 Yrs", gender: "Female", doctor: "Dr. Meredith Grey", time: "09:00 AM", status: "Completed", urgency: "Routine", wait: "Expired", payment: "Paid", whatsapp: true, phone: "+91 96543 21098", allergy: "Aspirin", dues: "₹0", recalledCount: 0 },
  { id: "PT-2490", token: "#05", name: "Vikram Malhotra", age: "52 Yrs", gender: "Male", doctor: "Dr. Sarah Connor", time: "09:45 AM", status: "Follow-up Due", urgency: "Delayed", wait: "22 Mins", payment: "Paid", whatsapp: true, phone: "+91 95432 10987", allergy: "None", dues: "₹0", recalledCount: 0 },
];

const initialFollowUps = [
  { name: "Michael Chang", condition: "Cardiology Check", date: "Tomorrow, 09:30 AM", status: "Confirmed" },
  { name: "Jessica Taylor", condition: "Post-surgery Review", date: "May 29, 02:00 PM", status: "Pending" },
  { name: "William Vance", condition: "Hypertension Check", date: "May 30, 11:00 AM", status: "Confirmed" },
];

const initialRecentPatients = [
  { name: "Lisa Ann", age: "31 Yrs", condition: "Arrhythmia Check", date: "Registered 1h ago" },
  { name: "Thomas Shelby", age: "42 Yrs", condition: "General Physical", date: "Registered 3h ago" },
];

const initialActivities = [
  { id: 1, time: "10 mins ago", desc: "PT-4829 Checked-in for Cardiology", user: "Nurse Priya" },
  { id: 2, time: "25 mins ago", desc: "ECG Room 2 cleared & sanitized", user: "Admin Rajesh" },
  { id: 3, time: "40 mins ago", desc: "Prescription generated for PT-2490", user: "Dr. Connor" },
];

// Revenue chart data (Weekly)
const weeklyRevenue = [
  { day: "Mon", amount: 14500, x: 20, y: 150 },
  { day: "Tue", amount: 21000, x: 75, y: 110 },
  { day: "Wed", amount: 18500, x: 130, y: 130 },
  { day: "Thu", amount: 29000, x: 185, y: 50 },
  { day: "Fri", amount: 24000, x: 240, y: 80 },
];

// Returning Patient Stats
const returnRates = [
  { day: "Mon", returnVal: 45, x: 20, height: 60 },
  { day: "Tue", returnVal: 70, x: 75, height: 100 },
  { day: "Wed", returnVal: 62, x: 130, height: 85 },
  { day: "Thu", returnVal: 80, x: 185, height: 115 },
  { day: "Fri", returnVal: 55, x: 240, height: 75 },
];

// Consultation load heatmap data matrix
const heatmapSlots = [
  { room: "Room A", hour: "09 AM", load: 0.3 },
  { room: "Room A", hour: "10 AM", load: 0.8 },
  { room: "Room A", hour: "11 AM", load: 0.9 },
  { room: "Room A", hour: "12 PM", load: 0.4 },
  { room: "Room B", hour: "09 AM", load: 0.6 },
  { room: "Room B", hour: "10 AM", load: 0.2 },
  { room: "Room B", hour: "11 AM", load: 0.75 },
  { room: "Room B", hour: "12 PM", load: 0.85 },
  { room: "Room C", hour: "09 AM", load: 0.1 },
  { room: "Room C", hour: "10 AM", load: 0.5 },
  { room: "Room C", hour: "11 AM", load: 0.4 },
  { room: "Room C", hour: "12 PM", load: 0.7 },
];

export default function Dashboard() {
  const { user } = useAuth();
  const role = user?.role || "doctor";
  const [isOffline, setIsOffline] = useState(false);
  const clearBillSubmittingRef = useRef(false);
  const queueStatusSubmittingRef = useRef(false);
  // Modal states
  const [addPatientOpen, setAddPatientOpen] = useState(false);
  const [bookAppointmentOpen, setBookAppointmentOpen] = useState(false);
  const [startConsultationOpen, setStartConsultationOpen] = useState(false);
  const [createBillOpen, setCreateBillOpen] = useState(false);

  // Floating Actions Bar Menu Toggle
  const [floatingMenuOpen, setFloatingMenuOpen] = useState(false);

  // Dynamic Dashboard States
  const [queue, setQueue] = useState<any[]>([]);
  const [followUps, setFollowUps] = useState(initialFollowUps);
  const [recentPatients, setRecentPatients] = useState(initialRecentPatients);
  const [activities, setActivities] = useState(initialActivities);
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    revenue: 0,
    pendingFollowUps: 0,
  });

  // State for empty state guidance and Quick Setup Wizard Drawer
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [quickSetupOpen, setQuickSetupOpen] = useState(false);
  const [wizardFee, setWizardFee] = useState(450);
  const [wizardTimings, setWizardTimings] = useState("10:00 AM - 02:00 PM");
  const [wizardColor, setWizardColor] = useState("Teal");

  const clinicId = user?.clinic_id || "";

  // Load settings and sync metrics in useEffect
  useEffect(() => {
    const firstTimeKey = clinicId ? `aegis_first_time_${clinicId}` : "aegis_first_time";
    const isFirst = localStorage.getItem(firstTimeKey) !== "false";
    setIsFirstTime(isFirst);

    const colorKey = clinicId ? `aegis_accent_color_${clinicId}` : "aegis_accent_color";
    const color = localStorage.getItem(colorKey) || "Teal";
    setWizardColor(color);
    
    const feeKey = clinicId ? `aegis_consult_fee_${clinicId}` : "aegis_consult_fee";
    const localFee = localStorage.getItem(feeKey);
    if (localFee) setWizardFee(parseInt(localFee));
    
    const timingsKey = clinicId ? `aegis_opd_timings_${clinicId}` : "aegis_opd_timings";
    const localTimings = localStorage.getItem(timingsKey);
    if (localTimings) setWizardTimings(localTimings);
  }, [clinicId]);

  useEffect(() => {
    const syncDashboardData = async () => {
      const firstTimeKey = clinicId ? `aegis_first_time_${clinicId}` : "aegis_first_time";
      let isFirst = localStorage.getItem(firstTimeKey) !== "false";

      // Load from DB wrapper in parallel
      try {
        const [appts, patientsList, bills] = await Promise.all([
          db.appointments.list(clinicId),
          db.patients.list(clinicId),
          db.bills.list(clinicId)
        ]);

        if (isFirst && (patientsList.length > 0 || appts.length > 0 || bills.length > 0)) {
          localStorage.setItem(firstTimeKey, "false");
          setIsFirstTime(false);
          isFirst = false;
        }

        if (isFirst) {
          setIsFirstTime(true);
          setQueue([]);
          setStats({
            totalPatients: 0,
            todayAppointments: 0,
            revenue: 0,
            pendingFollowUps: 0,
          });
          setActivities([]);
        } else {
          setIsFirstTime(false);

          const todayStr = new Date().toISOString().split("T")[0];
          const todayAppts = appts.filter((a: any) => a.appointment_date === todayStr);

          // Build a map of patients for fast lookup
          const patientMap = new Map();
          patientsList.forEach(p => {
            if (p.patient_id) patientMap.set(p.patient_id, p);
            if (p.id) patientMap.set(p.id, p);
          });

          // Build a map of bills for fast lookup of payment status and dues
          const patientLatestBillMap = new Map();
          bills.forEach(b => {
            const pId = b.patient_id;
            const existing = patientLatestBillMap.get(pId);
            if (!existing || new Date(b.created_at || 0) > new Date(existing.created_at || 0)) {
              patientLatestBillMap.set(pId, b);
            }
          });

          const mappedQueue = todayAppts.map((appt: any, idx: number) => {
            const urgency = appt.type === "Emergency" ? "Critical" : appt.type === "Follow-up" ? "Delayed" : "Routine";
            const patientId = appt.patient_id || appt.patient_code;
            const pt = patientMap.get(patientId) || {};
            const bill = patientLatestBillMap.get(patientId);

            let paymentStatus = "Pending";
            let duesStr = "₹0";
            if (bill) {
              paymentStatus = bill.status || "Pending";
              duesStr = `₹${bill.balance_due ?? bill.balanceDue ?? 0}`;
            } else if (pt.dues) {
              duesStr = pt.dues;
            }

            return {
              id: patientId || `PT-${1000 + idx}`,
              appointmentId: appt.id || appt.appointment_id,
              token: appt.token_no || `#0${idx + 1}`,
              name: appt.patient_name || pt.name || "Unknown Patient",
              age: pt.age || "42 Yrs",
              gender: pt.gender || "Male",
              doctor: appt.doctor_name || "Dr. Sarah Connor",
              time: appt.time_slot || "10:30 AM",
              status: appt.status || "Waiting",
              urgency,
              wait: appt.status === "In Consultation" ? "0 Mins" : `${5 + idx * 6} Mins`,
              payment: paymentStatus,
              whatsapp: appt.whatsapp !== undefined ? appt.whatsapp : true,
              phone: appt.patient_phone || pt.phone || "+91 99999 88888",
              allergy: pt.allergies || "None",
              dues: duesStr,
              recalledCount: appt.recalledCount || 0
            };
          });

          setQueue(mappedQueue);
          const active = mappedQueue.find((p: any) => p.status === "In Consultation") || mappedQueue[0];
          if (active) setActivePatient(active);

          setBillsList(bills);
          const rev = bills.reduce((sum: number, b: any) => sum + (b.status === "Paid" ? (b.grand_total || b.grandTotal || b.subtotal || 0) : 0), 0);

          setStats({
            totalPatients: patientsList.length,
            todayAppointments: todayAppts.length,
            revenue: rev,
            pendingFollowUps: appts.filter((a: any) => a.type === "Follow-up").length || 0
          });
        }
      } catch (e) {
        console.error("Failed to sync dashboard data:", e);
      }
    };

    syncDashboardData();
    window.addEventListener("aegis_data_synced", syncDashboardData);
    window.addEventListener("sync_queue_updated", syncDashboardData);

    return () => {
      window.removeEventListener("aegis_data_synced", syncDashboardData);
      window.removeEventListener("sync_queue_updated", syncDashboardData);
    };
  }, [clinicId]);

  const handleSaveWizard = () => {
    const colorKey = clinicId ? `aegis_accent_color_${clinicId}` : "aegis_accent_color";
    const feeKey = clinicId ? `aegis_consult_fee_${clinicId}` : "aegis_consult_fee";
    const timingsKey = clinicId ? `aegis_opd_timings_${clinicId}` : "aegis_opd_timings";
    const rosterKey = clinicId ? `aegis_doctors_roster_${clinicId}` : "aegis_doctors_roster";

    localStorage.setItem(colorKey, wizardColor);
    localStorage.setItem(feeKey, wizardFee.toString());
    localStorage.setItem(timingsKey, wizardTimings);
    
    // Save to doctor roster if exists
    const roster = localStorage.getItem(rosterKey) || localStorage.getItem("aegis_doctors_roster");
    if (roster) {
      try {
        const parsed = JSON.parse(roster);
        const updated = parsed.map((d: any) => d.id === "doc-1" ? { ...d, fee: wizardFee, timings: wizardTimings } : d);
        localStorage.setItem(rosterKey, JSON.stringify(updated));
      } catch {}
    }

    window.dispatchEvent(new Event("aegis_theme_changed"));
    window.dispatchEvent(new Event("aegis_data_synced"));
    
    triggerBanner("Wizard configuration applied successfully!");
    setQuickSetupOpen(false);
  };

  // Active called patient inside Doctor's Consultation card
  const [activePatient, setActivePatient] = useState(initialQueue[0]);

  // Active Prescription State
  const [prescribedMeds, setPrescribedMeds] = useState<{ name: string; dose: string; timing: string; duration: string }[]>([
    { name: "Tab. Telma 40mg", dose: "1-0-0", timing: "Before Meal", duration: "30 Days" }
  ]);

  // Medicine Builder states
  const [newMedName, setNewMedName] = useState("");
  const [newMedDose, setNewMedDose] = useState("1-0-1");
  const [newMedTiming, setNewMedTiming] = useState("After Meal");
  const [newMedDuration, setNewMedDuration] = useState("5 Days");

  // Phase 7 Draft states
  const [showRxRecovery, setShowRxRecovery] = useState(false);
  const [rxDraft, setRxDraft] = useState<{ name: string; dose: string; timing: string; duration: string }[]>([]);
  const [isRxSaving, setIsRxSaving] = useState(false);

  // Autosave prescription to LocalStorage on change
  useEffect(() => {
    setIsRxSaving(true);
    const timer = setTimeout(() => {
      if (prescribedMeds.length > 0) {
        localStorage.setItem("aegis_rx_draft", JSON.stringify(prescribedMeds));
      }
      setIsRxSaving(false);
    }, 450);
    return () => clearTimeout(timer);
  }, [prescribedMeds]);

  // Check for prescription draft on load
  useEffect(() => {
    const draft = localStorage.getItem("aegis_rx_draft");
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        if (parsed.length > 0) {
          setRxDraft(parsed);
          setShowRxRecovery(true);
        }
      } catch {}
    }
  }, []);

  // Filters & Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTabFilter, setActiveTabFilter] = useState("Waiting"); // Default to Active waiting list

  // Chart hover interaction
  const [hoveredDay, setHoveredDay] = useState<typeof weeklyRevenue[0] | null>(null);
  const [hoveredReturn, setHoveredReturn] = useState<typeof returnRates[0] | null>(null);
  const [hoveredHeatmap, setHoveredHeatmap] = useState<typeof heatmapSlots[0] | null>(null);

  // Toast banner
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Receptionist GST Invoice database tracker
  const [billsList, setBillsList] = useState<any[]>([]);

  const triggerBanner = (message: string) => {
    setBannerMessage(message);
    setTimeout(() => {
      setBannerMessage(null);
    }, 4000);
  };

  const refreshBillsList = () => {
    db.bills.list(clinicId).then(list => {
      setBillsList(list);
    }).catch(err => console.error("Error loading bills list:", err));
  };

  // Load bills list on mount
  useEffect(() => {
    refreshBillsList();
  }, [stats.revenue, clinicId]);

  // Quick mark paid for pending bills
  const clearBillBalance = async (bill: any) => {
    if (clearBillSubmittingRef.current) return;
    clearBillSubmittingRef.current = true;
    const updatedTotal = bill.grandTotal || bill.grand_total || bill.subtotal || 450;
    const invNo = bill.invoiceNo || bill.invoice_no;
    
    try {
      await db.bills.updateStatus(clinicId, invNo, "Paid", updatedTotal, 0);
      setStats((prev) => ({ ...prev, revenue: prev.revenue + (bill.balanceDue || bill.balance_due || 0) }));
      triggerBanner(`Payment received! Invoice ${invNo} updated to Paid.`);
      refreshBillsList();
      window.dispatchEvent(new Event("aegis_data_synced"));
    } catch (e) {
      console.error(e);
    } finally {
      clearBillSubmittingRef.current = false;
    }
  };

  // Recall patient in queue
  const recallPatient = (id: string) => {
    setQueue((prev) =>
      prev.map((p) => (p.id === id ? { ...p, recalledCount: (p.recalledCount || 0) + 1 } : p))
    );
    // Find patient name for chimes notice
    const patientName = queue.find(p => p.id === id)?.name || "Patient";
    triggerBanner(`⚠️ Recalling ${patientName} to OPD room. Loudspeaker alert dispatched.`);
  };

  // Skip Patient in queue
  const skipPatient = (id: string) => {
    setQueue((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "Skipped" } : p))
    );
    const patientName = queue.find(p => p.id === id)?.name || "Patient";
    triggerBanner(`Skipped ${patientName}. Moved to Skipped tab.`);
  };

  // Promote to emergency slot (bypasses queue)
  const promoteToEmergency = (id: string) => {
    setQueue((prev) => {
      const list = prev.map((p) =>
        p.id === id
          ? { ...p, urgency: "Critical", status: "Waiting", wait: "1 Min" }
          : p
      );
      // Sort critical waiting patients to the top
      const criticals = list.filter((p) => p.urgency === "Critical" && p.status === "Waiting");
      const others = list.filter((p) => !(p.urgency === "Critical" && p.status === "Waiting"));
      return [...criticals, ...others];
    });
    const patientName = queue.find(p => p.id === id)?.name || "Patient";
    triggerBanner(`🚨 Promoted ${patientName} to Emergency! Bypassed waiting line.`);
  };

  // Reassign patient to doctor
  const reassignDoctor = (id: string, docName: string) => {
    setQueue((prev) =>
      prev.map((p) => (p.id === id ? { ...p, doctor: docName } : p))
    );
    triggerBanner(`Reassigned patient slot to ${docName}.`);
  };

  // One-click next waiting patient token progression
  const callNextPatientInQueue = () => {
    const nextWaiting = queue.find((p) => p.status === "Waiting");
    if (nextWaiting) {
      callPatientToDesk(nextWaiting);
    } else {
      triggerBanner("No waiting patients in the lobby queue.");
    }
  };

  // Event Handlers for modal successes
  const handleAddPatientSuccess = (newPatient: any) => {
    setQueue((prev) => {
      if (prev.some((p) => p.id === newPatient.id)) {
        // Patient is already checked in, don't duplicate
        triggerBanner(`${newPatient.name} is already checked in the lobby!`);
        return prev;
      }
      return [
        {
          id: newPatient.id,
          token: `#0${prev.length + 1}`,
          name: newPatient.name,
          age: newPatient.age,
          gender: newPatient.gender,
          doctor: "Dr. Sarah Connor",
          time: newPatient.time,
          status: "Waiting",
          urgency: "Routine",
          wait: "12 Mins",
          payment: "Pending",
          whatsapp: false,
          phone: newPatient.phone || "+91 99999 88888",
          allergy: newPatient.allergies || "None",
          dues: "₹0",
          recalledCount: 0,
        },
        ...prev,
      ];
    });
    setStats((prev) => ({ ...prev, totalPatients: prev.totalPatients + 1, todayAppointments: prev.todayAppointments + 1 }));
    setActivities((prev) => [
      { id: Date.now(), time: "Just Now", desc: `Patient ${newPatient.name} checked in (Token generated)`, user: "Receptionist Anjali" },
      ...prev,
    ]);
    triggerBanner(`Patient ${newPatient.name} successfully registered and checked in!`);
  };

  const handleBookAppointmentSuccess = (newApp: any) => {
    const todayStr = new Date().toISOString().split("T")[0];
    const isToday = newApp.date === todayStr;

    if (isToday) {
      setStats((prev) => ({ ...prev, todayAppointments: prev.todayAppointments + 1 }));
      setQueue((prev) => [
        {
          id: newApp.id,
          token: `#0${prev.length + 1}`,
          name: newApp.patientName,
          age: "38 Yrs",
          gender: "Female",
          doctor: newApp.doctor,
          time: newApp.time,
          status: "Waiting",
          urgency: "Routine",
          wait: "25 Mins",
          payment: "Pending",
          whatsapp: false,
          phone: "+91 88888 77777",
          allergy: "None",
          dues: "₹0",
          recalledCount: 0,
        },
        ...prev,
      ]);
    }
    setActivities((prev) => [
      { id: Date.now(), time: "Just Now", desc: `Appt checked-in for ${newApp.patientName}`, user: "Receptionist Anjali" },
      ...prev,
    ]);
    triggerBanner(`Appointment checked-in for ${newApp.patientName} at ${newApp.time}.`);
  };

  const handleStartConsultationSuccess = async (session: any) => {
    // 1. Update status to In Consultation in queue locally
    setQueue((prev) =>
      prev.map((p) => (p.id === session.patientId ? { ...p, status: "In Consultation" } : p))
    );

    // Sync active patient card to called patient
    const matched = queue.find((p) => p.id === session.patientId);
    if (matched) {
      setActivePatient({ ...matched, status: "In Consultation" });
    }

    setActivities((prev) => [
      { id: Date.now(), time: "Just Now", desc: `OPD Consultation session active: ${session.patientName}`, user: "Dr. Connor" },
      ...prev,
    ]);

    // 2. Persist appointment state to database if appointmentId is present
    if (matched && matched.appointmentId) {
      try {
        await db.appointments.update(clinicId, matched.appointmentId, { status: "In Consultation" });
      } catch (err) {
        console.error("Failed to update appointment status on start consultation:", err);
      }
    }

    // 3. Persist vitals and diagnosis/condition to database
    try {
      const vitalsPayload = {
        bp: session.vitals.bp || "120/80 mmHg",
        spo2: session.vitals.spo2 || "98%",
        temp: session.vitals.temp || "98.6 °F",
        pulse: session.vitals.hr || "72 bpm"
      };
      await db.patients.update(clinicId, session.patientId, {
        condition: session.diagnosis || "General Checkup",
        vitals: vitalsPayload
      });
    } catch (err) {
      console.error("Failed to save vitals in database:", err);
    }

    triggerBanner(`Consultation session started with ${session.patientName}. Vitals logged.`);
    window.dispatchEvent(new Event("aegis_data_synced"));
  };

  const handleCreateBillSuccess = (bill: any) => {
    if (bill.status === "Paid") {
      setStats((prev) => ({ ...prev, revenue: prev.revenue + parseFloat(bill.total) }));
    }
    setQueue((prev) =>
      prev.map((p) => (p.name === bill.patientName ? { ...p, status: "Completed", payment: bill.status } : p))
    );
    setActivities((prev) => [
      { id: Date.now(), time: "Just Now", desc: `GST Invoice generated for ${bill.patientName} (₹${bill.total})`, user: "Billing Desk" },
      ...prev,
    ]);
    triggerBanner(`Invoice ${bill.invoiceNo} successfully dispatched & logged (₹${bill.total}).`);
    refreshBillsList();
  };

  const updateQueueStatus = async (id: string, newStatus: string) => {
    if (queueStatusSubmittingRef.current) return;
    queueStatusSubmittingRef.current = true;
    const matched = queue.find((p) => p.id === id);
    try {
      if (matched && matched.appointmentId) {
        await db.appointments.update(clinicId, matched.appointmentId, { status: newStatus });
      }

      setQueue((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
      );
      // Sync active patient card if matches
      if (activePatient.id === id) {
        setActivePatient((prev) => ({ ...prev, status: newStatus }));
      }
      setActivities((prev) => [
        { id: Date.now(), time: "Just Now", desc: `OPD Queue status updated to ${newStatus}`, user: "EHR Controller" },
        ...prev,
      ]);
      triggerBanner(`Patient status updated to ${newStatus}.`);
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error("Failed to update appointment status in database:", err);
    } finally {
      queueStatusSubmittingRef.current = false;
    }
  };

  const toggleWhatsappStatus = (id: string, name: string) => {
    setQueue((prev) =>
      prev.map((p) => (p.id === id ? { ...p, whatsapp: !p.whatsapp } : p))
    );
    setActivities((prev) => [
      { id: Date.now(), time: "Just Now", desc: `WhatsApp alert sent to ${name}`, user: "System Automator" },
      ...prev,
    ]);
    triggerBanner(`WhatsApp reminder alert sent to ${name}.`);
  };

  // Precompute stats to avoid redundant filtering on re-render
  const lobbyStats = useMemo(() => {
    return {
      waitingCount: queue.filter((p) => p.status === "Waiting").length,
      consultingCount: queue.filter((p) => p.status === "In Consultation").length,
      activeQueueForModal: queue.filter((p) => p.status === "Checked In" || p.status === "Waiting"),
    };
  }, [queue]);

  // Perform client-side search and tab filtering with useMemo
  const filteredQueue = useMemo(() => {
    const targetDoc = role === "doctor" ? user?.name : "All";
    
    return queue.filter((patient) => {
      // Filter by doctor if role is doctor
      if (targetDoc !== "All" && patient.doctor !== targetDoc) return false;

      const matchesSearch =
        patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        patient.token.toLowerCase().includes(searchQuery.toLowerCase());

      if (activeTabFilter === "All") return matchesSearch;
      if (activeTabFilter === "Waiting") return matchesSearch && (patient.status === "Waiting" || patient.status === "In Consultation");
      if (activeTabFilter === "Skipped") return matchesSearch && patient.status === "Skipped";
      if (activeTabFilter === "Completed") return matchesSearch && patient.status === "Completed";
      return matchesSearch;
    });
  }, [queue, searchQuery, activeTabFilter, role, user]);

  // Call patient to Doctor Desk Consultation Card
  const callPatientToDesk = (pt: any) => {
    setActivePatient(pt);
    updateQueueStatus(pt.id, "In Consultation");
    triggerBanner(`Called patient ${pt.name} to the active OPD consulting desk.`);
  };

  // Medicine Prescription builder handlers
  const addPrescribedMed = () => {
    if (!newMedName.trim()) return;
    setPrescribedMeds((prev) => [
      ...prev,
      { name: newMedName, dose: newMedDose, timing: newMedTiming, duration: newMedDuration }
    ]);
    setNewMedName("");
    triggerBanner("Added medication to active Rx draft.");
  };

  const removePrescribedMed = (index: number) => {
    setPrescribedMeds((prev) => prev.filter((_, i) => i !== index));
  };

  // Prescription Quick Templates / Packs
  const applyFeverPack = () => {
    setPrescribedMeds([
      { name: "Tab. Paracetamol 650mg (Dolo)", dose: "1-0-1", timing: "After Meal", duration: "5 Days" },
      { name: "Cap. Pantocid 40mg", dose: "1-0-0", timing: "Before Meal", duration: "5 Days" }
    ]);
    triggerBanner("Fever Pack templates applied to digital Rx pad.");
  };

  const applyCoughPack = () => {
    setPrescribedMeds([
      { name: "Syr. Ascoril LS (10ml)", dose: "1-1-1", timing: "After Meal", duration: "5 Days" },
      { name: "Tab. Montair LC", dose: "0-0-1", timing: "After Meal", duration: "5 Days" }
    ]);
    triggerBanner("Cough & Cold templates applied to digital Rx pad.");
  };

  const applyBPFollowUpPack = () => {
    setPrescribedMeds([
      { name: "Tab. Telma 40mg", dose: "1-0-0", timing: "Before Meal", duration: "30 Days" }
    ]);
    triggerBanner("Hypertension BP Follow-up pack applied.");
  };

  const repeatLastMedicines = () => {
    setPrescribedMeds([
      { name: "Tab. Paracetamol 650mg (Dolo)", dose: "1-0-1", timing: "After Meal", duration: "5 Days" },
      { name: "Cap. Pantocid 40mg", dose: "1-0-0", timing: "Before Meal", duration: "5 Days" }
    ]);
    triggerBanner("Duplicated last session prescriptions on current Rx pad.");
  };

  // Receptionist Quick Operations
  const printTokenShortcut = (name: string, token: string) => {
    triggerBanner(`Printed OPD Token Ticket [${token}] for patient ${name}.`);
  };

  const collectUPIReceipt = (name: string) => {
    setStats((prev) => ({ ...prev, revenue: prev.revenue + 450 }));
    setActivities((prev) => [
      { id: Date.now(), time: "Just Now", desc: `UPI Payment ₹450 collected for ${name}`, user: "Billing Desk" },
      ...prev,
    ]);
    triggerBanner(`UPI collection of ₹450 cleared for ${name} via GPay.`);
  };

  const triggerPrescriptionNotice = () => {
    triggerBanner("Digital Rx Draft dispatched to Pharmacy desk & saved.");
  };

  const triggerBulkWhatsappOutreach = () => {
    triggerBanner("WhatsApp notifications & queue alerts dispatched to all pending patient contacts.");
  };


  const pendingPaymentsCount = useMemo(() => {
    return billsList.filter(b => b.status === "Pending" || b.status === "Partial").length;
  }, [billsList]);

  const completedCount = useMemo(() => {
    return queue.filter((p) => p.status === "Completed").length;
  }, [queue]);

  return (
    <div className="space-y-6 pb-16 relative select-none">
      {/* Background Floating Medical Particles */}
      <div className="bg-orb-teal top-[10%] left-[5%]" />
      <div className="bg-orb-mint top-[50%] right-[5%]" />
      <div className="absolute top-[25%] right-[10%] w-3 h-3 rounded-full bg-primary/20 blur-[1px] animate-particle-1 pointer-events-none" />
      <div className="absolute bottom-[20%] left-[15%] w-4 h-4 bg-secondary/20 blur-[1px] animate-particle-2 pointer-events-none" />

      {/* Live OPD status strip at the top */}
      {isOffline && (
        <div className="w-full bg-amber-500 border border-amber-400 text-white px-4 py-3 rounded-[16px] text-[11px] font-bold flex items-center justify-between shadow-lg shadow-amber-500/10 animate-pulse select-none">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4.5 h-4.5" />
            <span>Aegis Cloud Sync Paused: Offline mode simulation active. Local changes will queue and sync when connection is restored.</span>
          </span>
          <button 
            type="button"
            onClick={() => {
              setIsOffline(false);
              triggerBanner("Connection restored! All queued database records synced with cloud server.");
            }}
            className="px-3 py-1 bg-white text-slate-900 rounded-[8px] hover:bg-slate-100 transition-colors uppercase tracking-wider text-[9px] font-black"
          >
            Retry Sync
          </button>
        </div>
      )}


      {/* 3 Primary Metrics Grid */}
      {(role === "receptionist" || role === "admin") && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 select-none">
          {/* Receptionist Metric 1: Today Patients */}
          <div className="glass-card p-5 rounded-[20px] flex flex-col justify-between h-[125px] bg-white border border-slate-200/60 shadow-sm">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Today Patients</span>
                <span className="text-[26px] font-black text-text-main leading-none mt-1 block">
                  {stats.todayAppointments} Bookings
                </span>
              </div>
              <div className="w-10 h-10 bg-primary/10 rounded-[12px] flex items-center justify-center text-primary">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="text-[10px] text-text-muted font-semibold border-t border-slate-100 pt-2 flex justify-between items-center">
              <span>Total registered clinic profiles</span>
              <span className="text-primary font-bold">{stats.totalPatients} Profiles</span>
            </div>
          </div>

          {/* Receptionist Metric 2: Waiting Queue */}
          <div className="glass-card p-5 rounded-[20px] flex flex-col justify-between h-[125px] bg-white border border-slate-200/60 shadow-sm">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[10px] text-warning font-black uppercase tracking-wider block">Waiting Queue</span>
                <span className="text-[26px] font-black text-text-main leading-none mt-1 block">
                  {lobbyStats.waitingCount} Patients
                </span>
              </div>
              <div className="w-10 h-10 bg-warning/10 rounded-[12px] flex items-center justify-center text-warning">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="text-[10px] text-text-muted font-semibold border-t border-slate-100 pt-2 flex justify-between items-center">
              <span>Avg wait index in lobby</span>
              <span className="text-warning font-bold">
                {lobbyStats.waitingCount > 0 ? `${Math.round(lobbyStats.waitingCount * 8.5)} Mins` : "0 Mins"}
              </span>
            </div>
          </div>

          {/* Receptionist Metric 3: Pending Payments */}
          <div className="glass-card p-5 rounded-[20px] flex flex-col justify-between h-[125px] bg-white border border-slate-200/60 shadow-sm">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[10px] text-danger font-black uppercase tracking-wider block">Pending Payments</span>
                <span className="text-[26px] font-black text-danger leading-none mt-1 block">
                  {pendingPaymentsCount} Invoices
                </span>
              </div>
              <div className="w-10 h-10 bg-danger/10 rounded-[12px] flex items-center justify-center text-danger">
                <Receipt className="w-5 h-5" />
              </div>
            </div>
            <div className="text-[10px] text-text-muted font-semibold border-t border-slate-100 pt-2 flex justify-between items-center">
              <span>Today's collected revenue</span>
              <span className="text-success font-black">₹{stats.revenue.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      )}

      {/* Role-Based Actions Grid */}
      <div className={`grid gap-4 select-none ${role === "doctor" ? "grid-cols-2 max-w-2xl animate-in fade-in duration-200" : "grid-cols-2 lg:grid-cols-4"}`}>
        {role === "doctor" ? (
          <>
            {/* Doctor Action 1: Start Consultation */}
            <button
              onClick={() => setStartConsultationOpen(true)}
              className="p-5 bg-white border border-slate-200/80 rounded-[20px] hover:border-primary/40 hover:bg-primary/5 text-left flex flex-col justify-between h-[120px] transition-all shadow-sm focus:outline-none group"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-[12px] flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[13px] font-extrabold text-slate-800 block">Start Consultation</span>
                <span className="text-[10.5px] text-text-muted font-medium block mt-0.5">Start clinical session</span>
              </div>
            </button>

            {/* Doctor Action 2: Reports Shortcut */}
            <Link
              href="/reports"
              className="p-5 bg-white border border-slate-200/80 rounded-[20px] hover:border-primary/40 hover:bg-primary/5 text-left flex flex-col justify-between h-[120px] transition-all shadow-sm group"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-[12px] flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[13px] font-extrabold text-slate-800 block">Reports Shortcut</span>
                <span className="text-[10.5px] text-text-muted font-medium block mt-0.5">Pathology & ECG reports</span>
              </div>
            </Link>
          </>
        ) : (
          <>
            {/* Receptionist Action 1: Add Patient */}
            <button
              onClick={() => setAddPatientOpen(true)}
              className="p-5 bg-white border border-slate-200/80 rounded-[20px] hover:border-primary/40 hover:bg-primary/5 text-left flex flex-col justify-between h-[120px] transition-all shadow-sm focus:outline-none group"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-[12px] flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[13px] font-extrabold text-slate-800 block">Add Patient</span>
                <span className="text-[10.5px] text-text-muted font-medium block mt-0.5">Register walk-in token</span>
              </div>
            </button>

            {/* Receptionist Action 2: Search Patient */}
            <Link
              href="/patients"
              className="p-5 bg-white border border-slate-200/80 rounded-[20px] hover:border-primary/40 hover:bg-primary/5 text-left flex flex-col justify-between h-[120px] transition-all shadow-sm group"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-[12px] flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                <Search className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[13px] font-extrabold text-slate-800 block">Search Patient</span>
                <span className="text-[10.5px] text-text-muted font-medium block mt-0.5">Lookup medical files</span>
              </div>
            </Link>

            {/* Receptionist Action 3: Open Queue */}
            <button
              onClick={() => {
                const el = document.getElementById("lobby-queue-container");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="p-5 bg-white border border-slate-200/80 rounded-[20px] hover:border-primary/40 hover:bg-primary/5 text-left flex flex-col justify-between h-[120px] transition-all shadow-sm focus:outline-none group"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-[12px] flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[13px] font-extrabold text-slate-800 block">Open Queue</span>
                <span className="text-[10.5px] text-text-muted font-medium block mt-0.5">Manage live token flow</span>
              </div>
            </button>

            {/* Receptionist Action 4: Generate Bill */}
            <button
              onClick={() => setCreateBillOpen(true)}
              className="p-5 bg-white border border-slate-200/80 rounded-[20px] hover:border-primary/40 hover:bg-primary/5 text-left flex flex-col justify-between h-[120px] transition-all shadow-sm focus:outline-none group"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-[12px] flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[13px] font-extrabold text-slate-800 block">Generate Bill</span>
                <span className="text-[10.5px] text-text-muted font-medium block mt-0.5">UPI and pharmacy billing</span>
              </div>
            </button>
          </>
        )}
      </div>

      {queue.length === 0 ? (
        <GuidedEmptyState 
          clinicId={clinicId}
          onAddPatient={() => setAddPatientOpen(true)}
          onOpenWizard={() => setQuickSetupOpen(true)}
        />
      ) : (
        <div id="lobby-queue-container" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Area (Lobby Queue or GST Billings) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Live OPD Queue Table for Doctor & Receptionist */}
            <div className="glass-card rounded-[20px] overflow-hidden flex flex-col justify-between relative bg-white border border-slate-200/60 shadow-sm">
              <div className="p-5 border-b border-slate-200/40 bg-white/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-[14.5px] font-extrabold text-text-main uppercase tracking-wider">
                    {role === "doctor" ? "Your Patients Queue" : "Lobby & Token Queue"}
                  </h3>
                  <p className="text-[11.5px] text-text-muted mt-0.5">
                    {role === "doctor"
                      ? "Manage your active waiting list, call tokens in order, or log completed checkouts."
                      : "Manage live token flow, emergency promotion, doctor reassignments, and skipped slots."}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3 border-b border-slate-200/30 flex flex-col sm:flex-row justify-between gap-3 items-center">
                <div className="relative w-full max-w-[240px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name/token..."
                    className="w-full h-8.5 pl-9 pr-3 bg-white border border-slate-200 rounded-[10px] text-[11.5px] focus:outline-none"
                  />
                </div>
                <div className="flex gap-1 flex-wrap">
                  {["Waiting", "Skipped", "Completed", "All"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTabFilter(tab)}
                      className={`px-3 py-1 text-[10.5px] font-bold rounded-lg focus:outline-none transition-all ${
                        activeTabFilter === tab
                          ? "bg-primary text-white shadow-sm"
                          : "bg-white text-text-sub border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {tab === "Waiting" ? "Active Wait" : tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                {filteredQueue.length === 0 ? (
                  <div className="p-8 text-center text-[12px] text-text-muted font-bold">
                    No patients in this queue segment.
                  </div>
                ) : (
                  filteredQueue.map((patient, idx) => {
                    const isPriorPatient = patient.id === "PT-4829" || patient.id === "PT-9021" || patient.id === "PT-7718";
                    
                    return (
                      <div
                        key={patient.id || `q-${idx}`}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 hover:bg-slate-50/60 transition-colors border-l-[4px] ${
                          patient.urgency === "Critical" ? "border-l-danger bg-danger/5" : "border-l-primary"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center font-bold text-[12px] text-text-main shadow-inner">
                            {patient.token}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="text-[12.5px] font-extrabold text-text-main">{patient.name}</h4>
                              {patient.urgency === "Critical" && (
                                <span className="px-1.5 py-0.5 bg-danger text-white text-[8px] font-black rounded uppercase tracking-wider">Emergency</span>
                              )}
                              {isPriorPatient && (
                                <span className="px-1.5 py-0.5 bg-primary/10 text-primary border border-primary/20 text-[8px] font-black rounded uppercase tracking-wider">Returning</span>
                              )}
                              {patient.recalledCount > 0 && (
                                <span className="px-1.5 py-0.5 bg-warning/10 text-warning border border-warning/20 text-[8px] font-black rounded uppercase tracking-wider animate-pulse">Called x{patient.recalledCount}</span>
                              )}
                            </div>
                            <p className="text-[9.5px] text-text-muted mt-0.5">
                              ID: {patient.id} • {patient.age} • {patient.gender} • Mob: {patient.phone}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[9.5px]">
                              <span className="px-1.5 py-0.5 bg-slate-100 border border-slate-200/50 text-text-sub font-bold rounded">
                                Arr: {patient.time}
                              </span>
                              <span className="px-1.5 py-0.5 bg-slate-100 border border-slate-200/50 text-text-sub font-bold rounded">
                                Wait: {patient.wait}
                              </span>
                              <span className={`px-1.5 py-0.5 text-[9px] font-black rounded uppercase tracking-wider ${
                                patient.status === "Waiting"
                                  ? "bg-warning/15 text-warning border border-warning/25"
                                  : patient.status === "In Consultation"
                                  ? "bg-primary/15 text-primary border border-primary/25 animate-pulse"
                                  : patient.status === "Completed"
                                  ? "bg-success/15 text-success border border-success/25"
                                  : "bg-slate-150 text-text-muted"
                              }`}>
                                {patient.status}
                              </span>
                            </div>
                            
                            {/* Inline Doctor Reassign */}
                            <div className="flex items-center gap-1 mt-1.5 text-[9.5px]">
                              <span className="text-text-muted">Doc:</span>
                              <select
                                value={patient.doctor}
                                onChange={(e) => reassignDoctor(patient.id, e.target.value)}
                                disabled={role === "doctor"}
                                className={`bg-transparent border-none text-primary font-bold focus:outline-none p-0 cursor-pointer text-[9.5px] ${
                                  role === "doctor" ? "opacity-75 cursor-not-allowed pointer-events-none" : ""
                                }`}
                              >
                                <option value="Dr. Sarah Connor">Dr. Connor</option>
                                <option value="Dr. Shaun Murphy">Dr. Murphy</option>
                                <option value="Dr. Gregory House">Dr. House</option>
                                <option value="Dr. Meredith Grey">Dr. Grey</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 mt-3 sm:mt-0 justify-end flex-wrap">
                          {patient.status === "Waiting" && (
                            <>
                              <button
                                onClick={() => promoteToEmergency(patient.id)}
                                className="p-1 rounded bg-slate-100 hover:bg-danger/10 text-text-sub hover:text-danger border border-slate-200 hover:border-danger/30 transition-colors"
                                title="Promote to Emergency"
                              >
                                🚨
                              </button>
                              <button
                                onClick={() => skipPatient(patient.id)}
                                className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-text-sub border border-slate-200 transition-colors"
                                title="Skip Patient Slot"
                              >
                                ↪️
                              </button>
                              <button
                                onClick={() => recallPatient(patient.id)}
                                className="p-1 rounded bg-slate-100 hover:bg-warning/10 text-text-sub hover:text-warning border border-slate-200 hover:border-warning/30 transition-colors"
                                title="Recall Announcement"
                              >
                                🔊
                              </button>
                              <button
                                onClick={() => callPatientToDesk(patient)}
                                className="h-8 px-3 text-[10.5px] font-black text-white bg-primary rounded-[10px] hover:shadow transition-all"
                              >
                                Call Patient
                              </button>
                            </>
                          )}
                          {patient.status === "In Consultation" && (
                            <button
                              onClick={() => updateQueueStatus(patient.id, "Completed")}
                              className="h-8 px-3 text-[10.5px] font-black text-white bg-success rounded-[10px] hover:shadow transition-all animate-pulse"
                            >
                              Checkout Patient
                            </button>
                          )}
                          {patient.status === "Skipped" && (
                            <button
                              onClick={() => updateQueueStatus(patient.id, "Waiting")}
                              className="h-8 px-2.5 text-[10.5px] font-black text-primary bg-primary/10 border border-primary/20 rounded-[10px]"
                            >
                              Restore Queue
                            </button>
                          )}
                          {patient.status === "Completed" && (
                            <span className="text-[10px] text-success font-extrabold bg-success/5 border border-success/15 px-2 py-0.5 rounded">✓ Finished</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar (Unpaid Invoices or Activity Logs) */}
          <div className="space-y-6">
            {role === "doctor" ? (
              /* Recent Patients for Doctor/Admin */
              <div className="glass-card rounded-[20px] p-5 relative overflow-hidden bg-white border border-slate-200/60 shadow-sm animate-in fade-in duration-200">
                <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-2">
                  <Users className="w-4.5 h-4.5 text-primary" />
                  <h3 className="text-[13px] font-extrabold text-text-main uppercase tracking-wider">Recent Patients</h3>
                </div>
                <div className="space-y-3 max-h-[260px] overflow-y-auto">
                  {recentPatients.length === 0 ? (
                    <p className="text-[11px] text-text-muted italic text-center py-6 font-semibold">No recent patients seen today.</p>
                  ) : (
                    recentPatients.map((p, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border border-slate-200/60 rounded-[12px] text-[11px] font-bold text-text-sub space-y-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-extrabold text-text-main block">{p.name} • {p.age}</span>
                            <span className="text-[9px] text-primary uppercase mt-0.5 block">{p.condition}</span>
                          </div>
                          <span className="text-[9.5px] text-text-muted font-normal">
                            {p.date}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              /* Payment Pending Collections for Receptionist/Staff */
              <div className="glass-card rounded-[20px] p-5 relative overflow-hidden bg-white border border-slate-200/60 shadow-sm">
                <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-2">
                  <FileSpreadsheet className="w-4.5 h-4.5 text-danger" />
                  <h3 className="text-[13px] font-extrabold text-text-main uppercase tracking-wider">Unpaid / Pending Invoices</h3>
                </div>
                <div className="space-y-2.5 max-h-[260px] overflow-y-auto">
                  {billsList.filter(b => b.status === "Pending" || b.status === "Partial").length === 0 ? (
                    <p className="text-[11px] text-text-muted italic text-center py-6 font-semibold">No pending collections found today.</p>
                  ) : (
                    billsList.filter(b => b.status === "Pending" || b.status === "Partial").map((bill) => (
                      <div key={bill.invoiceNo || bill.invoice_no} className="p-3 bg-slate-50 border border-slate-200/60 rounded-[12px] text-[11px] font-bold text-text-sub space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-extrabold text-text-main block">{bill.patientName}</span>
                            <span className="text-[9px] text-text-muted uppercase mt-0.5 block">{bill.invoiceNo || bill.invoice_no} • {bill.paymentMode || bill.payment_mode}</span>
                          </div>
                          <span className="px-2 py-0.5 bg-danger/10 text-danger border border-danger/15 rounded text-[9.5px] font-black">
                            Due: ₹{bill.balanceDue || bill.balance_due}
                          </span>
                        </div>
                        <div className="flex justify-between items-center border-t border-slate-200/40 pt-2 mt-1">
                          <span className="text-[9px] text-text-muted font-bold">One-click reminder</span>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => triggerBanner(`WhatsApp link sent to ${bill.patientName}: Please clear invoice ${bill.invoiceNo || bill.invoice_no} balance of ₹${bill.balanceDue || bill.balance_due}.`)}
                              className="px-2 py-1 border border-success/30 hover:bg-success/5 text-success text-[9.5px] font-black rounded-md flex items-center gap-1 focus:outline-none"
                            >
                              <MessageSquare className="w-3 h-3" /> Remind
                            </button>
                            <button
                              onClick={() => clearBillBalance(bill)}
                              className="px-2.5 py-1 bg-success hover:bg-success/90 text-white text-[9.5px] font-black rounded-md flex items-center gap-0.5 focus:outline-none"
                            >
                              ✓ Collect
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Add Patient Modal */}
      <AddPatientModal
        isOpen={addPatientOpen}
        onClose={() => setAddPatientOpen(false)}
        onSuccess={handleAddPatientSuccess}
      />

      {/* Book Appointment Modal */}
      <BookAppointmentModal
        isOpen={bookAppointmentOpen}
        onClose={() => setBookAppointmentOpen(false)}
        onSuccess={handleBookAppointmentSuccess}
      />

      {/* Start Consultation Modal */}
      <StartConsultationModal
        isOpen={startConsultationOpen}
        onClose={() => setStartConsultationOpen(false)}
        onSuccess={handleStartConsultationSuccess}
        activeQueue={lobbyStats.activeQueueForModal}
      />

      {/* Create Bill Modal */}
      <CreateBillModal
        isOpen={createBillOpen}
        onClose={() => setCreateBillOpen(false)}
        onSuccess={handleCreateBillSuccess}
      />

      {/* QUICK SETUP WIZARD DRAWER */}
      {quickSetupOpen && (
        <div className="fixed inset-0 bg-slate-900/25 backdrop-blur-[2px] z-50 flex justify-end animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="p-5 bg-slate-50 border-b border-slate-100 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                <div>
                  <h4 className="text-[13px] font-black text-slate-905 uppercase tracking-wider">Aegis Setup Wizard</h4>
                  <span className="text-[9px] text-primary font-black uppercase tracking-widest leading-none block mt-0.5">Quick OPD Adjustments</span>
                </div>
              </div>
              <button 
                onClick={() => setQuickSetupOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 flex-1 overflow-y-auto space-y-5 text-[11px] font-bold text-text-sub">
              <p className="text-[10.5px] text-text-muted font-semibold leading-relaxed font-sans">
                Quickly customize your consultation fee, hours, and branding color accents in a single view without going to settings.
              </p>

              {/* consultation fee */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted uppercase">Primary Doctor Consultation Fee (₹)</label>
                <input
                  type="number"
                  value={wizardFee}
                  onChange={(e) => setWizardFee(parseInt(e.target.value) || 0)}
                  className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] font-extrabold text-text-main focus:outline-none"
                />
              </div>

              {/* timings */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted uppercase">Daily OPD Consultation Hours</label>
                <input
                  type="text"
                  value={wizardTimings}
                  onChange={(e) => setWizardTimings(e.target.value)}
                  className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[11.5px] text-text-main focus:outline-none"
                  placeholder="e.g. 10:00 AM - 02:00 PM"
                />
              </div>

              {/* Accent Color selection */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted uppercase">Clinic Branding Accent Theme</label>
                <select
                  value={wizardColor}
                  onChange={(e) => setWizardColor(e.target.value)}
                  className="w-full h-9 px-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] focus:outline-none cursor-pointer"
                >
                  <option value="Teal">Mint Teal (#14B8A6)</option>
                  <option value="Blue">Sky Blue (#0EA5E9)</option>
                  <option value="Emerald">Forest Emerald (#10B981)</option>
                  <option value="Violet">Royal Violet (#8B5CF6)</option>
                </select>
              </div>

              {/* Rx Prescriptions default pack info */}
              <div className="bg-slate-50 border border-slate-200 rounded-[16px] p-3 space-y-2">
                <span className="block text-[9.5px] text-text-muted uppercase font-black">Predefined Rx Pack Templates</span>
                <p className="text-[9.5px] text-text-muted font-semibold leading-relaxed">
                  Prescription pads will auto-suggest Fever, Cough, and BP follow-up templates matching standard clinical protocols.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2 shrink-0">
              <button
                onClick={() => setQuickSetupOpen(false)}
                className="flex-1 py-2 border border-slate-200 text-slate-650 hover:bg-slate-100 text-[11px] font-bold rounded-[10px]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveWizard}
                className="flex-1 py-2 bg-primary text-white text-[11px] font-bold rounded-[10px] hover:bg-primary/95 shadow"
              >
                Apply Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
