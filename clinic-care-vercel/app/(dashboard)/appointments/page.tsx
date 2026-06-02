"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { db, DBAppointment, DBFollowup, DBWhatsAppLog, DBPatient } from "@/lib/db";
import {
  Calendar as CalendarIcon,
  Plus,
  Users,
  Search,
  Printer,
  Download,
  MessageSquare,
  X,
  FileText,
  User,
  Activity,
  CheckCircle,
  Clock,
  Heart,
  TrendingUp,
  AlertCircle,
  Check,
  ChevronRight,
  Tv,
  Users2,
  Bell,
  Sparkles,
  Smartphone,
  ShieldCheck,
  ActivitySquare,
  CreditCard,
  Volume2,
  Trash2,
  CalendarDays,
  Settings2,
  AlertTriangle,
  Send,
  Eye,
  RefreshCw
} from "lucide-react";

// Mock Fallback Doctors List (for UI styling references and select dropdowns)
const doctorRoster = [
  { name: "Dr. Sarah Connor", specialty: "Cardiology", room: "OPD Room 1" },
  { name: "Dr. Shaun Murphy", specialty: "Pediatrics", room: "OPD Room 2" },
  { name: "Dr. Gregory House", specialty: "Internal Med", room: "OPD Room 3" },
  { name: "Dr. Meredith Grey", specialty: "Gynecology", room: "OPD Room 4" }
];

