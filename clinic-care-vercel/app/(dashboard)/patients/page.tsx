"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db, DBWhatsAppLog } from "@/lib/db";
import {
  Users,
  Plus,
  Search,
  Filter,
  Download,
  Calendar,
  Phone,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
  ArrowLeft,
  MessageSquare,
  Activity,
  CreditCard,
  User,
  FileText,
  Briefcase,
  Trash2,
  TrendingUp,
  FileDown,
  ArrowUpRight,
  UserPlus2,
  Heart,
  BadgeAlert,
  ClipboardList,
  Upload,
  UserCheck,
  ChevronRight,
  Eye,
  Camera,
  Share2,
  RefreshCw,
  Send,
  Check
} from "lucide-react";

// Detailed Indian Clinic Patient Mock Data
const initialPatients = [
  {
    id: "PT-4829",
    name: "Aarav Sharma",
    age: "42 Yrs",
    gender: "Male",
    phone: "+91 98765 43210",
    lastVisit: "May 27, 2026",
    doctor: "Dr. Sarah Connor",
    paymentStatus: "Paid",
    followUpStatus: "Active", // Green
    followUpDate: "Jun 02, 2026",
    condition: "Type-2 Diabetes",
    allergies: "Penicillin",
    bloodGroup: "O+",
    address: "Indiranagar, Bengaluru, Karnataka",
    referredBy: "Dr. K. Raghavan",
    emergencyContact: "Neha Sharma (Wife) - +91 98765 43211",
    timeline: [
      { type: "consultation", desc: "Diabetes post-prandial review. Prescribed Tab. Glycomet GP 1mg.", doctor: "Dr. Sarah Connor", date: "May 27, 2026 • 10:30 AM" },
      { type: "bill", desc: "Generated Invoice #INV-2026-902 for ₹450 (CGST 9% + SGST 9%).", doctor: "Billing Desk", date: "May 27, 2026 • 10:45 AM" },
      { type: "payment", desc: "UPI payment of ₹450 cleared successfully via GPay.", doctor: "Billing Desk", date: "May 27, 2026 • 10:46 AM" },
      { type: "whatsapp", desc: "WhatsApp prescription link & digital bill dispatched.", doctor: "Aegis Dispatcher", date: "May 27, 2026 • 10:47 AM" }
    ],
    prescriptions: [
      { name: "Tab. Glycomet GP 1mg", dose: "1-0-1", timing: "After Meal", duration: "30 Days" },
      { name: "Tab. Telma 40mg", dose: "1-0-0", timing: "Before Meal", duration: "30 Days" }
    ],
    bills: [
      { invoiceNo: "INV-2026-902", date: "May 27, 2026", total: "₹450", status: "Paid", items: "Consultation + Diagnostic co-pay" }
    ],
    reports: [
      { name: "HbA1c Blood Report.pdf", date: "May 26, 2026", size: "1.2 MB", category: "Lab" }
    ],
    followUps: [
      { date: "Jun 02, 2026", type: "OPD Visit", status: "Scheduled" }
    ]
  },
  {
    id: "PT-9021",
    name: "Priyanshi Sen",
    age: "29 Yrs",
    gender: "Female",
    phone: "+91 99123 45678",
    lastVisit: "May 25, 2026",
    doctor: "Dr. Shaun Murphy",
    paymentStatus: "Pending",
    followUpStatus: "Due Soon", // Amber
    followUpDate: "May 29, 2026",
    condition: "Chronic Asthma",
    allergies: "Sulfa Drugs",
    bloodGroup: "B-",
    address: "Koramangala, Bengaluru, Karnataka",
    referredBy: "Self",
    emergencyContact: "Amit Sen (Brother) - +91 99123 45699",
    timeline: [
      { type: "consultation", desc: "Asthma inhaler dosage calibration. Prescribed Syr. Ascoril LS.", doctor: "Dr. Shaun Murphy", date: "May 25, 2026 • 11:00 AM" },
      { type: "whatsapp", desc: "WhatsApp outreach reminder dispatched.", doctor: "Aegis Dispatcher", date: "May 27, 2026 • 09:15 AM" }
    ],
    prescriptions: [
      { name: "Syr. Ascoril LS (10ml)", dose: "1-1-1", timing: "After Meal", duration: "5 Days" },
      { name: "Budecort Inhaler 200mcg", dose: "1-0-1", timing: "Before Meal", duration: "15 Days" }
    ],
    bills: [
      { invoiceNo: "INV-2026-891", date: "May 25, 2026", total: "₹350", status: "Pending", items: "Nebulisation Room Charges" }
    ],
    reports: [
      { name: "Spirometry Pulmonary Function.pdf", date: "May 25, 2026", size: "2.4 MB", category: "Radiology" }
    ],
    followUps: [
      { date: "May 29, 2026", type: "Teleconsultation", status: "Scheduled" }
    ]
  },
  {
    id: "PT-7718",
    name: "Rajesh Patel",
    age: "61 Yrs",
    gender: "Male",
    phone: "+91 97890 12345",
    lastVisit: "May 20, 2026",
    doctor: "Dr. Gregory House",
    paymentStatus: "Pending",
    followUpStatus: "Overdue", // Red
    followUpDate: "May 24, 2026",
    condition: "Hypertension",
    allergies: "None",
    bloodGroup: "A+",
    address: "HSR Layout, Bengaluru, Karnataka",
    referredBy: "Dr. M. Patel",
    emergencyContact: "Ketan Patel (Son) - +91 97890 12399",
    timeline: [
      { type: "consultation", desc: "Hypertension follow-up. Advised sodium restriction.", doctor: "Dr. Gregory House", date: "May 20, 2026 • 11:30 AM" }
    ],
    prescriptions: [
      { name: "Tab. Cilacar 10mg", dose: "0-0-1", timing: "After Meal", duration: "30 Days" }
    ],
    bills: [
      { invoiceNo: "INV-2026-804", date: "May 20, 2026", total: "₹600", status: "Pending", items: "Consultation + BP Holter Test" }
    ],
    reports: [],
    followUps: [
      { date: "May 24, 2026", type: "OPD Visit", status: "Overdue" }
    ]
  },
  {
    id: "PT-1038",
    name: "Anjali Gupta",
    age: "34 Yrs",
    gender: "Female",
    phone: "+91 96543 21098",
    lastVisit: "May 15, 2026",
    doctor: "Dr. Meredith Grey",
    paymentStatus: "Paid",
    followUpStatus: "None",
    followUpDate: "",
    condition: "Pregnancy Routine",
    allergies: "Aspirin",
    bloodGroup: "O-",
    address: "Whitefield, Bengaluru, Karnataka",
    referredBy: "Dr. Sarah Connor",
    emergencyContact: "Sanjay Gupta (Husband) - +91 96543 21000",
    timeline: [
      { type: "consultation", desc: "Obstetrics routine scanning check. Vitals stable.", doctor: "Dr. Meredith Grey", date: "May 15, 2026 • 09:00 AM" }
    ],
    prescriptions: [
      { name: "Tab. Folvite 5mg", dose: "1-0-0", timing: "After Meal", duration: "90 Days" }
    ],
    bills: [
      { invoiceNo: "INV-2026-788", date: "May 15, 2026", total: "₹1,200", status: "Paid", items: "Consultation + Ultrasound Scanning" }
    ],
    reports: [
      { name: "Ultrasound Obstetric Scan.pdf", date: "May 15, 2026", size: "4.8 MB", category: "Radiology" }
    ],
    followUps: []
  },
  {
    id: "PT-2490",
    name: "Vikram Malhotra",
    age: "52 Yrs",
    gender: "Male",
    phone: "+91 95432 10987",
    lastVisit: "May 27, 2026",
    doctor: "Dr. Sarah Connor",
    paymentStatus: "Paid",
    followUpStatus: "Active",
    followUpDate: "Jun 15, 2026",
    condition: "Chronic Gout",
    allergies: "None",
    bloodGroup: "AB+",
    address: "Jayanagar, Bengaluru, Karnataka",
    referredBy: "Self",
    emergencyContact: "Kiran Malhotra (Wife) - +91 95432 10900",
    timeline: [
      { type: "consultation", desc: "Uric Acid review. Advised purine-free diet.", doctor: "Dr. Sarah Connor", date: "May 27, 2026 • 09:45 AM" }
    ],
    prescriptions: [
      { name: "Tab. Feburic 40mg", dose: "1-0-0", timing: "After Meal", duration: "15 Days" }
    ],
    bills: [
      { invoiceNo: "INV-2026-850", date: "May 27, 2026", total: "₹450", status: "Paid", items: "Consultation Fee" }
    ],
    reports: [
      { name: "Serum Uric Acid Level.pdf", date: "May 26, 2026", size: "0.9 MB", category: "Lab" }
    ],
    followUps: [
      { date: "Jun 15, 2026", type: "Diagnostic Review", status: "Scheduled" }
    ]
  }
];

export default function PatientsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [patients, setPatients] = useState<any[]>([]);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const clinicId = user?.clinic_id || "";
    const firstTimeKey = clinicId ? `aegis_first_time_${clinicId}` : "aegis_first_time";
    const firstTime = localStorage.getItem(firstTimeKey) === "true";
    setIsFirstTime(firstTime);

    const loadPatients = async () => {
      const list = await db.patients.list(clinicId);
      const mapped = list.map((p: any) => ({
        id: p.patient_id,
        name: p.name,
        age: p.age,
        gender: p.gender,
        phone: p.phone,
        lastVisit: p.last_visit || "May 27, 2026",
        doctor: p.doctor || user?.name || "Dr. Sarah Connor",
        paymentStatus: p.payment_status || "Paid",
        followUpStatus: p.follow_up_status || "Active",
        followUpDate: p.follow_up_date || "Jun 02, 2026",
        condition: p.condition || "None",
        allergies: p.allergies || "None",
        bloodGroup: p.blood_group || "O+",
        address: p.address || "",
        referredBy: p.referred_by || "Self",
        emergencyContact: p.emergency_contact || "None",
        timeline: p.timeline || [
          { type: "consultation", desc: `Patient registered under condition ${p.condition || 'None'}.`, doctor: user?.name || "Dr. Connor", date: "May 27, 2026 • 10:30 AM" }
        ],
        prescriptions: p.prescriptions || [],
        bills: p.bills || [],
        reports: p.reports || [],
        followUps: p.followUps || []
      }));
      setPatients(mapped);
    };

    loadPatients();

    window.addEventListener("aegis_data_synced", loadPatients);
    window.addEventListener("sync_queue_updated", loadPatients);

    return () => {
      window.removeEventListener("aegis_data_synced", loadPatients);
      window.removeEventListener("sync_queue_updated", loadPatients);
    };
  }, [user]);

  useEffect(() => {
    const targetPatientId = sessionStorage.getItem("aegis_select_patient");
    if (targetPatientId && patients.length > 0) {
      const match = patients.find(p => p.id === targetPatientId || p.patient_id === targetPatientId);
      if (match) {
        setSelectedPatient(match);
        sessionStorage.removeItem("aegis_select_patient");
      }
    }
  }, [patients]);

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const patientsPerPage = 10;

  // Search input debouncing effect
  useEffect(() => {
    setIsSearching(true);
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
      setCurrentPage(1); // Reset to page 1 on new search
      setIsSearching(false);
    }, 250);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const handlePageChange = (page: number) => {
    setIsSearching(true);
    setCurrentPage(page);
    setTimeout(() => setIsSearching(false), 350);
  };

  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedPatient, setSelectedPatient] = useState<typeof initialPatients[0] | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Quick Add Patient Form States
  const [tempPatientId, setTempPatientId] = useState("");
  const [registrationMode, setRegistrationMode] = useState<"quick" | "detailed">("quick");
  const [quickName, setQuickName] = useState("");
  const [quickPhone, setQuickPhone] = useState("");
  const [quickAge, setQuickAge] = useState("");
  const [quickGender, setQuickGender] = useState("Male");
  const [quickAddress, setQuickAddress] = useState("");
  const [quickBlood, setQuickBlood] = useState("A+");
  const [quickAllergies, setQuickAllergies] = useState("");
  const [quickReferredBy, setQuickReferredBy] = useState("Self");
  const [quickEmergencyContact, setQuickEmergencyContact] = useState("");
  
  // Profile Tabs
  const [profileTab, setProfileTab] = useState("timeline");

  // File Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const creatingPatientRef = useRef(false);
  const collectingUpiRef = useRef(false);
  const savingFollowupRef = useRef(false);
  const savingReportRef = useRef(false);

  // WhatsApp Dialog States
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [whatsappMsg, setWhatsappMsg] = useState("");
  const [whatsappType, setWhatsappType] = useState<"prescription" | "bill" | "report" | "reminder">("reminder");
  const [whatsappTargetName, setWhatsappTargetName] = useState("");
  const [whatsappDeliveryStatus, setWhatsappDeliveryStatus] = useState<"pending" | "sent" | "delivered">("pending");

  // Follow-up Scheduler Modal
  const [followUpModalOpen, setFollowUpModalOpen] = useState(false);
  const [followUpDays, setFollowUpDays] = useState(7);
  const [followUpType, setFollowUpType] = useState("OPD Visit");

  // Scan Simulation Modal
  const [scanReportModalOpen, setScanReportModalOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedStep, setScannedStep] = useState(0); // 0: Idle, 1: Align, 2: Process, 3: Success


  const triggerBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 4000);
  };

  // Indian Mobile Auto-Formatter (+91 XXXXX XXXXX)
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const digits = rawVal.replace(/\D/g, "");
    
    if (digits.length === 0) {
      setQuickPhone("");
      return;
    }

    // Format strictly for Indian numbers: +91 5digits 5digits
    if (digits.startsWith("91") && digits.length > 2) {
      const actualNumber = digits.slice(2, 12);
      let formatted = "+91 ";
      if (actualNumber.length <= 5) {
        formatted += actualNumber;
      } else {
        formatted += actualNumber.slice(0, 5) + " " + actualNumber.slice(5);
      }
      setQuickPhone(formatted);
    } else {
      const actualNumber = digits.slice(0, 10);
      let formatted = "+91 ";
      if (actualNumber.length <= 5) {
        formatted += actualNumber;
      } else {
        formatted += actualNumber.slice(0, 5) + " " + actualNumber.slice(5);
      }
      setQuickPhone(formatted);
    }
  };

  // Duplicate Check: alerts user in real time
  const isDuplicate = 
    quickPhone.replace(/\D/g, "").length >= 10 && 
    patients.some(p => p.phone.replace(/\D/g, "") === quickPhone.replace(/\D/g, ""));

  // Create Patient Handler
  const handleCreatePatient = async (actionType: "save" | "consult" | "bill") => {
    if (creatingPatientRef.current) return;
    if (!quickName.trim()) {
      triggerBanner("Please enter a valid Patient Name.");
      return;
    }
    if (quickPhone.replace(/\D/g, "").length < 10) {
      triggerBanner("Please enter a valid 10-digit Mobile Number.");
      return;
    }

    creatingPatientRef.current = true;
    const newId = tempPatientId || `PT-${Math.floor(1000 + Math.random() * 9000)}`;
    const clinicId = user?.clinic_id || "";

    setIsLoading(true);
    try {
      const created = await db.patients.create(clinicId, {
        patient_id: newId,
        name: quickName,
        age: quickAge ? `${quickAge} Yrs` : "N/A",
        gender: quickGender,
        phone: quickPhone,
        condition: "General Physical",
        allergies: registrationMode === "detailed" ? (quickAllergies || "None") : "None",
        blood_group: registrationMode === "detailed" ? quickBlood : "O+",
        address: registrationMode === "detailed" ? (quickAddress || "Local OPD Registry") : "Local OPD Registry",
        referred_by: quickReferredBy || "Self",
        emergency_contact: registrationMode === "detailed" ? (quickEmergencyContact || "None") : "None",
        vitals: { bp: "120/80 mmHg", spo2: "98%", temp: "98.6 °F", pulse: "72 bpm" },
        history: "No history recorded."
      });

      const newPt = {
        id: created.patient_id,
        name: created.name,
        age: created.age,
        gender: created.gender,
        phone: created.phone,
        lastVisit: "May 27, 2026",
        doctor: user?.name || "Dr. Sarah Connor",
        paymentStatus: actionType === "bill" ? "Pending" : "Paid",
        followUpStatus: "None",
        followUpDate: "",
        condition: created.condition || "General Physical",
        allergies: created.allergies || "None",
        bloodGroup: created.blood_group || "O+",
        address: created.address || "",
        referredBy: created.referred_by || "Self",
        emergencyContact: created.emergency_contact || "None",
        timeline: [
          { type: "consultation", desc: `Registered patient profile via Aegis ${registrationMode.toUpperCase()} Form.`, doctor: "Receptionist Anjali", date: "May 27, 2026 • 09:00 PM" }
        ],
        prescriptions: [],
        bills: actionType === "bill" ? [
          { invoiceNo: `INV-2026-${Math.floor(100 + Math.random() * 900)}`, date: "May 27, 2026", total: "₹450", status: "Pending", items: "General OPD Consultation" }
        ] : [],
        reports: [],
        followUps: []
      };

      setPatients(prev => [newPt, ...prev]);
      setAddModalOpen(false);

      const firstTimeKey = clinicId ? `aegis_first_time_${clinicId}` : "aegis_first_time";
      if (localStorage.getItem(firstTimeKey) === "true") {
        const taskKey = clinicId ? `aegis_task_add_patient_${clinicId}` : "aegis_task_add_patient";
        localStorage.setItem(taskKey, "true");
        window.dispatchEvent(new Event("checklist_update"));
      }

      // Dispatch sync events to refresh OPD queue, stats and lists
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));

      // Reset Form
      setQuickName("");
      setQuickPhone("");
      setQuickAge("");
      setQuickGender("Male");
      setQuickAddress("");
      setQuickBlood("A+");
      setQuickAllergies("");
      setQuickReferredBy("Self");
      setQuickEmergencyContact("");
      setTempPatientId("");

      // Handle Actions
      if (actionType === "save") {
        triggerBanner(`Patient ${newPt.name} saved successfully.`);
      } else if (actionType === "consult") {
        router.push(`/consultation?patientId=${newPt.id}`);
      } else if (actionType === "bill") {
        router.push(`/billing?patientId=${newPt.id}`);
      }
    } catch (err) {
      console.error("Patient register failed:", err);
      triggerBanner("Error registering patient profile.");
    } finally {
      creatingPatientRef.current = false;
      setIsLoading(false);
    }
  };

  // WhatsApp reminder Dispatch
  const sendWhatsAppReminder = (name: string) => {
    setWhatsappTargetName(name);
    setWhatsappType("reminder");
    setWhatsappMsg(`Hello ${name}, this is a friendly reminder for your scheduled clinical check-up at Apollo Clinic. Please let us know if you need to reschedule.`);
    setWhatsappDeliveryStatus("pending");
    setWhatsappModalOpen(true);
  };

  const triggerWhatsAppCustom = (type: "prescription" | "bill" | "report" | "reminder", pt: any) => {
    setWhatsappTargetName(pt.name);
    setWhatsappType(type);
    
    // Load message template
    let templatesStr = localStorage.getItem("aegis_msg_templates");
    let templates = {
      appointment: "Hi [Patient], your appointment is confirmed at [Time] with [Doctor] at [Clinic].",
      followup: "Hi [Patient], this is a reminder for your follow-up checkup with [Doctor] on [Date].",
      payment: "Hi [Patient], pending payment of [Dues] is due for [Invoice]. Clear via UPI: [Link].",
      prescription: "Hi [Patient], your digital Rx prescription from [Doctor] is ready: [Link].",
      report: "Hi [Patient], your medical test report ([Report]) is ready. View here: [Link]."
    };
    if (templatesStr) {
      try {
        templates = JSON.parse(templatesStr);
      } catch (e) {}
    }

    const templateType = type === "bill" ? "payment" : type === "reminder" ? "followup" : type;
    const template = (templates as any)[templateType] || (templates as any)[templateType];
    
    let msg = template
      .replace(/\[Patient\]/g, pt.name)
      .replace(/\[Clinic\]/g, "APOLLO CLINIC")
      .replace(/\[Doctor\]/g, pt.doctor || "Dr. Sarah Connor")
      .replace(/\[Link\]/g, `https://aegis-health.in/${type === "prescription" ? "rx" : type === "bill" ? "pay" : "report"}/${pt.id}`);

    if (templateType === "followup") {
      msg = msg.replace(/\[Date\]/g, pt.followUpDate || "Jun 02, 2026");
    } else if (templateType === "payment") {
      const activeBill = pt.bills && pt.bills.length > 0 ? pt.bills[0] : null;
      const duesStr = activeBill ? activeBill.total : "₹450";
      const invoiceNo = activeBill ? activeBill.invoiceNo : "INV-2026-902";
      msg = msg
        .replace(/\[Dues\]/g, duesStr)
        .replace(/\[Invoice\]/g, invoiceNo);
    } else if (templateType === "report") {
      const activeReport = pt.reports && pt.reports.length > 0 ? pt.reports[0] : null;
      msg = msg.replace(/\[Report\]/g, activeReport ? activeReport.name : "HbA1c Blood Report");
    }

    setWhatsappMsg(msg);
    setWhatsappDeliveryStatus("pending");
    setWhatsappModalOpen(true);
  };

  const handleDispatchWhatsApp = async () => {
    if (!selectedPatient) return;
    setWhatsappDeliveryStatus("sent");
    triggerBanner("WhatsApp payload dispatched via Aegis Gateway.");

    const clinicId = user?.clinic_id || "default";
    const logPayload: DBWhatsAppLog = {
      recipient_phone: selectedPatient.phone,
      message_type: whatsappType.charAt(0).toUpperCase() + whatsappType.slice(1),
      status: "sent",
      sent_by: user?.name || "OPD Front Desk",
      payload: {
        patient_name: selectedPatient.name,
        message_text: whatsappMsg,
        document_id: whatsappType === "prescription" ? "Rx-Mock" : whatsappType === "bill" ? "INV-Mock" : "Doc-Mock"
      }
    };

    try {
      const newLog = await db.whatsappLogs.create(clinicId, logPayload);

      setTimeout(async () => {
        setWhatsappDeliveryStatus("delivered");
        triggerBanner("WhatsApp message read by patient (Double blue checkmarks).");

        if (newLog.id) {
          await db.whatsappLogs.updateStatus(clinicId, newLog.id, "delivered");
        }

        // Also log it to timeline
        setPatients(prev => prev.map(p => {
          if (p.id === selectedPatient.id) {
            const updatedTimeline = [
              { type: "whatsapp", desc: `Dispatched WhatsApp ${whatsappType} notification: "${whatsappMsg.substring(0, 40)}..."`, doctor: "Aegis Dispatcher", date: "May 27, 2026 • Just Now" },
              ...p.timeline
            ];
            const updatedPt = { ...p, timeline: updatedTimeline };
            setSelectedPatient(updatedPt);
            return updatedPt;
          }
          return p;
        }));
      }, 2000);
    } catch (e) {
      console.error(e);
      triggerBanner("Error sending WhatsApp outreach.");
    }
  };

  // UPI collection handler
  const handleCollectUPI = async (id: string, amount: string) => {
    if (collectingUpiRef.current) return;
    collectingUpiRef.current = true;
    const clinicId = user?.clinic_id || "";
    try {
      const allBills = await db.bills.list(clinicId);
      const pendingBills = allBills.filter(
        (b: any) =>
          (b.patient_id === id || b.patient_code === id) &&
          b.status !== "Paid"
      );

      if (pendingBills.length > 0) {
        const targetBill = pendingBills[0];
        await db.bills.updateStatus(clinicId, targetBill.invoice_no, "Paid", targetBill.grand_total, 0);
      }

      const patientRecord = patients.find(p => p.id === id);
      if (patientRecord) {
        const updatedBills = (patientRecord.bills || []).map((b: any) => ({ ...b, status: "Paid" }));
        const updatedTimeline = [
          { type: "payment", desc: `UPI payment of ${amount} cleared via GPay scan code.`, doctor: "Billing Desk", date: "May 27, 2026 • Just Now" },
          ...(patientRecord.timeline || [])
        ];
        await db.patients.update(clinicId, id, {
          payment_status: "Paid",
          bills: updatedBills,
          timeline: updatedTimeline
        } as any);
      }

      triggerBanner(`UPI collection of ${amount} cleared via GPay/PhonePe.`);
      window.dispatchEvent(new Event("aegis_data_synced"));
    } catch (err) {
      console.error("UPI collection failed:", err);
      triggerBanner("Error clearing UPI payment.");
    } finally {
      collectingUpiRef.current = false;
    }
  };

  // Follow-up Booking Handler
  const handleSaveFollowUp = async () => {
    if (savingFollowupRef.current) return;
    if (!selectedPatient) return;
    savingFollowupRef.current = true;
    const clinicId = user?.clinic_id || "";
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + followUpDays);
    const dateStr = targetDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
    const targetIsoDate = new Date(targetDate.getTime() - targetDate.getTimezoneOffset() * 60000).toISOString().split('T')[0];

    try {
      await db.followups.create(clinicId, {
        patient_id: selectedPatient.id,
        patient_name: selectedPatient.name,
        patient_phone: selectedPatient.phone,
        patient_code: selectedPatient.id,
        patient_condition: selectedPatient.condition || "General OPD",
        date: targetIsoDate,
        status: "Scheduled",
        notes: `Booked follow-up callback [${followUpType}] in ${followUpDays} Days.`
      });

      const updatedTimeline = [
        { type: "consultation", desc: `Booked follow-up callback [${followUpType}] in ${followUpDays} Days.`, doctor: "Aegis Scheduler", date: "May 27, 2026 • Just Now" },
        ...(selectedPatient.timeline || [])
      ];
      const updatedFollowUps = selectedPatient.followUps ? [...selectedPatient.followUps, { date: dateStr, type: followUpType, status: "Scheduled" }] : [{ date: dateStr, type: followUpType, status: "Scheduled" }];

      await db.patients.update(clinicId, selectedPatient.id, {
        follow_up_status: "Active",
        follow_up_date: dateStr,
        timeline: updatedTimeline,
        followUps: updatedFollowUps
      } as any);

      setFollowUpModalOpen(false);
      triggerBanner(`Follow-up scheduled on ${dateStr} (${followUpType}).`);
      window.dispatchEvent(new Event("aegis_data_synced"));
    } catch (err) {
      console.error("Save follow-up failed:", err);
      triggerBanner("Error booking follow-up callback.");
    } finally {
      savingFollowupRef.current = false;
    }
  };

  // Report scanning simulator
  const handleStartScan = () => {
    setIsScanning(true);
    setScannedStep(1);
    
    // Simulate Alignment
    setTimeout(() => {
      setScannedStep(2); // Processing
      setTimeout(() => {
        setScannedStep(3); // Success
        setIsScanning(false);
      }, 2000);
    }, 1500);
  };

  const handleSaveScannedReport = async () => {
    if (savingReportRef.current) return;
    if (!selectedPatient) return;
    savingReportRef.current = true;
    const clinicId = user?.clinic_id || "";
    const newReport = {
      name: `Scanned_Report_${Math.floor(100 + Math.random() * 900)}.pdf`,
      date: "May 27, 2026",
      size: "1.4 MB",
      category: "Lab"
    };

    try {
      await db.reports.create(clinicId, {
        patientId: selectedPatient.id,
        patientName: selectedPatient.name,
        category: "Lab Report",
        name: newReport.name,
        tag: "Routine",
        size: newReport.size,
        uploadedBy: user?.name || "Lab Assistant",
        reviewStatus: "Pending",
        shareStatus: "Pending",
        whatsappStatus: "pending",
        details: {
          parameter: "Scanned Document",
          interpretation: "Awaiting clinical review"
        }
      });

      const updatedReports = [...(selectedPatient.reports || []), newReport];
      const updatedTimeline = [
        { type: "report", desc: `Document scanned & uploaded: ${newReport.name}`, doctor: "Lab Assistant", date: "May 27, 2526 • Just Now" },
        ...(selectedPatient.timeline || [])
      ];

      await db.patients.update(clinicId, selectedPatient.id, {
        reports: updatedReports,
        timeline: updatedTimeline
      } as any);

      setScanReportModalOpen(false);
      setScannedStep(0);
      triggerBanner("Camera scan document saved directly to Vault.");
      window.dispatchEvent(new Event("aegis_data_synced"));
    } catch (err) {
      console.error("Save scanned report failed:", err);
      triggerBanner("Error saving scanned document.");
    } finally {
      savingReportRef.current = false;
    }
  };

  // File Upload Simulator
  const triggerReportUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleReportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (savingReportRef.current) return;
    if (e.target.files && e.target.files.length > 0 && selectedPatient) {
      savingReportRef.current = true;
      const clinicId = user?.clinic_id || "";
      const file = e.target.files[0];
      const newReport = {
        name: file.name,
        date: "May 27, 2026",
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        category: "Other"
      };

      try {
        await db.reports.create(clinicId, {
          patientId: selectedPatient.id,
          patientName: selectedPatient.name,
          category: "Other",
          name: file.name,
          tag: "Routine",
          size: newReport.size,
          uploadedBy: user?.name || "Lab Assistant",
          reviewStatus: "Pending",
          shareStatus: "Pending",
          whatsappStatus: "pending",
          details: {
            parameter: "Uploaded File",
            interpretation: "Uploaded via Patient Directory"
          }
        });

        const updatedReports = [...(selectedPatient.reports || []), newReport];
        const updatedTimeline = [
          { type: "report", desc: `Lab Diagnostic Report uploaded: ${file.name}`, doctor: "Lab Assistant", date: "May 27, 2026 • Just Now" },
          ...(selectedPatient.timeline || [])
        ];

        await db.patients.update(clinicId, selectedPatient.id, {
          reports: updatedReports,
          timeline: updatedTimeline
        } as any);

        triggerBanner(`Successfully uploaded ${file.name} to patient vault.`);
        window.dispatchEvent(new Event("aegis_data_synced"));
      } catch (err) {
        console.error("Upload report file failed:", err);
        triggerBanner("Error uploading report file.");
      } finally {
        savingReportRef.current = false;
      }
    }
  };

  // Live filtered patient list
  const filteredPatients = patients.filter(pt => {
    const q = debouncedSearchQuery.toLowerCase().trim();
    const cleanPhone = (pt.phone || "").replace(/\D/g, "");
    const cleanQuery = q.replace(/\D/g, "");
    
    const matchesSearch = 
      pt.name.toLowerCase().includes(q) ||
      (cleanQuery ? cleanPhone.includes(cleanQuery) : false) ||
      pt.id.toLowerCase().includes(q) ||
      pt.condition.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    // 2. Active Tab Filters
    if (activeFilter === "All") return true;
    if (activeFilter === "Today") return pt.lastVisit === "May 27, 2026";
    if (activeFilter === "Follow-up") return pt.followUpStatus !== "None";
    if (activeFilter === "New Patient") return pt.id === "PT-1038" || pt.id === "PT-9021"; // Simulated recent
    if (activeFilter === "Returning Patient") return pt.followUpStatus === "Active";
    if (activeFilter === "Pending Payment") return pt.paymentStatus === "Pending";
    if (activeFilter === "Chronic") {
      return ["Type-2 Diabetes", "Chronic Asthma", "Hypertension", "Chronic Gout"].includes(pt.condition);
    }
    return true;
  });

  const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * patientsPerPage,
    currentPage * patientsPerPage
  );

  // Calculate totals
  const pendingPaymentsSum = patients
    .filter((p: any) => p.paymentStatus === "Pending")
    .reduce((sum: number, p: any) => sum + p.bills.filter((b: any) => b.status === "Pending").reduce((s: number, b: any) => s + parseFloat(b.total.replace(/[^\d]/g, "")), 0), 0);

  return (
    <div className="space-y-6 pb-16 relative">
      {/* Toast banner notifier */}
      {bannerMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-slate-900 border border-slate-800 text-white text-[12px] font-bold rounded-full shadow-xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-primary" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {/* Hidden file input for report uploads */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleReportFileChange} 
        className="hidden" 
        accept=".pdf,.png,.jpg,.jpeg"
      />

      {/* Transition: View Profile Page vs List Page */}
      {selectedPatient ? (
        // ==========================================
        // SECTION 3: PATIENT PROFILE PAGE
        // ==========================================
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Back button and profile action toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/70 border border-slate-200/50 p-4 rounded-[18px] glass-card">
            <button
              onClick={() => setSelectedPatient(null)}
              className="flex items-center gap-2 text-text-sub hover:text-primary font-bold text-[12.5px] transition-colors focus:outline-none"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Patients Directory</span>
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <button 
                onClick={() => router.push(`/consultation?patientId=${selectedPatient.id}`)}
                className="px-3.5 h-9 bg-primary text-white text-[11px] font-extrabold rounded-[12px] hover:shadow-md hover:shadow-primary/10 transition-all flex items-center gap-1.5 focus:outline-none"
              >
                <Activity className="w-3.5 h-3.5" />
                Create Prescription
              </button>
              <button 
                onClick={() => router.push(`/billing?patientId=${selectedPatient.id}`)}
                className="px-3.5 h-9 bg-warning text-white text-[11px] font-extrabold rounded-[12px] hover:shadow-md hover:shadow-warning/10 transition-all flex items-center gap-1.5 focus:outline-none"
              >
                <CreditCard className="w-3.5 h-3.5" />
                Generate Bill
              </button>
              <button 
                onClick={() => triggerWhatsAppCustom("reminder", selectedPatient)}
                className="px-3.5 h-9 bg-white border border-slate-200 hover:bg-slate-50 text-text-sub text-[11px] font-extrabold rounded-[12px] transition-all flex items-center gap-1.5 focus:outline-none shadow-sm"
              >
                <MessageSquare className="w-3.5 h-3.5 text-success" />
                Send WhatsApp
              </button>
              <button 
                onClick={() => setFollowUpModalOpen(true)}
                className="px-3.5 h-9 bg-white border border-slate-200 hover:bg-slate-50 text-text-sub text-[11px] font-extrabold rounded-[12px] transition-all flex items-center gap-1.5 focus:outline-none shadow-sm"
              >
                <Calendar className="w-3.5 h-3.5 text-primary" />
                Book Follow-up
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Sticky Summary Card */}
            <div className="space-y-6 lg:sticky lg:top-20 h-fit">
              <div className="glass-card p-5 rounded-[20px] relative overflow-hidden flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-[22px] bg-gradient-to-tr from-primary/15 to-secondary/15 border border-primary/20 flex items-center justify-center font-bold text-primary text-[20px] shadow-sm mb-4">
                  {selectedPatient.name.split(" ").map(n => n[0]).join("")}
                </div>
                <h3 className="text-[16px] font-extrabold text-text-main">{selectedPatient.name}</h3>
                <span className="text-[10px] text-text-muted font-bold tracking-widest uppercase mt-0.5">{selectedPatient.id}</span>

                <div className="w-full border-t border-slate-100 my-4 pt-4 space-y-2.5 text-left text-[11.5px] font-bold text-text-sub">
                  <div className="flex justify-between">
                    <span className="text-text-muted font-medium">Age & Gender</span>
                    <span className="text-text-main">{selectedPatient.age} • {selectedPatient.gender}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted font-medium">Contact Phone</span>
                    <span className="text-text-main">{selectedPatient.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted font-medium">Blood Group</span>
                    <span className="text-text-main px-2 py-0.5 bg-danger/10 text-danger rounded-md text-[10px] font-black">{selectedPatient.bloodGroup}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted font-medium">Primary Condition</span>
                    <span className="text-primary font-extrabold">{selectedPatient.condition}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted font-medium">Allergy Flags</span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                      selectedPatient.allergies === "None" 
                        ? "bg-slate-100 text-text-muted" 
                        : "bg-danger/10 text-danger border border-danger/20"
                    }`}>
                      {selectedPatient.allergies}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted font-medium">Referred By</span>
                    <span className="text-text-main font-semibold">{selectedPatient.referredBy || "Self"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted font-medium">Emergency Contact</span>
                    <span className="text-text-main font-semibold text-[10px]">{selectedPatient.emergencyContact || "None"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted font-medium">Payment Dues</span>
                    <span className={selectedPatient.paymentStatus === "Pending" ? "text-warning font-black" : "text-success font-black"}>
                      {selectedPatient.paymentStatus === "Pending" ? "₹450 Pending" : "Cleared"}
                    </span>
                  </div>
                </div>

                <div className="w-full bg-slate-50 border border-slate-100 rounded-[14px] p-3 text-left">
                  <span className="block text-[9.5px] text-text-muted font-bold uppercase tracking-wider mb-1">Clinic Address</span>
                  <p className="text-[10.5px] text-text-main leading-relaxed font-semibold">{selectedPatient.address}</p>
                </div>

                {/* Additional Sidebar Quick Actions Panel */}
                <div className="w-full border-t border-slate-150/60 mt-4 pt-4 space-y-2">
                  <span className="block text-left text-[9px] text-text-muted font-bold uppercase tracking-wider">Profile Quick Actions</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => triggerWhatsAppCustom("prescription", selectedPatient)}
                      className="h-8 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-bold text-text-sub flex items-center justify-center gap-1 focus:outline-none"
                    >
                      <Share2 className="w-3 h-3 text-success" />
                      Share Rx
                    </button>
                    <button
                      onClick={() => setScanReportModalOpen(true)}
                      className="h-8 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-bold text-text-sub flex items-center justify-center gap-1 focus:outline-none"
                    >
                      <Camera className="w-3 h-3 text-primary" />
                      Scan File
                    </button>
                    <button
                      onClick={triggerReportUpload}
                      className="h-8 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-bold text-text-sub flex items-center justify-center gap-1 focus:outline-none"
                    >
                      <Upload className="w-3 h-3 text-primary" />
                      Upload File
                    </button>
                    <button
                      onClick={() => triggerWhatsAppCustom("bill", selectedPatient)}
                      className="h-8 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-bold text-text-sub flex items-center justify-center gap-1 focus:outline-none"
                    >
                      <Share2 className="w-3 h-3 text-warning" />
                      Share Bill
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Timelines and records */}
            <div className="lg:col-span-2 space-y-6">
              <div className="glass-card rounded-[20px] p-5">
                {/* Tabs bar */}
                <div className="flex border-b border-slate-100 pb-3 gap-2 overflow-x-auto">
                  <button
                    onClick={() => setProfileTab("timeline")}
                    className={`px-3 py-1.5 text-[11px] font-extrabold rounded-lg whitespace-nowrap focus:outline-none transition-all ${
                      profileTab === "timeline"
                        ? "bg-primary/10 text-primary"
                        : "text-text-muted hover:text-text-sub"
                    }`}
                  >
                    Clinical Timeline
                  </button>
                  <button
                    onClick={() => setProfileTab("visits")}
                    className={`px-3 py-1.5 text-[11px] font-extrabold rounded-lg whitespace-nowrap focus:outline-none transition-all ${
                      profileTab === "visits"
                        ? "bg-primary/10 text-primary"
                        : "text-text-muted hover:text-text-sub"
                    }`}
                  >
                    Visits & Follow-ups ({(selectedPatient as any).followUps?.length || 0})
                  </button>
                  <button
                    onClick={() => setProfileTab("prescriptions")}
                    className={`px-3 py-1.5 text-[11px] font-extrabold rounded-lg whitespace-nowrap focus:outline-none transition-all ${
                      profileTab === "prescriptions"
                        ? "bg-primary/10 text-primary"
                        : "text-text-muted hover:text-text-sub"
                    }`}
                  >
                    Active Rx Draft ({selectedPatient.prescriptions.length})
                  </button>
                  <button
                    onClick={() => setProfileTab("bills")}
                    className={`px-3 py-1.5 text-[11px] font-extrabold rounded-lg whitespace-nowrap focus:outline-none transition-all ${
                      profileTab === "bills"
                        ? "bg-primary/10 text-primary"
                        : "text-text-muted hover:text-text-sub"
                    }`}
                  >
                    Billing Receipts
                  </button>
                  <button
                    onClick={() => setProfileTab("reports")}
                    className={`px-3 py-1.5 text-[11px] font-extrabold rounded-lg whitespace-nowrap focus:outline-none transition-all ${
                      profileTab === "reports"
                        ? "bg-primary/10 text-primary"
                        : "text-text-muted hover:text-text-sub"
                    }`}
                  >
                    Medical Reports ({selectedPatient.reports.length})
                  </button>
                </div>

                {/* Tab content area */}
                <div className="pt-5 min-h-[300px]">
                  {/* Visits & Follow-up History Tab */}
                  {profileTab === "visits" && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Scheduled Callback History</span>
                        <button
                          onClick={() => setFollowUpModalOpen(true)}
                          className="px-2.5 h-7.5 bg-primary/10 hover:bg-primary/20 text-primary text-[10px] font-black rounded-lg transition-colors flex items-center gap-1 focus:outline-none"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Book Follow-up
                        </button>
                      </div>

                      {!(selectedPatient as any).followUps || (selectedPatient as any).followUps.length === 0 ? (
                        <div className="text-center py-12 text-text-muted text-[11px]">No follow-up revisits scheduled.</div>
                      ) : (
                        (selectedPatient as any).followUps.map((fu: any, idx: number) => (
                          <div key={idx} className="p-4 bg-slate-50 border border-slate-100 rounded-[16px] text-[11px] font-bold text-text-sub flex justify-between items-center">
                            <div>
                              <span className="text-text-main text-[11.5px] block">{fu.type}</span>
                              <span className="text-[9.5px] text-text-muted mt-0.5 block">Revisit Date: {fu.date}</span>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[9.5px] font-extrabold uppercase ${
                              fu.status === "Scheduled" ? "bg-primary/10 text-primary" : "bg-danger/10 text-danger animate-pulse"
                            }`}>
                              {fu.status}
                            </span>
                          </div>
                        ))
                      )}

                      <div className="border-t border-slate-100 pt-4 space-y-3">
                        <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">OPD Check-in History</span>
                        <div className="flex items-center justify-between p-3.5 bg-white border border-slate-200/60 rounded-[14px] text-[11.5px] font-semibold text-text-sub">
                          <div>
                            <span className="text-text-main font-bold block">Apollo OPD Room 1 Consultation</span>
                            <span className="text-[9.5px] text-text-muted mt-0.5 block">May 27, 2026 • 10:30 AM | Dr. Sarah Connor</span>
                          </div>
                          <span className="px-2.5 py-0.5 bg-success/10 text-success rounded text-[9.5px] font-black uppercase">COMPLETED</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ==========================================
                      SECTION 4: PATIENT CLINICAL TIMELINE
                     ========================================== */}
                  {profileTab === "timeline" && (
                    <div className="space-y-4">
                      {selectedPatient.timeline.map((log, index) => (
                        <div key={index} className="flex gap-4 relative">
                          {/* Dot connector line */}
                          {index !== selectedPatient.timeline.length - 1 && (
                            <div className="absolute left-[13px] top-[26px] bottom-[-20px] w-0.5 bg-slate-100" />
                          )}
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 z-10 shadow-sm ${
                            log.type === "consultation" 
                              ? "bg-primary/10 text-primary" 
                              : log.type === "bill"
                              ? "bg-warning/10 text-warning"
                              : log.type === "payment"
                              ? "bg-success/10 text-success"
                              : log.type === "report"
                              ? "bg-purple-100 text-purple-600"
                              : "bg-secondary/10 text-secondary"
                          }`}>
                            {log.type === "consultation" && <Activity className="w-3.5 h-3.5" />}
                            {log.type === "bill" && <FileText className="w-3.5 h-3.5" />}
                            {log.type === "payment" && <CreditCard className="w-3.5 h-3.5" />}
                            {log.type === "report" && <ClipboardList className="w-3.5 h-3.5" />}
                            {log.type === "whatsapp" && <MessageSquare className="w-3.5 h-3.5" />}
                          </div>

                          <div className="bg-white/80 border border-slate-200/40 p-3 rounded-[14px] flex-1 text-[11px] font-bold text-text-sub hover:shadow-sm transition-all">
                            <div className="flex items-center justify-between gap-4 flex-wrap">
                              <span className="text-[11.5px] text-text-main">{log.desc}</span>
                              <span className="text-[9px] text-text-muted font-bold whitespace-nowrap">{log.date}</span>
                            </div>
                            <span className="block text-[9.5px] text-text-muted mt-1 font-medium">Logged by: {log.doctor}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Prescriptions Tab */}
                  {profileTab === "prescriptions" && (
                    <div className="space-y-3">
                      {selectedPatient.prescriptions.length === 0 ? (
                        <div className="text-center py-12 text-text-muted text-[11px]">No active prescriptions on file.</div>
                      ) : (
                        selectedPatient.prescriptions.map((med, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-[14px] text-[11.5px] font-bold">
                            <div>
                              <span className="text-text-main block">{med.name}</span>
                              <span className="text-[9.5px] text-text-muted mt-0.5 block">{med.timing} • Duration: {med.duration}</span>
                            </div>
                            <span className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-md text-[10px] font-black uppercase tracking-wider">{med.dose}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Billing Tab */}
                  {profileTab === "bills" && (
                    <div className="space-y-3">
                      {selectedPatient.bills.length === 0 ? (
                        <div className="text-center py-12 text-text-muted text-[11px]">No financial invoice records found.</div>
                      ) : (
                        selectedPatient.bills.map((bill, idx) => (
                          <div key={idx} className="p-4 bg-slate-50 border border-slate-100 rounded-[16px] text-[11px] font-bold text-text-sub space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-text-main text-[11.5px]">{bill.invoiceNo}</span>
                              <span className={`px-2 py-0.5 rounded text-[9.5px] font-extrabold uppercase ${
                                bill.status === "Paid" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                              }`}>
                                {bill.status}
                              </span>
                            </div>
                            <div className="flex justify-between text-text-muted font-medium">
                              <span>Date: {bill.date}</span>
                              <span>Amount: <b className="text-text-main">{bill.total}</b></span>
                            </div>
                            <div className="text-[10px] text-text-muted font-medium border-t border-slate-200/50 pt-2 flex justify-between items-center">
                              <span>Details: {bill.items}</span>
                              {bill.status === "Pending" && (
                                <button
                                  onClick={() => handleCollectUPI(selectedPatient.id, bill.total)}
                                  className="px-2 py-1 bg-success text-white rounded-[6px] hover:shadow transition-all"
                                >
                                  UPI Clear
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Reports Tab */}
                  {profileTab === "reports" && (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Reports Repository</span>
                        <button
                          onClick={triggerReportUpload}
                          className="px-2.5 h-7.5 bg-primary/10 hover:bg-primary/20 text-primary text-[10px] font-black rounded-lg transition-colors flex items-center gap-1 focus:outline-none"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          Upload Report
                        </button>
                      </div>

                      {selectedPatient.reports.length === 0 ? (
                        <div className="text-center py-12 text-text-muted text-[11px]">No diagnostic lab PDFs uploaded yet.</div>
                      ) : (
                        selectedPatient.reports.map((rep, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-white border border-slate-250/50 rounded-[12px] text-[11px] font-bold hover:border-primary/30 transition-colors">
                            <div className="flex items-center gap-2.5">
                              <FileText className="w-4 h-4 text-primary" />
                              <div>
                                <span className="text-text-main block">{rep.name}</span>
                                <span className="text-[9.5px] text-text-muted block mt-0.5">{rep.date} • {rep.size}</span>
                              </div>
                            </div>
                            <button 
                              onClick={() => triggerBanner(`Downloading diagnostic file ${rep.name}`)}
                              className="p-1 hover:bg-slate-50 rounded transition-colors text-text-sub"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // ==========================================
        // SECTION 1: PATIENT LIST DIRECTORY VIEW
        // ==========================================
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* SECTION 7: MINI PATIENT ANALYTICS WIDGETS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Stat: New Patients */}
            <div className="glass-card p-4 rounded-[16px] flex flex-col justify-between h-[96px]">
              <div>
                <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">New Patients Today</span>
                <span className="block text-[18px] font-black text-text-main mt-1">4 Patients</span>
              </div>
              <div className="flex items-center gap-1 text-[9.5px] text-success font-bold mt-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+25% vs yesterday</span>
              </div>
            </div>

            {/* Stat: Returning Rate Chart */}
            <div className="glass-card p-4 rounded-[16px] flex flex-col justify-between h-[96px]">
              <div className="flex justify-between items-start">
                <div>
                  <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">Return Patient Rate</span>
                  <span className="block text-[18px] font-black text-text-main mt-1">68%</span>
                </div>
                {/* SVG Mini Bar Chart */}
                <div className="w-16 h-8 flex items-end">
                  <svg className="w-full h-6" viewBox="0 0 100 30" preserveAspectRatio="none">
                    <rect x="5" y="15" width="12" height="15" rx="1.5" className="fill-primary/20" />
                    <rect x="25" y="9" width="12" height="21" rx="1.5" className="fill-primary/20" />
                    <rect x="45" y="12" width="12" height="18" rx="1.5" className="fill-primary/20" />
                    <rect x="65" y="6" width="12" height="24" rx="1.5" className="fill-primary/40" />
                    <rect x="85" y="14" width="12" height="16" rx="1.5" className="fill-primary/20" />
                  </svg>
                </div>
              </div>
              <span className="text-[9px] text-text-muted font-bold block mt-1">Average returning clinic interval: 14 Days</span>
            </div>

            {/* Stat: Follow-up Conversion */}
            <div className="glass-card p-4 rounded-[16px] flex flex-col justify-between h-[96px]">
              <div className="flex justify-between items-start">
                <div>
                  <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">Follow-up Conversion</span>
                  <span className="block text-[18px] font-black text-text-main mt-1">82%</span>
                </div>
                {/* SVG Progress Circle */}
                <div className="w-8 h-8 flex items-center justify-center">
                  <svg className="w-8 h-8 transform -rotate-90" viewBox="0 0 36 36">
                    <path className="text-slate-100" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path className="text-primary" strokeDasharray="82, 100" strokeWidth="3" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                </div>
              </div>
              <span className="text-[9.5px] text-text-muted font-bold block mt-1">18 / 22 scheduled revisits booked</span>
            </div>

            {/* Stat: Pending Payments */}
            <div className="glass-card p-4 rounded-[16px] flex flex-col justify-between h-[96px]">
              <div>
                <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">Pending Payments</span>
                <span className="block text-[18px] font-black text-warning mt-1">₹{pendingPaymentsSum.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex items-center gap-1 text-[9.5px] text-text-muted font-bold mt-1">
                <span>Dues outstanding for 2 patient cards</span>
              </div>
            </div>

          </div>

          {/* SECTION 5: SMART SEARCH SYSTEM & TOOLBAR */}
          <div className="glass-card p-4 rounded-[18px] flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-200/50 shadow-sm">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                placeholder="Search by patient ID, name, mobile, disease..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-4 bg-white border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 transition-all shadow-inner"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-slate-100 rounded text-text-muted"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Navigation and buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <button 
                onClick={() => {
                  triggerBanner("Dispatched full patients registry export in CSV format.");
                }}
                className="px-3.5 h-10 bg-white border border-slate-200 hover:bg-slate-50 text-text-sub text-[11.5px] font-extrabold rounded-[12px] transition-all flex items-center gap-1.5 focus:outline-none shadow-sm"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
              <button
                onClick={() => {
                  setTempPatientId("PT-" + Math.floor(1000 + Math.random() * 9000));
                  setAddModalOpen(true);
                }}
                className="px-4 h-10 bg-primary hover:bg-primary/95 text-white text-[11.5px] font-extrabold rounded-[12px] transition-all flex items-center gap-1.5 focus:outline-none hover:shadow-md hover:shadow-primary/10"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Register Walk-in
              </button>
            </div>
          </div>

          {/* Filters Row */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {["All", "Today", "Follow-up", "New Patient", "Returning Patient", "Pending Payment", "Chronic"].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-3.5 py-1.5 text-[11px] font-extrabold rounded-[10px] border whitespace-nowrap focus:outline-none transition-all ${
                  activeFilter === filter
                    ? "bg-primary/10 border-primary/20 text-primary"
                    : "bg-white border-slate-200 text-text-sub hover:border-slate-300"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Patients Listing Table Card wrapper */}
          {patients.length === 0 ? (
            <div className="glass-card rounded-[20px] p-8 text-center border border-slate-200/50 shadow-sm flex flex-col items-center justify-center min-h-[350px] space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                <Users className="w-8 h-8" />
              </div>
              <div className="max-w-md space-y-1">
                <h3 className="text-[16px] font-black text-slate-800">No Patients Registered Yet</h3>
                <p className="text-[12px] text-slate-500 leading-relaxed">
                  Start configuring your clinic by adding your first patient card. This unlocks scheduling, diagnostic report folders, digital prescriptions, and automated WhatsApp alert triggers.
                </p>
              </div>
              <button
                onClick={() => {
                  setTempPatientId("PT-" + Math.floor(1000 + Math.random() * 9000));
                  setAddModalOpen(true);
                }}
                className="px-5 h-10 bg-primary hover:bg-primary/95 text-white text-[11.5px] font-extrabold rounded-[12px] transition-all hover:shadow-md hover:shadow-primary/10 flex items-center gap-1.5 focus:outline-none"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Register Your First Patient
              </button>
            </div>
          ) : (
            <div className="glass-card rounded-[20px] overflow-hidden border border-slate-200/50 shadow-sm">
              <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-black uppercase tracking-widest text-text-muted">
                    <th className="px-6 py-4">Patient Profile</th>
                    <th className="px-6 py-4">Demographics</th>
                    <th className="px-6 py-4">Assigned Doctor</th>
                    <th className="px-6 py-4">Payment Status</th>
                    <th className="px-6 py-4">Follow-Up Triage</th>
                    <th className="px-6 py-4 text-right">Smart Desk Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150/40 text-[11.5px] font-bold text-text-sub">
                  {isSearching ? (
                    // Shimmer skeleton loading rows
                    Array.from({ length: 4 }).map((_, n) => (
                      <tr key={n} className="animate-pulse">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-[12px] bg-slate-100 flex-shrink-0" />
                            <div className="space-y-1.5 flex-1">
                              <div className="h-3.5 w-32 bg-slate-100 rounded" />
                              <div className="h-2.5 w-44 bg-slate-50 rounded" />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1.5">
                            <div className="h-3 w-20 bg-slate-100 rounded" />
                            <div className="h-2.5 w-28 bg-slate-50 rounded" />
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1.5">
                            <div className="h-3 w-24 bg-slate-100 rounded" />
                            <div className="h-2.5 w-16 bg-slate-50 rounded" />
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-5 w-12 bg-slate-100 rounded-full" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-3 w-24 bg-slate-100 rounded" />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="h-7 w-20 bg-slate-100 rounded-[8px] ml-auto" />
                        </td>
                      </tr>
                    ))
                  ) : paginatedPatients.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                        <div className="flex flex-col items-center justify-center space-y-3.5 max-w-md mx-auto py-4">
                          <AlertCircle className="w-7 h-7 text-slate-400 stroke-[2]" />
                          <div>
                            <h4 className="text-[12.5px] font-black text-slate-800">No Patient Match Found</h4>
                            <p className="text-[11.5px] text-slate-500 mt-1 leading-relaxed font-semibold">
                              We couldn't find any patient profile matching <b>"{searchQuery}"</b> in the <b>{activeFilter}</b> filter list.
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1.5 font-bold">
                              Tip: Double check phone digits, search for full names, or click <b>"Register Walk-in"</b> above to add a new profile.
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedPatients.map((patient, idx) => (
                      <tr 
                        key={patient.id || `pt-${idx}`} 
                        className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
                        onClick={() => setSelectedPatient(patient)}
                      >
                        {/* Profile Photo / Name / ID */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-[12px] bg-primary/10 text-primary flex items-center justify-center font-bold text-[12px] flex-shrink-0">
                              {patient.name.split(" ").map((n: string) => n[0]).join("")}
                            </div>
                            <div>
                              <h4 className="text-[12.5px] font-extrabold text-text-main group-hover:text-primary transition-colors leading-tight">{patient.name}</h4>
                              <span className="text-[9.5px] text-text-muted font-bold mt-0.5 block">{patient.id} • Last consult: {patient.lastVisit}</span>
                            </div>
                          </div>
                        </td>

                        {/* Demographics details */}
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <div>
                            <span className="block text-text-main">{patient.age} • {patient.gender}</span>
                            <span className="block text-[10px] text-text-muted font-medium mt-0.5 flex items-center gap-0.5">
                              <Phone className="w-3 h-3" /> {patient.phone}
                            </span>
                          </div>
                        </td>

                        {/* Doctor and Primary Disease Tag */}
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <div>
                            <span className="block text-text-main">{patient.doctor}</span>
                            <span className="inline-block text-[9.5px] text-primary mt-0.5 font-extrabold">{patient.condition}</span>
                          </div>
                        </td>

                        {/* Payment Label */}
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <span className={`px-2 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider ${
                            patient.paymentStatus === "Paid" 
                              ? "bg-success/10 text-success border border-success/20" 
                              : "bg-warning/10 text-warning border border-warning/20 animate-pulse"
                          }`}>
                            {patient.paymentStatus === "Paid" ? "Paid" : "₹450 Due"}
                          </span>
                        </td>

                        {/* FOLLOW-UP INDICATORS */}
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center gap-1.5">
                            {patient.followUpStatus === "Active" && (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-success" />
                                <span className="text-[10px] text-success font-black uppercase tracking-wider">Active • {patient.followUpDate}</span>
                              </>
                            )}
                            {patient.followUpStatus === "Due Soon" && (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-warning animate-ping" />
                                <span className="text-[10px] text-warning font-black uppercase tracking-wider">Due Soon • {patient.followUpDate}</span>
                              </>
                            )}
                            {patient.followUpStatus === "Overdue" && (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse" />
                                <span className="text-[10px] text-danger font-black uppercase tracking-wider">Overdue • {patient.followUpDate}</span>
                              </>
                            )}
                            {patient.followUpStatus === "None" && (
                              <span className="text-[9.5px] text-text-muted font-medium">No follow-up</span>
                            )}
                          </div>
                        </td>

                        {/* Actions buttons */}
                        <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setSelectedPatient(patient);
                                triggerBanner(`Active Consultation started for ${patient.name}.`);
                              }}
                              className="px-2 py-1 bg-primary/10 hover:bg-primary text-primary hover:text-white rounded-[8px] text-[10.5px] font-black transition-all focus:outline-none"
                              title="Start Consultation"
                            >
                              Consult
                            </button>
                            <button
                              onClick={() => {
                                sendWhatsAppReminder(patient.name);
                              }}
                              className="p-1 hover:bg-slate-100 rounded text-text-sub transition-colors focus:outline-none"
                              title="Send WhatsApp Alert"
                            >
                              <MessageSquare className="w-4 h-4 text-success" />
                            </button>
                            {patient.paymentStatus === "Pending" && (
                              <button
                                onClick={() => handleCollectUPI(patient.id, "₹350")}
                                className="p-1 hover:bg-slate-100 rounded text-text-sub transition-colors focus:outline-none"
                                title="Collect UPI Bill"
                              >
                                <CreditCard className="w-4 h-4 text-warning" />
                              </button>
                            )}
                            <button
                              onClick={() => setSelectedPatient(patient)}
                              className="p-1 hover:bg-slate-100 rounded text-text-sub transition-colors focus:outline-none"
                              title="View Patient Profile"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              </div>

              {/* Pagination Controls Bar */}
              {totalPages > 1 && (
                <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-150/45 flex items-center justify-between">
                  <span className="text-[10px] text-text-muted font-bold">
                    Showing page {currentPage} of {totalPages} ({filteredPatients.length} profiles)
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1 || isSearching}
                      className="px-3 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-text-sub hover:text-text-main text-[10.5px] font-black rounded-lg transition-colors focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages || isSearching}
                      className="px-3 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-text-sub hover:text-text-main text-[10.5px] font-black rounded-lg transition-colors focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          SECTION 2: QUICK ADD PATIENT MODAL
         ========================================== */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <UserPlus2 className="w-5 h-5 text-primary" />
                <h3 className="text-[14.5px] font-extrabold text-text-main">Quick Walk-in Registration</h3>
              </div>
              <button 
                onClick={() => setAddModalOpen(false)}
                className="p-1 hover:bg-slate-50 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* Quick vs Detailed Mode Switcher */}
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setRegistrationMode("quick")}
                  className={`flex-1 py-1.5 text-[11px] font-extrabold rounded-lg transition-all focus:outline-none ${
                    registrationMode === "quick" ? "bg-white text-primary shadow-sm" : "text-text-muted hover:text-text-sub"
                  }`}
                >
                  Quick Mode
                </button>
                <button
                  type="button"
                  onClick={() => setRegistrationMode("detailed")}
                  className={`flex-1 py-1.5 text-[11px] font-extrabold rounded-lg transition-all focus:outline-none ${
                    registrationMode === "detailed" ? "bg-white text-primary shadow-sm" : "text-text-muted hover:text-text-sub"
                  }`}
                >
                  Detailed Mode
                </button>
              </div>

              {/* Patient ID Banner */}
              <div className="bg-slate-50/70 border border-slate-200/50 p-2.5 rounded-xl flex items-center justify-between text-[11px] font-bold">
                <span className="text-text-muted">Auto-assigned Patient ID:</span>
                <span className="text-primary font-black tracking-wider bg-primary/10 px-2 py-0.5 rounded">{tempPatientId}</span>
              </div>
              
              {/* Mandatory Name */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider flex items-center gap-1">
                  Patient Full Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Verma"
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:bg-white transition-all shadow-inner"
                  required
                />
              </div>

              {/* Mandatory Phone with Auto formatting, duplicate warning, and smart suggestion */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
                    Mobile Number <span className="text-danger">*</span>
                  </label>
                  {isDuplicate && (
                    <span className="text-[9px] text-danger font-bold flex items-center gap-0.5 animate-pulse">
                      <AlertCircle className="w-3 h-3" /> Mobile Registered
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="+91 XXXXX XXXXX"
                  value={quickPhone}
                  onChange={handlePhoneChange}
                  className={`w-full h-10 px-3 bg-slate-50 border rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:bg-white transition-all shadow-inner ${
                    isDuplicate ? "border-danger focus:border-danger ring-1 ring-danger/10" : "border-slate-200 focus:border-primary/80"
                  }`}
                  required
                />

                {/* Smart Mobile Search Suggestion */}
                {(() => {
                  const phoneDigits = quickPhone.replace(/\D/g, "");
                  if (phoneDigits.length >= 3) {
                    const match = patients.find(p => p.phone.replace(/\D/g, "").includes(phoneDigits));
                    if (match) {
                      return (
                        <div className="mt-1 bg-primary/5 border border-primary/10 p-2 rounded-xl flex items-center justify-between text-[10px] font-bold text-text-sub">
                          <span className="flex items-center gap-1.5 text-text-main">
                            <User className="w-3.5 h-3.5 text-primary" />
                            <span>Match: <b>{match.name}</b> ({match.id})</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPatient(match);
                              setAddModalOpen(false);
                              triggerBanner(`Loaded profile for registered patient ${match.name}.`);
                            }}
                            className="px-2.5 py-1 bg-primary text-white rounded-[6px] hover:shadow text-[9.5px] font-black focus:outline-none"
                          >
                            Open Profile
                          </button>
                        </div>
                      );
                    }
                  }
                  return null;
                })()}
              </div>

              {/* Age and Gender grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* Optional Age */}
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Age (Years)</label>
                  <input
                    type="number"
                    placeholder="e.g. 35"
                    value={quickAge}
                    onChange={(e) => setQuickAge(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:bg-white transition-all shadow-inner"
                  />
                </div>

                {/* Optional Gender */}
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Gender</label>
                  <select
                    value={quickGender}
                    onChange={(e) => setQuickGender(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:border-primary/80 focus:bg-white transition-all shadow-inner"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Referred By */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Referred By</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Anil Kumar, Self"
                  value={quickReferredBy}
                  onChange={(e) => setQuickReferredBy(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:bg-white transition-all shadow-inner"
                />
              </div>

              {/* Conditional Detailed Fields */}
              {registrationMode === "detailed" && (
                <div className="space-y-3.5 pt-2 border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Blood Group */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Blood Group</label>
                      <select
                        value={quickBlood}
                        onChange={(e) => setQuickBlood(e.target.value)}
                        className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:border-primary/80 focus:bg-white transition-all shadow-inner"
                      >
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                      </select>
                    </div>

                    {/* Allergies */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Allergies</label>
                      <input
                        type="text"
                        placeholder="e.g. Dust, Peanuts"
                        value={quickAllergies}
                        onChange={(e) => setQuickAllergies(e.target.value)}
                        className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:bg-white transition-all shadow-inner"
                      />
                    </div>
                  </div>

                  {/* Emergency Contact */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Emergency Contact (Relation - Name - Phone)</label>
                    <input
                      type="text"
                      placeholder="e.g. Wife - Neha Verma - 9876543211"
                      value={quickEmergencyContact}
                      onChange={(e) => setQuickEmergencyContact(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:bg-white transition-all shadow-inner"
                    />
                  </div>

                  {/* Address */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Residential Address</label>
                    <input
                      type="text"
                      placeholder="Street, City (e.g. Koramangala, Bengaluru)"
                      value={quickAddress}
                      onChange={(e) => setQuickAddress(e.target.value)}
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:bg-white transition-all shadow-inner"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-2">
              <button
                onClick={() => handleCreatePatient("save")}
                disabled={isLoading}
                className="px-3.5 h-10 border border-slate-200 hover:bg-slate-100 text-text-sub text-[11px] font-black rounded-[10px] transition-colors focus:outline-none order-2 sm:order-1 disabled:opacity-50"
              >
                {isLoading ? "Saving..." : "Save Only"}
              </button>
              <button
                onClick={() => handleCreatePatient("bill")}
                disabled={isLoading}
                className="px-3.5 h-10 bg-warning text-white text-[11px] font-black rounded-[10px] hover:shadow-md hover:shadow-warning/10 transition-all focus:outline-none order-1 sm:order-2 disabled:opacity-50"
              >
                {isLoading ? "Saving..." : "Save & Bill"}
              </button>
              <button
                onClick={() => handleCreatePatient("consult")}
                disabled={isLoading}
                className="px-4 h-10 bg-primary text-white text-[11.5px] font-black rounded-[10px] hover:shadow-md hover:shadow-primary/10 transition-all focus:outline-none order-first sm:order-last disabled:opacity-50"
              >
                {isLoading ? "Saving..." : "Save & Start Consult"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          WHATSAPP DIALOG MESSAGE PREVIEW MODAL
         ========================================== */}
      {whatsappModalOpen && selectedPatient && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-3xl w-full overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-success" />
                <h3 className="text-[14px] font-extrabold text-text-main">WhatsApp Outreach Dispatch</h3>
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
                    <span className="text-text-main text-[12.5px] font-black">{whatsappTargetName}</span>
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
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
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
                    <Send className="w-3.5 h-3.5" />
                    {whatsappDeliveryStatus !== "pending" ? "Resend Message" : "Send WhatsApp"}
                  </button>
                </div>
              </div>

              {/* Right Column: Live Document PDF Preview */}
              <div className="p-6 bg-slate-50/50 space-y-4 max-h-[460px] overflow-y-auto">
                <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest border-b border-slate-150 pb-1">
                  Live Document PDF Preview
                </span>
                
                {/* Prescription Preview */}
                {whatsappType === "prescription" && (
                  <div className="bg-white border border-slate-200 p-4 rounded-xl text-[9.5px] text-text-sub space-y-3 shadow-sm">
                    <div className="flex justify-between border-b pb-1.5 border-primary/40">
                      <div>
                        <span className="block font-black text-text-main text-[11px]">APOLLO CLINIC</span>
                        <span className="block text-[8px] text-text-muted">KMC Reg: 89201-B</span>
                      </div>
                      <span className="text-right block font-black text-text-main text-[10px]">{selectedPatient.doctor || "Dr. Sarah Connor"}</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded text-[8px] space-y-0.5">
                      <div>Patient: <b>{selectedPatient.name}</b> • Age: <b>{selectedPatient.age}</b></div>
                      <div>Condition: <b>{selectedPatient.condition}</b></div>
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
                          {selectedPatient.prescriptions && selectedPatient.prescriptions.length > 0 ? (
                            selectedPatient.prescriptions.map((m: any, idx: number) => (
                              <tr key={idx} className="border-b border-slate-100">
                                <td className="py-1">{m.name}</td>
                                <td>{m.dose} ({m.timing})</td>
                                <td className="text-right">10</td>
                              </tr>
                            ))
                          ) : (
                            <tr className="border-b border-slate-100">
                              <td className="py-1">Tab. Glycomet GP 1mg</td>
                              <td>1-0-1 (After Meal)</td>
                              <td className="text-right">60</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div className="border-t pt-2 flex justify-between items-center text-[7.5px] text-text-muted">
                      <span>Follow-up: 5 Days</span>
                      <span>Signatory: Dr. Sarah Connor</span>
                    </div>
                  </div>
                )}

                {/* Billing Invoice Preview */}
                {whatsappType === "bill" && (
                  <div className="bg-white border border-slate-200/40 p-4 rounded-xl text-[9.5px] text-text-sub space-y-3 shadow-sm">
                    <div className="flex justify-between border-b pb-1.5 border-primary/40">
                      <div>
                        <span className="block font-black text-text-main text-[11px]">APOLLO CLINIC</span>
                        <span className="block text-[8px] text-text-muted">GSTIN: 29AAAAA0000A1Z5</span>
                      </div>
                      <div className="text-right">
                        <span className="block font-black text-text-main text-[10px]">Tax Invoice</span>
                        <span className="block text-[8px] text-text-muted">{selectedPatient.bills && selectedPatient.bills.length > 0 ? selectedPatient.bills[0].invoiceNo : "INV-2026-902"}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between border-b py-1">
                        <span>Consultation Co-pay Fee</span>
                        <span>₹300</span>
                      </div>
                      <div className="flex justify-between border-b py-1">
                        <span>Pharmacy Medications</span>
                        <span>₹150</span>
                      </div>
                      <div className="flex justify-between font-black text-text-main pt-1.5">
                        <span>Grand Total:</span>
                        <span className="text-primary">{selectedPatient.bills && selectedPatient.bills.length > 0 ? selectedPatient.bills[0].total : "₹450"}</span>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-2 rounded text-[7.5px] text-text-muted text-center uppercase tracking-wider">
                      Payment Mode: UPI cleared direct to Clinic A/C
                    </div>
                  </div>
                )}

                {/* Report Preview */}
                {whatsappType === "report" && (
                  <div className="bg-white border border-slate-200 p-4 rounded-xl text-[9.5px] text-text-sub space-y-3 shadow-sm">
                    <div className="flex justify-between border-b pb-1.5 border-slate-200">
                      <span className="font-black text-text-main block">Pathology Lab Report</span>
                      <span className="text-danger font-black uppercase text-[8px]">Critical Alert</span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-text-muted">Parameter:</span>
                        <span className="text-text-main font-bold">HbA1c Blood Glucose</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-muted">Value:</span>
                        <span className="text-danger font-bold">7.2 % (High)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-muted">Reference:</span>
                        <span>4.0 - 5.6 %</span>
                      </div>
                    </div>
                    <div className="border-t pt-1.5 text-[8px] text-text-muted">
                      Attached report: <b>{selectedPatient.reports && selectedPatient.reports.length > 0 ? selectedPatient.reports[0].name : "HbA1c Report.pdf"}</b>
                    </div>
                  </div>
                )}

                {/* Appointment Card Preview */}
                {whatsappType === "reminder" && (
                  <div className="bg-white border border-slate-200 p-4 rounded-xl text-[9.5px] text-text-sub space-y-3 shadow-sm">
                    <div className="flex justify-between border-b pb-1.5 border-slate-200">
                      <span className="font-black text-text-main block">OPD Revisit Ticket</span>
                      <span className="text-primary font-black uppercase text-[8px]">Scheduled</span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-text-muted">Patient:</span>
                        <span className="text-text-main font-bold">{selectedPatient.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-muted">Doctor:</span>
                        <span className="text-text-main font-bold">{selectedPatient.doctor || "Dr. Sarah Connor"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-muted">Date:</span>
                        <span className="text-text-main font-bold">{selectedPatient.followUpDate || "Jun 02, 2026"}</span>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-2 rounded text-[7.5px] text-text-muted text-center">
                      Present ticket at Front Reception Desk upon arrival
                    </div>
                  </div>
                )}

              </div>

            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          FOLLOW-UP SCHEDULER CALLBACK MODAL
         ========================================== */}
      {followUpModalOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-sm w-full overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <h3 className="text-[14px] font-extrabold text-text-main">Book Follow-up Revisit</h3>
              </div>
              <button 
                onClick={() => setFollowUpModalOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4 text-[11px] font-bold text-text-sub">
              <div className="space-y-1.5">
                <span className="text-[9.5px] text-text-muted uppercase block">Revisit Scheduling Days</span>
                <div className="grid grid-cols-4 gap-1.5 text-center text-[10.5px] font-black">
                  {[3, 7, 14, 30].map(days => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setFollowUpDays(days)}
                      className={`py-1.5 rounded-lg border transition-all ${
                        followUpDays === days
                          ? "bg-primary/10 border-primary/25 text-primary"
                          : "bg-white border-slate-200 text-text-sub hover:bg-slate-50"
                      }`}
                    >
                      {days} Days
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[9.5px] text-text-muted uppercase block">OPD Channel</span>
                <select
                  value={followUpType}
                  onChange={(e) => setFollowUpType(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-text-main focus:outline-none cursor-pointer"
                >
                  <option value="OPD Visit">OPD Doctor Revisit</option>
                  <option value="Diagnostic Review">Diagnostic Lab Review</option>
                  <option value="Teleconsultation">Teleconsultation Online Call</option>
                </select>
              </div>

              <div className="bg-slate-50 p-3 rounded-[12px] border border-slate-100 text-[10.5px]">
                <span className="text-text-muted font-bold block">Estimated Revisit Date:</span>
                <span className="text-text-main font-extrabold block text-[11.5px] mt-0.5">
                  {(() => {
                    const d = new Date();
                    d.setDate(d.getDate() + followUpDays);
                    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
                  })()}
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setFollowUpModalOpen(false)}
                className="px-3.5 h-9 border border-slate-200 hover:bg-slate-100 text-text-sub text-[10.5px] font-bold rounded-[8px] transition-colors focus:outline-none"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveFollowUp}
                className="px-4 h-9 bg-primary text-white text-[10.5px] font-extrabold rounded-[8px] hover:shadow-md hover:shadow-primary/10 transition-all focus:outline-none"
              >
                Schedule Date
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          CAMERA SCAN SIMULATION MODAL
         ========================================== */}
      {scanReportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" />
                <h3 className="text-[14px] font-extrabold text-text-main">Simulate Report Camera Scan</h3>
              </div>
              <button 
                onClick={() => { setScanReportModalOpen(false); setScannedStep(0); }}
                className="p-1 hover:bg-slate-200 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scanner body container */}
            <div className="p-6 space-y-4">
              {scannedStep === 0 && (
                <div className="text-center py-10 space-y-4 flex flex-col items-center justify-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                    <Camera className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-[13px] font-black text-text-main">Device Camera Integration</h4>
                    <p className="text-[11px] text-text-muted max-w-xs leading-relaxed">
                      Place the diagnostic lab invoice or paper report within the camera frame for automated document alignment.
                    </p>
                  </div>
                  <button
                    onClick={handleStartScan}
                    className="px-4 h-9 bg-primary text-white text-[11px] font-black rounded-lg hover:shadow-md transition-all focus:outline-none"
                  >
                    Activate Camera Feed
                  </button>
                </div>
              )}

              {scannedStep === 1 && (
                <div className="space-y-3">
                  {/* Camera simulated frame */}
                  <div className="relative aspect-video bg-slate-900 rounded-[14px] border-2 border-primary overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-4 border border-white/30 border-dashed rounded-lg flex items-center justify-center">
                      <div className="text-center text-white/70 text-[9.5px] font-bold">
                        <span className="block animate-ping text-[18px] mb-1">📸</span>
                        <span>ALIGNING DOCUMENT FRAME...</span>
                      </div>
                    </div>
                  </div>
                  <span className="block text-center text-[10px] text-text-muted font-bold">Auto capture active. Keep the document steady.</span>
                </div>
              )}

              {scannedStep === 2 && (
                <div className="space-y-3">
                  <div className="relative aspect-video bg-slate-900 rounded-[14px] overflow-hidden flex flex-col items-center justify-center space-y-2">
                    <RefreshCw className="w-8 h-8 text-primary animate-spin" />
                    <span className="text-white text-[10px] font-extrabold tracking-widest uppercase">Processing Scan Data...</span>
                  </div>
                  <span className="block text-center text-[10px] text-text-muted font-bold animate-pulse">Running OCR character recognition & PDF packing</span>
                </div>
              )}

              {scannedStep === 3 && (
                <div className="text-center py-6 space-y-4 flex flex-col items-center justify-center animate-in zoom-in-95 duration-200">
                  <div className="w-12 h-12 bg-success/15 rounded-full flex items-center justify-center text-success border border-success/30">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-[13px] font-black text-text-main">Scan Successfully Logged</h4>
                    <span className="text-[9.5px] text-text-muted block font-semibold mt-0.5">File size: 1.4 MB • Category: Lab Vault</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => setScannedStep(0)}
                      className="px-3 h-8 border border-slate-200 hover:bg-slate-50 text-[10.5px] font-bold rounded-lg transition-colors focus:outline-none"
                    >
                      Scan Again
                    </button>
                    <button
                      onClick={handleSaveScannedReport}
                      className="px-4 h-8 bg-success text-white text-[10.5px] font-black rounded-lg hover:shadow transition-all focus:outline-none"
                    >
                      Save to Vault
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