export default function AppointmentsPage() {
  const { user } = useAuth();
  
  // Tab control
  const [activeTab, setActiveTab] = useState<"queue" | "calendar" | "followup" | "availability" | "whatsapp">("queue");
  
  // Data States
  const [appointments, setAppointments] = useState<DBAppointment[]>([]);
  const [patients, setPatients] = useState<DBPatient[]>([]);
  const [followups, setFollowups] = useState<DBFollowup[]>([]);
  const [whatsappLogs, setWhatsappLogs] = useState<DBWhatsAppLog[]>([]);
  const [availability, setAvailability] = useState<any[]>([]);
  
  // Loader & Banners
  const [isLoading, setIsLoading] = useState(true);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [queueFilter, setQueueFilter] = useState("All"); // All, Waiting, Serving, Skipped, Emergency
  const [calendarView, setCalendarView] = useState<"today" | "week" | "doctor">("today");
  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState("All");

  // Dialog Toggles
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [tvModeOpen, setTvModeOpen] = useState(false);
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [whatsappPreviewOpen, setWhatsappPreviewOpen] = useState(false);
  
  // Form Variables for Booking
  const [formPatientId, setFormPatientId] = useState("");
  const [formDoctor, setFormDoctor] = useState(doctorRoster[0].name);
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formTime, setFormTime] = useState("10:30 AM");
  const [formVisitType, setFormVisitType] = useState("New Consultation"); // New Consultation, Follow-up, Walk-in, Emergency
  const [formNotes, setFormNotes] = useState("");

  // Target followup rescheduling state
  const [targetFollowupId, setTargetFollowupId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const copaySubmittingRef = useRef(false);
  const saveApptSubmittingRef = useRef(false);
  const walkinSubmittingRef = useRef(false);
  const serveNextSubmittingRef = useRef(false);
  const rescheduleSubmittingRef = useRef(false);

  // Target WhatsApp preview log
  const [previewMsg, setPreviewMsg] = useState("");
  const [previewRecipient, setPreviewRecipient] = useState("");

  const triggerBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 4000);
  };

  // Speak announcement for live lobby calling
  const announceToken = (token: string, name: string, room: string) => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel(); // Cancel any running voice queue
      const tokenSpeechNum = token.replace("#", "").replace(/^0+/, "");
      const msg = new SpeechSynthesisUtterance(`Token number ${tokenSpeechNum}, ${name}, please proceed to ${room}`);
      msg.rate = 0.85;
      msg.pitch = 1.0;
      
      const voices = window.speechSynthesis.getVoices();
      // Try to select an English voice (Indian accent preferred if available)
      const indianVoice = voices.find(v => v.lang.includes("en-IN") || v.lang.includes("en-GB")) || voices.find(v => v.lang.includes("en"));
      if (indianVoice) {
        msg.voice = indianVoice;
      }
      window.speechSynthesis.speak(msg);
    }
  };

  // Load all records from backend database
  const loadData = async () => {
    setIsLoading(true);
    const clinicId = user?.clinic_id || "";
    try {
      const apptList = await db.appointments.list(clinicId);
      const patList = await db.patients.list(clinicId);
      const followList = await db.followups.list(clinicId);
      const wlogs = await db.whatsappLogs.list(clinicId);
      const availList = await db.doctors.listAvailability(clinicId);

      setAppointments(apptList);
      setPatients(patList);
      setFollowups(followList);
      setWhatsappLogs(wlogs);
      setAvailability(availList);

      // Seed select patient form default
      if (patList.length > 0) {
        setFormPatientId(patList[0].patient_id);
      }
    } catch (err) {
      console.error("Load appointments data failed:", err);
      triggerBanner("Error retrieving clinic database records.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    window.addEventListener("aegis_data_synced", loadData);
    window.addEventListener("sync_queue_updated", loadData);

    return () => {
      window.removeEventListener("aegis_data_synced", loadData);
      window.removeEventListener("sync_queue_updated", loadData);
    };
  }, [user]);

  // UPI co-pay collection shortcut
  const handleCollectCoPay = async (apptId: string, name: string) => {
    if (copaySubmittingRef.current) return;
    copaySubmittingRef.current = true;
    const clinicId = user?.clinic_id || "";
    try {
      // Find the appointment details
      const match = appointments.find(a => a.id === apptId);
      if (!match) return;

      // Update appt in DB
      await db.appointments.update(clinicId, apptId, { status: "Checked In" });
      
      // Seed a matching bill in DB
      const invoiceNo = `INV-COP-${Math.floor(1000 + Math.random() * 9000)}`;
      await db.bills.create(clinicId, {
        invoice_no: invoiceNo,
        patient_id: match.patient_id,
        consultation_fee: 300,
        medicine_charge: 0,
        lab_charge: 0,
        procedure_charge: 0,
        discount: 0,
        gst_enabled: true,
        grand_total: 354, // 300 + 18% GST (54)
        paid_amount: 354,
        balance_due: 0,
        status: "Paid",
        payment_mode: "UPI",
        notes: "Lobby queue co-pay collection"
      });

      triggerBanner(`Co-Pay collection completed for ${name}. Invoice ${invoiceNo} logged.`);
      await loadData();
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error(err);
      triggerBanner("Failed to log co-pay invoice.");
    } finally {
      copaySubmittingRef.current = false;
    }
  };

  // Dispatch WhatsApp Simulator
  const handleWhatsAppOutreach = async (type: "Confirmation" | "Token" | "Follow-up" | "Missed", phone: string, name: string, details: any) => {
    const clinicId = user?.clinic_id || "";
    let body = "";
    
    if (type === "Confirmation") {
      body = `Dear ${name}, your Aegis OS appointment is CONFIRMED with ${details.doctor} on ${details.date} at ${details.time}. Status: Paid Co-pay. Reply YES to confirm or CANCEL to reschedule.`;
    } else if (type === "Token") {
      body = `Live OPD Update: Dear ${name}, your Token Number is ${details.token}. Doctor is currently serving. Your estimated wait: ~${details.wait || '12 mins'}. Proceed to lobby.`;
    } else if (type === "Follow-up") {
      body = `Dear ${name}, this is an automated health follow-up reminder from Apollo Clinic. Your consultation for ${details.condition || 'General Desk'} is due. Book slot at: aegis.cc/apollo-rebook`;
    } else {
      body = `Dear ${name}, we missed you today for your scheduled OPD appointment with ${details.doctor}. To re-schedule instantly without waiting, please click: aegis.cc/reschedule`;
    }

    try {
      const createdLog = await db.whatsappLogs.create(clinicId, {
        recipient_phone: phone,
        message_type: type,
        status: "sent",
        payload: { body, name }
      });

      triggerBanner(`WhatsApp ${type} reminder queued for delivery to ${name}.`);
      await loadData();
      window.dispatchEvent(new Event("aegis_data_synced"));

      // Simulate network delivery progression
      setTimeout(async () => {
        if (createdLog.id) {
          await db.whatsappLogs.updateStatus(clinicId, createdLog.id, "delivered");
          triggerBanner(`WhatsApp delivered successfully to ${name} (Double Checkmarks).`);
          await loadData();
          window.dispatchEvent(new Event("aegis_data_synced"));
        }
      }, 3000);
    } catch (err) {
      console.error(err);
      triggerBanner("Failed to queue WhatsApp outgoing payload.");
    }
  };

  // Conflict & Availability Checks
  const conflictAnalysis = useMemo(() => {
    if (!formPatientId || !formDate || !formTime) return { busy: false, duplicate: false, blocked: false, onLeave: false, dayUnavailable: false, isBreakSlot: false };
    
    const patientObj = patients.find(p => p.patient_id === formPatientId || p.id === formPatientId);
    
    // Check if doctor is busy in that slot on that date
    const busy = appointments.some(a => 
      a.appointment_date === formDate &&
      a.time_slot === formTime &&
      a.doctor_name === formDoctor &&
      a.status !== "Completed" &&
      a.status !== "Cancelled" &&
      a.status !== "Absent"
    );

    // Check if patient already has another slot with the same doctor on the same date (duplicate booking prevention)
    const duplicate = appointments.some(a => 
      a.appointment_date === formDate &&
      a.doctor_name === formDoctor &&
      (a.patient_code === formPatientId || a.patient_id === patientObj?.id) &&
      a.status !== "Cancelled"
    );

    // Check doctor availability blockages
    const docAvail = availability.find(a => a.doctorName === formDoctor);
    let blocked = docAvail ? (
      docAvail.vacationMode || 
      docAvail.emergencyBlock || 
      docAvail.blockedSlots?.includes(formTime)
    ) : false;

    // Check doctor leaves and weekly availability from local roster
    let onLeave = false;
    let dayUnavailable = false;
    let isBreakSlot = false;

    if (typeof window !== "undefined") {
      const localDocs = localStorage.getItem("aegis_doctors_roster");
      if (localDocs) {
        try {
          const roster = JSON.parse(localDocs);
          const matchedDoc = roster.find((d: any) => d.name === formDoctor);
          if (matchedDoc) {
            // 1. Check leave dates
            if (matchedDoc.leavesRoster && matchedDoc.leavesRoster.includes(formDate)) {
              onLeave = true;
            }
            // 2. Check weekly availability
            if (matchedDoc.weeklyAvailability) {
              const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
              const dayName = days[new Date(formDate).getDay()];
              if (matchedDoc.weeklyAvailability[dayName] === false) {
                dayUnavailable = true;
              }
            }
            // 3. Check break timings
            const breakVal = matchedDoc.breakTimings || "01:00 PM - 02:00 PM";
            if (breakVal && formTime) {
              if (breakVal.includes(formTime)) {
                isBreakSlot = true;
              }
            }
          }
        } catch (e) {
          console.error("Error parsing roster in conflict check:", e);
        }
      }
    }

    return { 
      busy, 
      duplicate, 
      blocked: blocked || onLeave || dayUnavailable || isBreakSlot,
      onLeave,
      dayUnavailable,
      isBreakSlot
    };
  }, [formPatientId, formDoctor, formDate, formTime, appointments, patients, availability]);

  // Book appointment
  const handleSaveAppointment = async (addToQueue: boolean) => {
    if (saveApptSubmittingRef.current) return;
    const patientObj = patients.find(p => p.patient_id === formPatientId || p.id === formPatientId);
    if (!patientObj) {
      triggerBanner("Please select or register a patient first.");
      return;
    }

    saveApptSubmittingRef.current = true;
    const clinicId = user?.clinic_id || "";
    // Calculate new Token order for today
    const apptsToday = appointments.filter(a => a.appointment_date === formDate);
    const nextTokenNum = `0${apptsToday.length + 1}`.slice(-2);

    const newAppt: DBAppointment = {
      patient_id: patientObj.id || "",
      patient_name: patientObj.name,
      patient_phone: patientObj.phone,
      patient_code: patientObj.patient_id,
      doctor_name: formDoctor,
      appointment_date: formDate,
      time_slot: formTime,
      status: addToQueue ? "Waiting" : "Scheduled",
      type: formVisitType,
      token_no: `#${nextTokenNum}`
    };

    try {
      await db.appointments.create(clinicId, newAppt);
      setBookModalOpen(false);
      triggerBanner(`Appointment scheduled successfully for ${patientObj.name} with ${formDoctor}.`);
      
      // Trigger confirmation whatsapp auto-outreach
      await handleWhatsAppOutreach("Confirmation", patientObj.phone, patientObj.name, {
        doctor: formDoctor,
        date: formDate,
        time: formTime
      });

      // Onboarding rewards checklist handler
      if (localStorage.getItem("aegis_first_time") === "true") {
        localStorage.setItem("aegis_task_add_patient", "true");
        window.dispatchEvent(new Event("checklist_update"));
      }

      await loadData();
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error(err);
      triggerBanner("Failed to book appointment.");
    } finally {
      saveApptSubmittingRef.current = false;
    }
  };

  // Direct Walk-In check-in button helper
  const handleQuickWalkIn = async (urgency: "Normal" | "Emergency") => {
    if (walkinSubmittingRef.current) return;
    if (patients.length === 0) {
      triggerBanner("Please register at least one patient under the Patients Directory first.");
      return;
    }

    // Select random patient & doctor for fast demonstration simulation
    const randomPat = patients[Math.floor(Math.random() * patients.length)];
    const randomDoc = doctorRoster[Math.floor(Math.random() * doctorRoster.length)];
    const todayStr = new Date().toISOString().split("T")[0];
    const apptsToday = appointments.filter(a => a.appointment_date === todayStr);
    const nextTokenNum = `0${apptsToday.length + 1}`.slice(-2);

    const clinicId = user?.clinic_id || "";
    const newAppt: DBAppointment = {
      patient_id: randomPat.id || "",
      patient_name: randomPat.name,
      patient_phone: randomPat.phone,
      patient_code: randomPat.patient_id,
      doctor_name: randomDoc.name,
      appointment_date: todayStr,
      time_slot: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      status: "Waiting",
      type: urgency === "Emergency" ? "Emergency" : "Walk-in",
      token_no: `#${nextTokenNum}`
    };

    try {
      await db.appointments.create(clinicId, newAppt);
      triggerBanner(`Quick ${urgency} Walk-in checked in for ${randomPat.name} (Token ${newAppt.token_no}).`);
      
      if (localStorage.getItem("aegis_first_time") === "true") {
        localStorage.setItem("aegis_task_add_patient", "true");
        window.dispatchEvent(new Event("checklist_update"));
      }

      await loadData();
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error(err);
      triggerBanner("Failed to check-in walk-in.");
    } finally {
      walkinSubmittingRef.current = false;
    }
  };

  // Next Patient / Serve queue controller
  const handleServeNext = async () => {
    if (serveNextSubmittingRef.current) return;
    serveNextSubmittingRef.current = true;
    const todayStr = new Date().toISOString().split("T")[0];
    const todayQueue = appointments.filter(a => a.appointment_date === todayStr);
    
    // Find if there is an active consult, mark it as completed first
    const activeConsult = todayQueue.find(q => q.status === "In Consultation");
    const clinicId = user?.clinic_id || "";
    
    try {
      if (activeConsult && activeConsult.id) {
        await db.appointments.update(clinicId, activeConsult.id, { status: "Completed" });
      }

      // Find next waiting patient (Emergencies take priority override)
      let nextPatient = todayQueue
        .filter(q => q.status === "Waiting")
        .sort((a, b) => {
          if (a.type === "Emergency" && b.type !== "Emergency") return -1;
          if (b.type === "Emergency" && a.type !== "Emergency") return 1;
          return a.token_no.localeCompare(b.token_no);
        })[0];

      if (nextPatient && nextPatient.id) {
        await db.appointments.update(clinicId, nextPatient.id, { status: "In Consultation" });
        triggerBanner(`Called next patient ${nextPatient.patient_name} (Token ${nextPatient.token_no}) to Doctor Room.`);
        announceToken(nextPatient.token_no, nextPatient.patient_name || "Patient", nextPatient.doctor_name || "OPD Room");
        
        // Sync WhatsApp token alert
        await handleWhatsAppOutreach("Token", nextPatient.patient_phone || "", nextPatient.patient_name || "Patient", {
          token: nextPatient.token_no,
          doctor: nextPatient.doctor_name,
          wait: "0 mins"
        });
      } else {
        triggerBanner("OPD lobby is empty. No more waiting queue tokens.");
      }
      await loadData();
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error(err);
      triggerBanner("Failed to serve next patient.");
    } finally {
      serveNextSubmittingRef.current = false;
    }
  };

  // Priority override switcher
  const handleTogglePriority = async (apptId: string, currentType: string) => {
    const clinicId = user?.clinic_id || "";
    const nextType = currentType === "Emergency" ? "OPD Visit" : "Emergency";
    try {
      await db.appointments.update(clinicId, apptId, { type: nextType });
      triggerBanner(`Token priority override saved. Visit type set to: ${nextType}.`);
      await loadData();
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error(err);
      triggerBanner("Priority change failed.");
    }
  };

  // Change Appt status
  const handleUpdateStatus = async (apptId: string, name: string, status: string) => {
    const clinicId = user?.clinic_id || "";
    try {
      await db.appointments.update(clinicId, apptId, { status });
      triggerBanner(`Patient ${name} status updated to: ${status}.`);
      
      if (status === "Absent") {
        const appt = appointments.find(a => a.id === apptId);
        if (appt) {
          await handleWhatsAppOutreach("Missed", appt.patient_phone || "", appt.patient_name || "", { doctor: appt.doctor_name });
        }
      }
      await loadData();
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error(err);
      triggerBanner("Status update failed.");
    }
  };

  // Follow-up completeness trigger
  const handleCompleteFollowup = async (fId: string, name: string) => {
    const clinicId = user?.clinic_id || "";
    try {
      await db.followups.update(clinicId, fId, { status: "Completed" });
      triggerBanner(`Follow-up checklist item for ${name} completed.`);
      await loadData();
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error(err);
      triggerBanner("Error closing follow-up.");
    }
  };

  // Open follow-up rescheduling modal
  const openRescheduleModal = (fId: string, currentDate: string) => {
    setTargetFollowupId(fId);
    setRescheduleDate(currentDate);
    setRescheduleModalOpen(true);
  };

  // Save follow-up reschedule date
  const handleSaveReschedule = async () => {
    if (rescheduleSubmittingRef.current) return;
    if (!targetFollowupId) return;
    rescheduleSubmittingRef.current = true;
    const clinicId = user?.clinic_id || "";
    try {
      await db.followups.update(clinicId, targetFollowupId, { date: rescheduleDate });
      setRescheduleModalOpen(false);
      triggerBanner(`Follow-up date rescheduled to ${rescheduleDate}.`);
      await loadData();
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error(err);
      triggerBanner("Failed to reschedule follow-up.");
    } finally {
      rescheduleSubmittingRef.current = false;
    }
  };

  // Doctor Availability Controls
  const handleToggleAvailOption = async (doctorId: string, field: string, currentValue: boolean) => {
    const clinicId = user?.clinic_id || "";
    try {
      await db.doctors.updateAvailability(clinicId, doctorId, { [field]: !currentValue });
      triggerBanner(`Doctor availability scheduler configurations updated.`);
      await loadData();
      window.dispatchEvent(new Event("aegis_data_synced"));
    } catch (err) {
      console.error(err);
      triggerBanner("Update availability settings failed.");
    }
  };

  // Precompute dashboard stats
  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    const todayAppts = appointments.filter(a => a.appointment_date === todayStr);
    
    return {
      total: appointments.length,
      todayBookings: todayAppts.length,
      waiting: todayAppts.filter(q => q.status === "Waiting").length,
      serving: todayAppts.filter(q => q.status === "In Consultation").length,
      completed: todayAppts.filter(q => q.status === "Completed").length,
      dueFollowups: followups.filter(f => f.status === "Scheduled").length
    };
  }, [appointments, followups]);

  // Filtering live OPD Queue
  const filteredQueue = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    const targetDoc = user?.role === "doctor" ? user.name : selectedDoctorFilter;

    return appointments.filter(a => {
      // Must be today for live token queue
      if (a.appointment_date !== todayStr) return false;
      
      // Filter by doctor
      if (targetDoc !== "All" && a.doctor_name !== targetDoc) return false;
      
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        a.patient_name?.toLowerCase().includes(query) ||
        a.token_no.includes(query) ||
        a.doctor_name?.toLowerCase().includes(query);
      if (!matchesSearch) return false;

      if (queueFilter === "All") return true;
      if (queueFilter === "Waiting") return a.status === "Waiting";
      if (queueFilter === "In Consultation") return a.status === "In Consultation";
      if (queueFilter === "Completed") return a.status === "Completed";
      if (queueFilter === "Emergency") return a.type === "Emergency";
      if (queueFilter === "Absent/Skipped") return a.status === "Absent" || a.status === "Skipped";
      return true;
    });
  }, [appointments, searchQuery, queueFilter]);

  // Filtering Calendar List (interactive grid)
  const filteredCalendar = useMemo(() => {
    const targetDoc = user?.role === "doctor" ? user.name : selectedDoctorFilter;
    return appointments.filter(a => {
      // Date filter based on view
      const todayStr = new Date().toISOString().split("T")[0];
      if (calendarView === "today" && a.appointment_date !== todayStr) return false;
      
      // Simple doctor schedule filter
      if (targetDoc !== "All" && a.doctor_name !== targetDoc) return false;
      
      const query = searchQuery.toLowerCase().trim();
      return (
        a.patient_name?.toLowerCase().includes(query) ||
        a.token_no.includes(query) ||
        a.doctor_name?.toLowerCase().includes(query)
      );
    });
  }, [appointments, searchQuery, calendarView, selectedDoctorFilter]);

  // Segregate followups by Due (<=7 days) and Overdue (< today)
  const sortedFollowups = useMemo(() => {
    const today = new Date();
    today.setHours(0,0,0,0);
    
    return followups.filter(f => {
      if (f.status !== "Scheduled") return false;
      const query = searchQuery.toLowerCase().trim();
      return f.patient_name?.toLowerCase().includes(query) || f.patient_condition?.toLowerCase().includes(query);
    }).map(f => {
      const fDate = new Date(f.date);
      const isOverdue = fDate < today;
      return { ...f, isOverdue };
    });
  }, [followups, searchQuery]);

  return (
    <div className="space-y-6 pb-16 relative">
      
      {/* Toast banner notifier */}
      {bannerMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-slate-900 border border-slate-800 text-white text-[12.5px] font-bold rounded-full shadow-xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4.5 h-4.5 text-primary" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {/* HEADER BANNER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/70 border border-slate-200/50 p-5 rounded-[20px] glass-card">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-[14px] bg-primary/10 text-primary flex items-center justify-center">
            <CalendarIcon className="w-5.5 h-5.5 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-[15.5px] font-extrabold text-text-main leading-tight">Clinic Triage & Scheduling Desk</h2>
            <span className="text-[10px] text-text-muted font-bold block mt-0.5">Reception workspace and queue operations hub</span>
          </div>
        </div>

        {/* Global Action Keys */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setTvModeOpen(true)}
            className="h-9 px-3 bg-slate-900 hover:bg-slate-850 text-white text-[11.5px] font-extrabold rounded-[10px] flex items-center gap-1.5 focus:outline-none shadow-sm transition-all"
            title="Launch lobby TV waiting screen overlay"
          >
            <Tv className="w-4 h-4 text-primary" />
            <span>TV Lobby Screen</span>
          </button>
          <button
            onClick={() => setBookModalOpen(true)}
            className="h-9 px-4 bg-primary hover:bg-primary/95 text-white text-[11.5px] font-black rounded-[10px] flex items-center gap-1.5 focus:outline-none shadow-md shadow-primary/10 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Book Appointment</span>
          </button>
          <button
            onClick={loadData}
            className="h-9 w-9 bg-white border border-slate-200 hover:bg-slate-50 text-text-sub rounded-[10px] flex items-center justify-center focus:outline-none shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* PRIORITY SUMMARY STATS BAR */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-card p-4.5 rounded-[16px] flex flex-col justify-between h-[95px]">
          <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest">Total Bookings</span>
          <span className="block text-[20px] font-black text-text-main mt-1">{stats.todayBookings} Today</span>
          <span className="text-[9px] text-text-muted font-bold mt-1">{stats.total} Cumulative</span>
        </div>
        <div className="glass-card p-4.5 rounded-[16px] flex flex-col justify-between h-[95px]">
          <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest">Lobby Waiting</span>
          <span className="block text-[20px] font-black text-warning mt-1">{stats.waiting} Patients</span>
          <span className="text-[9px] text-text-muted font-bold mt-1">Seated waiting queue</span>
        </div>
        <div className="glass-card p-4.5 rounded-[16px] flex flex-col justify-between h-[95px]">
          <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest">In Consultation</span>
          <span className="block text-[20px] font-black text-primary mt-1">{stats.serving} Active</span>
          <span className="text-[9px] text-text-muted font-bold mt-1">OPD rooms occupied</span>
        </div>
        <div className="glass-card p-4.5 rounded-[16px] flex flex-col justify-between h-[95px]">
          <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest">Completed Today</span>
          <span className="block text-[20px] font-black text-success mt-1">{stats.completed} Checked</span>
          <span className="text-[9px] text-text-muted font-bold mt-1">Checked out successfully</span>
        </div>
        <div className="glass-card p-4.5 rounded-[16px] flex flex-col justify-between h-[95px]">
          <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest">Due Follow-ups</span>
          <span className="block text-[20px] font-black text-primary-emerald mt-1">{stats.dueFollowups} Patients</span>
          <span className="text-[9px] text-text-muted font-bold mt-1">Call back checklist</span>
        </div>
      </div>

      {/* CORE WORKSPACE TABS */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
        <button
          onClick={() => setActiveTab("queue")}
          className={`pb-3 px-4 text-[12px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap focus:outline-none ${
            activeTab === "queue"
              ? "border-primary text-primary"
              : "border-transparent text-text-muted hover:text-text-sub hover:border-slate-300"
          }`}
        >
          <Users className="w-4 h-4" />
          Queue Desk
          <span className="bg-slate-100 text-text-sub px-2 py-0.5 rounded-full text-[9px] font-black">{stats.waiting}</span>
        </button>

        <button
          onClick={() => setActiveTab("calendar")}
          className={`pb-3 px-4 text-[12px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap focus:outline-none ${
            activeTab === "calendar"
              ? "border-primary text-primary"
              : "border-transparent text-text-muted hover:text-text-sub hover:border-slate-300"
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          Appointment Calendar
        </button>

        <button
          onClick={() => setActiveTab("followup")}
          className={`pb-3 px-4 text-[12px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap focus:outline-none ${
            activeTab === "followup"
              ? "border-primary text-primary"
              : "border-transparent text-text-muted hover:text-text-sub hover:border-slate-300"
          }`}
        >
          <ActivitySquare className="w-4 h-4" />
          Follow-up Reminders
          <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[9px] font-black">{stats.dueFollowups}</span>
        </button>

        <button
          onClick={() => setActiveTab("availability")}
          className={`pb-3 px-4 text-[12px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap focus:outline-none ${
            activeTab === "availability"
              ? "border-primary text-primary"
              : "border-transparent text-text-muted hover:text-text-sub hover:border-slate-300"
          }`}
        >
          <Settings2 className="w-4 h-4" />
          Doctor Availability
        </button>

        <button
          onClick={() => setActiveTab("whatsapp")}
          className={`pb-3 px-4 text-[12px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap focus:outline-none ${
            activeTab === "whatsapp"
              ? "border-primary text-primary"
              : "border-transparent text-text-muted hover:text-text-sub hover:border-slate-300"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          WhatsApp Logs
        </button>
      </div>

      {/* CORE WORKSPACE VIEW CONTROLLER */}
      {isLoading ? (
        <div className="p-20 text-center space-y-4 bg-white rounded-[24px] border border-slate-200/50">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-[11.5px] font-bold text-text-muted">Syncing with Aegis database hub...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
          
          {/* LEFT 3-COL COLUMNS FOR ACTIVE TAB PANEL */}
          <div className="xl:col-span-3 space-y-6">
            
            {/* 1. QUEUE DESK PANEL */}
            {activeTab === "queue" && (
              <div className="glass-card p-5 rounded-[24px] space-y-4 bg-white">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2.5 border-b border-slate-100">
                  <div>
                    <h3 className="text-[13px] font-black uppercase tracking-wider text-text-main">Live Token Waiting Queue</h3>
                    <span className="text-[9.5px] text-text-muted font-bold block mt-0.5">Manage walk-ins and direct lobby check-ins</span>
                  </div>
                  
                  {/* Triage action buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleServeNext()}
                      className="px-4.5 h-8.5 bg-primary text-white hover:bg-primary/95 text-[11px] font-black rounded-[8px] flex items-center gap-1.5 focus:outline-none shadow-md shadow-primary/10"
                      title="Serve next patient based on token order & emergency status"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Next Patient</span>
                    </button>
                    <button
                      onClick={() => handleQuickWalkIn("Normal")}
                      className="px-3.5 h-8.5 bg-white border border-slate-250 hover:bg-slate-100 text-text-sub text-[11px] font-black rounded-[8px] focus:outline-none"
                    >
                      + Quick Walk-in
                    </button>
                    <button
                      onClick={() => handleQuickWalkIn("Emergency")}
                      className="px-3.5 h-8.5 bg-danger/10 hover:bg-danger text-danger hover:text-white border border-danger/20 rounded-[8px] text-[11px] font-black focus:outline-none transition-colors"
                    >
                      🚨 Emergency
                    </button>
                  </div>
                </div>

                {/* Queue Filters and Search */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="text"
                      placeholder="Search patient, token no, doctor..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-9 pl-9 pr-4 bg-white border border-slate-200 rounded-[10px] text-[11.5px] focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-1 overflow-x-auto">
                    {["All", "Waiting", "In Consultation", "Completed", "Emergency", "Absent/Skipped"].map(f => (
                      <button
                        key={f}
                        onClick={() => setQueueFilter(f)}
                        className={`px-3 py-1.5 text-[10.5px] font-bold rounded-[8px] border whitespace-nowrap focus:outline-none transition-all ${
                          queueFilter === f
                            ? "bg-primary/10 border-primary/20 text-primary"
                            : "bg-white border-slate-200 hover:border-slate-350 text-text-sub"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Queue table */}
                <div className="overflow-x-auto border border-slate-100 rounded-[16px]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50 text-[9.5px] font-black uppercase tracking-widest text-text-muted">
                        <th className="px-4 py-3">Token</th>
                        <th className="px-4 py-3">Patient Profile</th>
                        <th className="px-4 py-3">OPD Wait / Urgency</th>
                        <th className="px-4 py-3">Assigned Physician</th>
                        <th className="px-4 py-3">Co-Pay Status</th>
                        <th className="px-4 py-3 text-right">Desk Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150/40 text-[11px] font-bold text-text-sub">
                      {filteredQueue.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-12 text-center text-text-muted text-[11px]">
                            Lobby waitlist is empty for today. Try check-in walk-in or booking.
                          </td>
                        </tr>
                      ) : (
                        filteredQueue.map((q) => (
                          <tr
                            key={q.id}
                            className={`hover:bg-slate-50/60 transition-colors ${
                              q.status === "In Consultation" ? "bg-primary/5/10 border-l-[3px] border-primary" : ""
                            }`}
                          >
                            <td className="px-4 py-3.5">
                              <span className={`w-8.5 h-8.5 rounded-[8px] flex items-center justify-center font-black text-[12px] border ${
                                q.type === "Emergency"
                                  ? "bg-danger/10 text-danger border-danger/35 animate-pulse"
                                  : q.type === "Walk-in"
                                  ? "bg-secondary/10 text-secondary border-secondary/35"
                                  : "bg-primary/10 text-primary border-primary/35"
                              }`}>
                                {q.token_no}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <div>
                                <span className="block text-text-main leading-tight">{q.patient_name}</span>
                                <span className="block text-[9px] text-text-muted font-bold mt-0.5">{q.patient_code} • {q.patient_phone}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div>
                                <span className={`inline-block text-[9px] font-black uppercase tracking-wider ${
                                  q.status === "In Consultation"
                                    ? "text-primary"
                                    : q.status === "Completed"
                                    ? "text-success"
                                    : q.status === "Absent"
                                    ? "text-danger"
                                    : "text-text-muted"
                                }`}>
                                  {q.status}
                                </span>
                                <span className="block text-[9px] text-text-muted mt-0.5 flex items-center gap-0.5">
                                  <Clock className="w-3.5 h-3.5 text-text-muted" /> Checked in at {q.time_slot}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="block text-text-main leading-none">{q.doctor_name}</span>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider ${
                                q.status === "Completed" || q.status === "In Consultation"
                                  ? "bg-success/10 text-success border border-success/15"
                                  : "bg-warning/10 text-warning border border-warning/15"
                              }`}>
                                {q.status === "Completed" || q.status === "In Consultation" ? "Paid" : "Pending"}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-end gap-1">
                                {q.status === "Waiting" && (
                                  <>
                                    <button
                                      onClick={() => {
                                        announceToken(q.token_no, q.patient_name || "", q.doctor_name || "OPD");
                                        triggerBanner(`Called Token ${q.token_no} (${q.patient_name}) via voice synthesizers.`);
                                      }}
                                      className="px-2 py-1 bg-slate-900 text-white rounded text-[10px] font-bold hover:bg-slate-800"
                                      title="Simulate Voice calling to room"
                                    >
                                      Call
                                    </button>
                                    <button
                                      onClick={() => handleUpdateStatus(q.id || "", q.patient_name || "", "In Consultation")}
                                      className="px-2 py-1 bg-primary text-white rounded text-[10px] font-bold hover:bg-primary/95"
                                    >
                                      Serve
                                    </button>
                                    <button
                                      onClick={() => handleUpdateStatus(q.id || "", q.patient_name || "", "Absent")}
                                      className="px-2 py-1 bg-white border border-slate-200 text-text-sub rounded text-[10px] font-bold hover:bg-slate-100"
                                      title="Mark Absent"
                                    >
                                      Abs
                                    </button>
                                  </>
                                )}
                                {q.status === "In Consultation" && (
                                  <button
                                    onClick={() => handleUpdateStatus(q.id || "", q.patient_name || "", "Completed")}
                                    className="px-2 py-1 bg-success text-white rounded text-[10px] font-bold hover:bg-success/95"
                                  >
                                    Complete
                                  </button>
                                )}
                                {q.status === "Absent" && (
                                  <button
                                    onClick={() => handleUpdateStatus(q.id || "", q.patient_name || "", "Waiting")}
                                    className="px-2 py-1 bg-white border border-slate-200 text-text-sub rounded text-[10px] font-bold hover:bg-slate-100"
                                    title="Recall back to Queue"
                                  >
                                    Recall
                                  </button>
                                )}
                                <button
                                  onClick={() => handleTogglePriority(q.id || "", q.type || "")}
                                  className="p-1 hover:bg-slate-100 rounded text-text-sub"
                                  title="Toggle Emergency priority override status"
                                >
                                  <AlertTriangle className="w-4 h-4 text-warning" />
                                </button>
                                <button
                                  onClick={() => {
                                    triggerBanner(`Printed ticket slip for ${q.patient_name} (Token ${q.token_no}).`);
                                  }}
                                  className="p-1 hover:bg-slate-100 rounded text-text-sub"
                                  title="Print thermal queue slip ticket"
                                >
                                  <Printer className="w-4 h-4 text-text-muted" />
                                </button>
                                <button
                                  onClick={() => handleWhatsAppOutreach("Token", q.patient_phone || "", q.patient_name || "", { token: q.token_no, wait: "12 mins" })}
                                  className="p-1 hover:bg-slate-100 rounded text-text-sub"
                                  title="Send live token status WhatsApp alerts"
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

                <div className="max-w-md border-t border-slate-100 pt-3 flex items-center gap-2">
                  <span className="text-[10px] font-bold bg-primary-emerald/10 text-primary-emerald px-2.5 py-0.5 rounded-full border border-primary-emerald/20 animate-pulse">
                    💡 Clinic Operator Checklist: Advancing queue automatically dispatches instant WhatsApp notifications and audio chimes to patients.
                  </span>
                </div>
              </div>
            )}

            {/* 2. APPOINTMENT CALENDAR PANEL */}
            {activeTab === "calendar" && (
              <div className="glass-card p-5 rounded-[24px] space-y-4 bg-white">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2.5 border-b border-slate-100">
                  <div>
                    <h3 className="text-[13px] font-black uppercase tracking-wider text-text-main">Clinic Interactive Calendar Grid</h3>
                    <span className="text-[9.5px] text-text-muted font-bold block mt-0.5">Manage doctor reservation slots, timings, and density indexes</span>
                  </div>

                  {/* Calendar views */}
                  <div className="flex gap-2">
                    {["today", "week"].map(v => (
                      <button
                        key={v}
                        onClick={() => setCalendarView(v as any)}
                        className={`px-3 py-1 bg-white border text-[11px] font-extrabold capitalize rounded-[8px] focus:outline-none ${
                          calendarView === v ? "bg-primary/10 border-primary text-primary" : "border-slate-200 text-text-sub hover:bg-slate-50"
                        }`}
                      >
                        {v} View
                      </button>
                    ))}
                    <select
                      value={selectedDoctorFilter}
                      onChange={(e) => setSelectedDoctorFilter(e.target.value)}
                      className="px-2 py-1 bg-white border border-slate-200 rounded-[8px] text-[11px] font-extrabold focus:outline-none cursor-pointer"
                    >
                      <option value="All">All Doctors</option>
                      {doctorRoster.map(d => (
                        <option key={d.name} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Calendar Grid slots */}
                <div className="space-y-3.5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {["10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "02:00 PM", "04:30 PM", "06:30 PM"].map((slot) => {
                      const bookingsAtSlot = filteredCalendar.filter(b => b.time_slot === slot);
                      
                      return (
                        <div 
                          key={slot} 
                          className="p-3.5 border border-slate-200/60 hover:border-slate-350 rounded-[14px] bg-slate-50/50 space-y-2.5 transition-all"
                        >
                          <div className="flex justify-between items-center">
                            <span className="text-[12px] font-extrabold text-primary flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {slot}
                            </span>
                            <span className="text-[9px] text-text-muted font-bold">
                              {bookingsAtSlot.length} Booked
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            {bookingsAtSlot.length === 0 ? (
                              <button
                                onClick={() => {
                                  setFormTime(slot);
                                  setBookModalOpen(true);
                                }}
                                className="w-full text-left py-1 px-2 border border-dashed border-slate-250 hover:bg-slate-100 text-[10px] text-text-muted font-bold rounded-[8px] flex items-center gap-1.5 transition-colors focus:outline-none"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                Available Slot
                              </button>
                            ) : (
                              bookingsAtSlot.map((b) => (
                                <div 
                                  key={b.id} 
                                  className="p-2 border border-slate-100 bg-white shadow-sm rounded-[10px] text-[10px] font-semibold text-text-sub flex justify-between items-center group relative overflow-hidden"
                                >
                                  <div>
                                    <span className="block text-text-main font-bold leading-tight">{b.patient_name}</span>
                                    <span className="block text-[8.5px] text-text-muted font-bold mt-0.5">{b.doctor_name} • {b.type}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${
                                      b.status === "Waiting"
                                        ? "bg-warning/10 text-warning"
                                        : b.status === "In Consultation"
                                        ? "bg-primary/10 text-primary animate-pulse"
                                        : b.status === "Completed"
                                        ? "bg-success/10 text-success"
                                        : "bg-slate-100 text-text-muted"
                                    }`}>
                                      {b.status}
                                    </span>
                                    <button
                                      onClick={async () => {
                                        if (b.id && confirm("Delete appointment reservation?")) {
                                          await db.appointments.delete(user?.clinic_id || "", b.id);
                                          triggerBanner("Appointment reservation canceled.");
                                          await loadData();
                                        }
                                      }}
                                      className="p-1 hover:bg-slate-100 rounded text-danger opacity-0 group-hover:opacity-100 transition-opacity"
                                      title="Cancel Reservation Slot"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 3. FOLLOW-UP REMINDERS PANEL */}
            {activeTab === "followup" && (
              <div className="glass-card p-5 rounded-[24px] space-y-4 bg-white">
                <div>
                  <h3 className="text-[13px] font-black uppercase tracking-wider text-text-main">Automated Follow-up Desk</h3>
                  <span className="text-[9.5px] text-text-muted font-bold block mt-0.5">Contact due / overdue patient checkups and reschedule appointments</span>
                </div>

                <div className="overflow-x-auto border border-slate-100 rounded-[16px]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50 text-[9.5px] font-black uppercase tracking-widest text-text-muted">
                        <th className="px-4 py-3">Patient Profile</th>
                        <th className="px-4 py-3">Primary Diagnosis</th>
                        <th className="px-4 py-3">Follow-up Due Date</th>
                        <th className="px-4 py-3">Call Alert Status</th>
                        <th className="px-4 py-3 text-right">Desk Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150/40 text-[11px] font-bold text-text-sub">
                      {sortedFollowups.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-12 text-center text-text-muted text-[11px]">
                            No follow-up callbacks registered or overdue.
                          </td>
                        </tr>
                      ) : (
                        sortedFollowups.map((f) => (
                          <tr key={f.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="px-4 py-4">
                              <div>
                                <span className="block text-text-main leading-tight">{f.patient_name}</span>
                                <span className="block text-[9px] text-text-muted font-bold mt-0.5">{f.patient_code} • {f.patient_phone}</span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <span className="px-2 py-0.5 bg-primary/5 text-primary rounded-full border border-primary/10 text-[9.5px] font-black uppercase tracking-wider">
                                {f.patient_condition}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <div>
                                <span className={`block leading-tight font-extrabold ${f.isOverdue ? "text-danger" : "text-text-main"}`}>
                                  {f.date}
                                </span>
                                {f.isOverdue && (
                                  <span className="text-[8.5px] text-danger font-black uppercase tracking-wider flex items-center gap-0.5 mt-0.5 animate-pulse">
                                    <AlertCircle className="w-3 h-3" /> Overdue callback
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <span className={`px-2 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider ${
                                f.status === "Completed"
                                  ? "bg-success/10 text-success"
                                  : "bg-warning/10 text-warning"
                              }`}>
                                {f.status}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => handleCompleteFollowup(f.id || "", f.patient_name || "")}
                                  className="px-2.5 py-1 bg-success/10 text-success hover:bg-success hover:text-white border border-success/20 rounded text-[10px] font-bold transition-all focus:outline-none"
                                >
                                  Complete
                                </button>
                                <button
                                  onClick={() => openRescheduleModal(f.id || "", f.date)}
                                  className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-text-sub rounded text-[10px] font-bold focus:outline-none"
                                >
                                  Reschedule
                                </button>
                                <button
                                  onClick={() => handleWhatsAppOutreach("Follow-up", f.patient_phone || "", f.patient_name || "", { condition: f.patient_condition })}
                                  className="p-1 hover:bg-slate-100 rounded text-success"
                                  title="Send WhatsApp Follow-up Alert"
                                >
                                  <MessageSquare className="w-4 h-4" />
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
            )}

            {/* 4. DOCTOR AVAILABILITY PANEL */}
            {activeTab === "availability" && (
              <div className="glass-card p-5 rounded-[24px] space-y-4 bg-white">
                <div>
                  <h3 className="text-[13px] font-black uppercase tracking-wider text-text-main">Physician OPD Calendars & Blocks</h3>
                  <span className="text-[9.5px] text-text-muted font-bold block mt-0.5">Toggle lunch breaks, vacation mode, and slot blocks for active doctors</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availability.map((doc) => (
                    <div 
                      key={doc.doctorId} 
                      className={`p-4 border rounded-[18px] space-y-3.5 transition-all ${
                        doc.vacationMode || doc.emergencyBlock 
                          ? "bg-danger/5 border-danger/20" 
                          : "bg-slate-50/50 border-slate-200/70"
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="text-[12.5px] font-black text-text-main">{doc.doctorName}</h4>
                          <span className="text-[9.5px] text-text-muted font-bold block mt-0.5">Timings: {doc.opdTimings}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase ${
                          doc.vacationMode || doc.emergencyBlock 
                            ? "bg-danger/10 text-danger" 
                            : "bg-primary/10 text-primary"
                        }`}>
                          {doc.vacationMode ? "Vacation" : doc.emergencyBlock ? "Blocked" : "Active"}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                        <button
                          onClick={() => handleToggleAvailOption(doc.doctorId, "vacationMode", doc.vacationMode)}
                          className={`p-2.5 rounded-[12px] border text-left font-bold transition-all focus:outline-none ${
                            doc.vacationMode 
                              ? "bg-danger text-white border-transparent" 
                              : "bg-white border-slate-200 hover:border-slate-350 text-text-sub"
                          }`}
                        >
                          🏝️ Vacation Mode
                        </button>
                        <button
                          onClick={() => handleToggleAvailOption(doc.doctorId, "emergencyBlock", doc.emergencyBlock)}
                          className={`p-2.5 rounded-[12px] border text-left font-bold transition-all focus:outline-none ${
                            doc.emergencyBlock 
                              ? "bg-danger text-white border-transparent" 
                              : "bg-white border-slate-200 hover:border-slate-350 text-text-sub"
                          }`}
                        >
                          🚨 Emergency Block
                        </button>
                      </div>

                      {/* Display blocked slots */}
                      {doc.blockedSlots && doc.blockedSlots.length > 0 && (
                        <div className="pt-2 border-t border-slate-200/50">
                          <span className="block text-[8.5px] text-text-muted font-black uppercase tracking-wider mb-1.5">Blocked Slots</span>
                          <div className="flex flex-wrap gap-1">
                            {doc.blockedSlots.map((s: string) => (
                              <span key={s} className="px-2 py-0.5 bg-danger/10 text-danger rounded text-[9px] font-bold">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. WHATSAPP LOGS TIMELINE */}
            {activeTab === "whatsapp" && (
              <div className="glass-card p-5 rounded-[24px] space-y-4 bg-white">
                <div>
                  <h3 className="text-[13px] font-black uppercase tracking-wider text-text-main">WhatsApp Outreach timeline</h3>
                  <span className="text-[9.5px] text-text-muted font-bold block mt-0.5">Review automatic reminder logs, text template payloads, and double blue checkmarks status</span>
                </div>

                <div className="overflow-x-auto border border-slate-100 rounded-[16px]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50 text-[9.5px] font-black uppercase tracking-widest text-text-muted">
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3">Template Type</th>
                        <th className="px-4 py-3">Body Payload</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150/40 text-[11px] font-bold text-text-sub">
                      {whatsappLogs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-12 text-center text-text-muted text-[11px]">
                            No outgoing WhatsApp logs.
                          </td>
                        </tr>
                      ) : (
                        whatsappLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="px-4 py-3.5">
                              <span className="block text-text-main font-extrabold">{log.recipient_phone}</span>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="px-2 py-0.5 bg-success/5 text-success border border-success/15 rounded text-[9.5px] font-black uppercase tracking-wider">
                                {log.message_type}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 max-w-[280px] truncate font-medium text-text-muted">
                              {log.payload?.body}
                            </td>
                            <td className="px-4 py-3.5">
                              <span className={`inline-flex items-center gap-1 text-[9.5px] font-black uppercase ${
                                log.status === "delivered"
                                  ? "text-primary"
                                  : "text-text-muted animate-pulse"
                              }`}>
                                {log.status === "delivered" ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-primary stroke-[3]" />
                                    Delivered
                                  </>
                                ) : (
                                  "Sent"
                                )}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => {
                                    setPreviewMsg(log.payload?.body || "");
                                    setPreviewRecipient(log.recipient_phone);
                                    setWhatsappPreviewOpen(true);
                                  }}
                                  className="p-1.5 hover:bg-slate-100 rounded text-text-sub"
                                  title="Preview Payload"
                                >
                                  <Eye className="w-4 h-4 text-text-muted" />
                                </button>
                                <button
                                  onClick={() => handleWhatsAppOutreach(log.message_type as any, log.recipient_phone, log.payload?.name || "Patient", {})}
                                  className="p-1.5 hover:bg-slate-100 rounded text-text-sub"
                                  title="Resend WhatsApp Alert Message"
                                >
                                  <Send className="w-4 h-4 text-success" />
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
            )}

          </div>

          {/* RIGHT SIDE 1-COL CO-PAYMENT & RECEPTION CONTROLS */}
          <div className="xl:col-span-1 space-y-6">
            
            {/* Quick Reception Actions */}
            <div className="glass-card p-5 rounded-[24px] space-y-4 bg-white border border-slate-200/50">
              <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest">Lobby Triage Options</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setFormVisitType("Walk-in");
                    setBookModalOpen(true);
                  }}
                  className="p-3 border border-slate-200 hover:border-primary/20 bg-slate-50 hover:bg-primary/5 rounded-[12px] text-[11px] font-extrabold flex flex-col items-center gap-1 focus:outline-none transition-all group text-text-sub hover:text-primary"
                >
                  <Users className="w-4.5 h-4.5 text-text-muted group-hover:text-primary" />
                  Walk-in Checkin
                </button>
                <button
                  onClick={() => {
                    setFormVisitType("Emergency");
                    setBookModalOpen(true);
                  }}
                  className="p-3 border border-danger/10 hover:border-danger bg-danger/5 hover:bg-danger text-danger hover:text-white rounded-[12px] text-[11px] font-extrabold flex flex-col items-center gap-1 focus:outline-none transition-all"
                >
                  <AlertCircle className="w-4.5 h-4.5" />
                  Emergency slot
                </button>
                <button
                  onClick={() => {
                    triggerBanner("Re-printed today's clinical queue sheets.");
                  }}
                  className="p-3 border border-slate-200 hover:bg-slate-100 bg-slate-50 rounded-[12px] text-[11px] font-extrabold flex flex-col items-center gap-1 focus:outline-none text-text-sub transition-colors"
                >
                  <Printer className="w-4.5 h-4.5 text-text-muted" />
                  Print Queue List
                </button>
                <button
                  onClick={() => {
                    triggerBanner("Bulk queue delayed updates dispatched via WhatsApp.");
                  }}
                  className="p-3 border border-slate-200 hover:bg-slate-100 bg-slate-50 rounded-[12px] text-[11px] font-extrabold flex flex-col items-center gap-1 focus:outline-none text-text-sub transition-colors"
                >
                  <Bell className="w-4.5 h-4.5 text-text-muted" />
                  Send Delay Alert
                </button>
              </div>
            </div>

            {/* Doctor roster overview */}
            <div className="glass-card p-5 rounded-[24px] space-y-4 bg-white border border-slate-200/50">
              <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest">Physician OPD Timings</span>
              <div className="space-y-3">
                {doctorRoster.map((d) => {
                  const todayStr = new Date().toISOString().split("T")[0];
                  const bookCount = appointments.filter(a => a.doctor_name === d.name && a.appointment_date === todayStr).length;
                  const isBlocked = availability.find(a => a.doctorName === d.name)?.vacationMode;
                  
                  return (
                    <div key={d.name} className="p-3 border border-slate-150/70 rounded-[14px] bg-slate-50/50 text-[11px] font-semibold text-text-sub space-y-2">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="block text-text-main font-bold leading-tight">{d.name}</span>
                          <span className="block text-[9px] text-text-muted mt-0.5">{d.specialty} • {d.room}</span>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase ${
                          isBlocked ? "bg-danger/10 text-danger" : "bg-primary/10 text-primary"
                        }`}>
                          {isBlocked ? "Vacation" : `${bookCount} Appts`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ==========================================
          BOOK APPOINTMENT MODAL
         ========================================== */}
      {bookModalOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3.5px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-primary" />
                <h3 className="text-[14px] font-extrabold text-text-main uppercase tracking-wider">Book OPD Appointment</h3>
              </div>
              <button 
                onClick={() => setBookModalOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <div className="p-6 space-y-4 text-[11.5px] font-bold text-text-sub flex-1 overflow-y-auto max-h-[calc(90vh-140px)]">
              
              {/* Select Patient */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-black uppercase tracking-wider">Patient Selection</label>
                <select
                  value={formPatientId}
                  onChange={(e) => setFormPatientId(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-extrabold text-text-main focus:outline-none cursor-pointer"
                >
                  <option value="" disabled>-- Choose Patient --</option>
                  {patients.map(p => (
                    <option key={p.patient_id} value={p.patient_id}>{p.name} ({p.patient_id})</option>
                  ))}
                </select>
              </div>

              {/* Select Doctor */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-black uppercase tracking-wider">Assigned Doctor</label>
                <select
                  value={formDoctor}
                  onChange={(e) => setFormDoctor(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-extrabold text-text-main focus:outline-none cursor-pointer"
                >
                  {doctorRoster.map(d => (
                    <option key={d.name} value={d.name}>{d.name} ({d.specialty})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Date */}
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-black uppercase tracking-wider">OPD Date</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none text-[11px]"
                  />
                </div>

                {/* Timeslot */}
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-black uppercase tracking-wider">Time Slot</label>
                  <select
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none text-[11px] font-bold cursor-pointer"
                  >
                    {["10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "02:00 PM", "04:30 PM", "06:30 PM"].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Visit Type */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-black uppercase tracking-wider">Channel Type</label>
                <select
                  value={formVisitType}
                  onChange={(e) => setFormVisitType(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none text-[11px] font-bold cursor-pointer"
                >
                  <option value="New Consultation">New Consult</option>
                  <option value="Follow-up">Follow-up Revisit</option>
                  <option value="Walk-in">Walk-in Triage</option>
                  <option value="Emergency">Emergency</option>
                </select>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-black uppercase tracking-wider">Chief Complaints (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., Asthma follow-up, BP log check"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none text-[11.5px] text-text-main"
                />
              </div>

              {/* CONFLICT / DOUBLE BOOKING ALERT SYSTEM */}
              {conflictAnalysis.blocked && (
                <div className="p-3 bg-danger/10 border border-danger/20 rounded-[12px] flex flex-col gap-1 text-danger text-[10.5px] font-bold">
                  <div className="flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-danger flex-shrink-0" />
                    <span><b>Doctor Unavailable:</b> Selected date or slot is blocked. Details:</span>
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5 font-medium">
                    {conflictAnalysis.onLeave && <li>Doctor is scheduled on leave on this date.</li>}
                    {conflictAnalysis.dayUnavailable && <li>Doctor does not consult on this day of the week.</li>}
                    {conflictAnalysis.isBreakSlot && <li>Slot overlaps with doctor's scheduled break hours.</li>}
                    {!conflictAnalysis.onLeave && !conflictAnalysis.dayUnavailable && !conflictAnalysis.isBreakSlot && (
                      <li>Doctor has vacation block or manual slot block active.</li>
                    )}
                  </ul>
                </div>
              )}
              {conflictAnalysis.busy && (
                <div className="p-3 bg-warning/10 border border-warning/20 rounded-[12px] flex items-start gap-2 text-warning text-[10.5px]">
                  <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span><b>Slot busy:</b> A patient is already booked on this slot today. Conflict warnings apply.</span>
                </div>
              )}
              {conflictAnalysis.duplicate && (
                <div className="p-3 bg-danger/10 border border-danger/25 rounded-[12px] flex items-start gap-2 text-danger text-[10.5px]">
                  <AlertCircle className="w-4.5 h-4.5 mt-0.5 flex-shrink-0" />
                  <span><b>Duplicate check alert:</b> This patient is already booked with this doctor on the selected date.</span>
                </div>
              )}

            </div>

            {/* Footer buttons */}
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => handleSaveAppointment(false)}
                disabled={conflictAnalysis.blocked}
                className="px-3.5 h-10 border border-slate-200 hover:bg-slate-100 disabled:opacity-50 text-text-sub text-[11px] font-black rounded-[10px] focus:outline-none transition-colors"
              >
                Book Only
              </button>
              <button
                onClick={() => handleSaveAppointment(true)}
                disabled={conflictAnalysis.blocked}
                className="px-4.5 h-10 bg-primary disabled:opacity-50 text-white text-[11.5px] font-black rounded-[10px] hover:shadow-md hover:shadow-primary/10 focus:outline-none transition-all"
              >
                Book & Check-In Lobby
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          RESCHEDULE FOLLOW-UP MODAL
         ========================================== */}
      {rescheduleModalOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-sm w-full max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="text-[13px] font-black uppercase text-text-main">Reschedule Follow-up Call</h3>
              <button onClick={() => setRescheduleModalOpen(false)} className="p-1 hover:bg-slate-200 rounded text-text-muted">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-[11px] font-bold text-text-sub flex-1 overflow-y-auto max-h-[calc(90vh-140px)]">
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted uppercase font-black">Select New Follow-up Date</label>
                <input 
                  type="date" 
                  value={rescheduleDate} 
                  onChange={(e) => setRescheduleDate(e.target.value)} 
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none text-[11.5px]"
                />
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2">
              <button 
                onClick={() => setRescheduleModalOpen(false)}
                className="px-3.5 h-9 border border-slate-200 text-text-sub rounded-[10px] text-[11px] font-black focus:outline-none"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveReschedule}
                className="px-4 h-9 bg-primary text-white rounded-[10px] text-[11px] font-black focus:outline-none"
              >
                Save New Date
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          WHATSAPP LOG PREVIEW MODAL
         ========================================== */}
      {whatsappPreviewOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-sm w-full overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="text-[13px] font-black uppercase text-text-main flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-success" />
                WhatsApp Message Preview
              </h3>
              <button onClick={() => setWhatsappPreviewOpen(false)} className="p-1 hover:bg-slate-200 rounded text-text-muted">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 bg-slate-100">
              {/* WhatsApp UI bubble mockup */}
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-[18px] text-[11px] text-slate-800 leading-relaxed font-bold shadow-sm space-y-2 relative">
                <div className="absolute -left-2 top-4 w-4 h-4 bg-emerald-50 border-l border-t border-emerald-100 rotate-[-45deg]" />
                <span className="block text-[8.5px] text-success uppercase tracking-widest font-black">Aegis Dispatcher</span>
                <p>{previewMsg}</p>
                <span className="block text-[8px] text-text-muted text-right mt-1.5">Delivered to {previewRecipient}</span>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setWhatsappPreviewOpen(false)}
                className="px-4 h-9 bg-primary text-white rounded-[10px] text-[11px] font-black focus:outline-none"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          FULL-SCREEN TV MONITOR WAITING DISPLAY MODE OVERLAY
         ========================================== */}
      {tvModeOpen && (
        <div className="fixed inset-0 bg-slate-950 text-white z-50 p-8 flex flex-col justify-between animate-in fade-in duration-300">
          
          {/* Header */}
          <div className="flex justify-between items-center border-b border-white/10 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/20 text-primary border border-primary/30 rounded-[16px] flex items-center justify-center animate-pulse">
                <Users2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-[20px] font-black tracking-tight uppercase">APOLLO OPD WAITING queue MONITOR</h1>
                <span className="text-[9.5px] text-slate-400 uppercase tracking-widest font-black">Aegis EHR Network Hub Connected</span>
              </div>
            </div>
            
            <div className="flex items-center gap-5">
              <div className="text-right">
                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Average Lobby Wait</span>
                <span className="block text-[17px] text-warning font-black">12 Minutes</span>
              </div>
              <button
                onClick={() => setTvModeOpen(false)}
                className="px-4 h-10 bg-white/10 hover:bg-white/20 text-white text-[11px] font-extrabold rounded-[8px] transition-colors focus:outline-none border border-white/10"
              >
                Exit monitor
              </button>
            </div>
          </div>

          {/* Main Board */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 my-8 flex-1 items-stretch">
            
            {/* Now Serving */}
            <div className="bg-white/5 border border-white/10 rounded-[24px] p-8 flex flex-col justify-between items-center text-center relative overflow-hidden">
              <div className="absolute -top-16 -left-16 w-56 h-56 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
              <span className="text-[14px] text-primary font-black uppercase tracking-widest block">Now Serving Patient</span>
              
              <div className="my-8">
                {/* Pulsing Token */}
                <div className="w-52 h-52 rounded-[48px] bg-primary text-white flex items-center justify-center font-black text-[110px] shadow-3xl shadow-primary/30 relative border border-white/15">
                  <span className="absolute inset-0 bg-white/10 rounded-[48px] scale-95 animate-ping" />
                  {appointments.find(a => a.status === "In Consultation")?.token_no || "#01"}
                </div>
              </div>

              <div>
                <h2 className="text-[28px] font-black leading-tight uppercase tracking-wide">
                  {appointments.find(a => a.status === "In Consultation")?.patient_name || "Aarav Sharma"}
                </h2>
                <span className="text-[13px] text-slate-355 font-bold block mt-1.5">
                  Proceed to: <b className="text-primary font-black uppercase tracking-widest text-[14.5px]">OPD ROOM 1 (Cardiology)</b>
                </span>
                <span className="text-[11.5px] text-slate-400 font-bold block mt-1">
                  Consulting Doctor: {appointments.find(a => a.status === "In Consultation")?.doctor_name || "Dr. Sarah Connor"}
                </span>
              </div>
            </div>

            {/* Waiting List queue */}
            <div className="bg-white/5 border border-white/10 rounded-[24px] p-8 flex flex-col justify-between">
              <div>
                <span className="text-[14px] text-slate-400 font-black uppercase tracking-widest block mb-5">Lobby Queue Sequence</span>
                <div className="space-y-4">
                  {appointments.filter(a => a.status === "Waiting").slice(0, 3).map((w, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-[18px]">
                      <div className="flex items-center gap-4">
                        <span className="w-12 h-12 bg-white/10 rounded-[12px] flex items-center justify-center font-black text-[22px] text-primary">
                          {w.token_no}
                        </span>
                        <div>
                          <span className="text-[16px] font-black block uppercase">{w.patient_name}</span>
                          <span className="text-[11px] text-slate-400 block mt-0.5">{w.doctor_name}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block text-[11px] text-slate-400 font-bold">OPD Room</span>
                        <span className="block text-[12px] text-warning font-black mt-0.5">Wait: ~12 Mins</span>
                      </div>
                    </div>
                  ))}
                  {appointments.filter(a => a.status === "Waiting").length === 0 && (
                    <div className="text-center py-10 text-slate-400 text-[12px] font-bold">
                      No waiting tokens in lobby sequence.
                    </div>
                  )}
                </div>
              </div>

              {/* Status footer ticker */}
              <div className="border-t border-white/10 pt-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
                <span className="text-[12px] text-slate-400 font-bold">Waiting monitor refresh online. Automatic updates enabled.</span>
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="border-t border-white/10 pt-5 flex justify-between items-center text-slate-400 text-[11.5px] font-bold">
            <span>Calibrated automatically based on doctor checkouts logs.</span>
            <span>Aegis waiting display engine v2.0</span>
          </div>

        </div>
      )}

    </div>
  );
}
