"use client";

import { useState, useEffect, Suspense, useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useShell } from "@/context/ShellContext";
import { db } from "@/lib/db";
import { generatePDFFromElement, printElement } from "@/lib/pdfHelper";
import {
  Stethoscope,
  Users,
  Search,
  Plus,
  Trash2,
  FileText,
  CreditCard,
  MessageSquare,
  Sparkles,
  Printer,
  Download,
  Calendar,
  AlertCircle,
  Clock,
  Heart,
  ChevronRight,
  TrendingUp,
  User,
  Activity,
  CheckCircle,
  FileCode,
  CornerDownRight,
  Send,
  X,
  FileDown,
  Eye,
  Minimize2,
  Maximize2,
  Bookmark,
  MoreVertical
} from "lucide-react";

// Mock Active Patient List (From Today's Live Queue)
const patientDossiers = [
  {
    id: "PT-4829",
    name: "Aarav Sharma",
    age: "42 Yrs",
    gender: "Male",
    phone: "+91 98765 43210",
    lastVisit: "May 20, 2026",
    doctor: "Dr. Sarah Connor",
    bloodGroup: "O+",
    allergies: "Penicillin",
    dues: "₹0",
    condition: "Type-2 Diabetes",
    vitals: { bp: "120/80 mmHg", spo2: "98%", temp: "98.6 °F", pulse: "76 bpm" },
    history: "Patient presents with mild fatigue. Blood sugar logs check stable. Advised diet checks."
  },
  {
    id: "PT-9021",
    name: "Priyanshi Sen",
    age: "29 Yrs",
    gender: "Female",
    phone: "+91 99123 45678",
    lastVisit: "May 15, 2026",
    doctor: "Dr. Shaun Murphy",
    bloodGroup: "B-",
    allergies: "Sulfa Drugs",
    dues: "₹350",
    condition: "Chronic Asthma",
    vitals: { bp: "115/75 mmHg", spo2: "95%", temp: "99.1 °F", pulse: "84 bpm" },
    history: "Previous asthma bronchospasm. Advised inhaler twice daily. Reports spirometry values."
  },
  {
    id: "PT-7718",
    name: "Rajesh Patel",
    age: "61 Yrs",
    gender: "Male",
    phone: "+91 97890 12345",
    lastVisit: "May 10, 2026",
    doctor: "Dr. Gregory House",
    bloodGroup: "A+",
    allergies: "None",
    dues: "₹600",
    condition: "Hypertension",
    vitals: { bp: "145/95 mmHg", spo2: "97%", temp: "98.4 °F", pulse: "70 bpm" },
    history: "High BP reading recorded. Salt restriction advised. Prescribed Cilacar 10mg."
  },
  {
    id: "PT-1038",
    name: "Anjali Gupta",
    age: "34 Yrs",
    gender: "Female",
    phone: "+91 96543 21098",
    lastVisit: "May 12, 2026",
    doctor: "Dr. Meredith Grey",
    bloodGroup: "O-",
    allergies: "Aspirin",
    dues: "₹0",
    condition: "Pregnancy Routine",
    vitals: { bp: "110/70 mmHg", spo2: "99%", temp: "98.6 °F", pulse: "78 bpm" },
    history: "First trimester check. Ultrasound report normal. Prescribed folic acid."
  }
];

// Clinic Medicines Mock Suggestions
const medicinePool = [
  { name: "Tab. Paracetamol 650mg (Dolo)", comp: "Paracetamol 650mg", desc: "Antipyretic / Pain Relief • Micro Labs" },
  { name: "Cap. Pantocid 40mg", comp: "Pantoprazole 40mg", desc: "PPI / Gastric Acidity • Sun Pharma" },
  { name: "Syr. Ascoril LS (10ml)", comp: "Levosalbutamol + Ambroxol", desc: "Mucolytic Bronchodilator • Glenmark" },
  { name: "Tab. Glycomet GP 1mg", comp: "Metformin 500mg + Glimepiride 1mg", desc: "Oral Hypoglycemic • USV" },
  { name: "Tab. Telma 40mg", comp: "Telmisartan 40mg", desc: "Antihypertensive • Glenmark" },
  { name: "Tab. Cilacar 10mg", comp: "Cilnidipine 10mg", desc: "Calcium Channel Blocker • J.B. Chemicals" },
  { name: "Cap. Becosules", comp: "Vitamin B-Complex + Vitamin C", desc: "Multivitamin Supplement • Pfizer" },
  { name: "Tab. Montair LC", comp: "Montelukast 10mg + Levocetirizine 5mg", desc: "Antihistamine Allergy • Cipla" },
  { name: "Tab. Limcee 500mg", comp: "Vitamin C 500mg", desc: "Nutritional Supplement • Abbott" },
  { name: "Tab. Feburic 40mg", comp: "Febuxostat 40mg", desc: "Uric Acid Lowering • Sun Pharma" },
  { name: "Budecort Inhaler 200mcg", comp: "Budesonide 200mcg", desc: "Corticosteroid Asthma • Cipla" },
  { name: "Tab. Metformin 500mg", comp: "Metformin 500mg", desc: "Anti-Diabetic • Abbott" }
];

function ConsultWorkspace() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [activePatient, setActivePatient] = useState<any>(patientDossiers[0]);
  const [patients, setPatients] = useState<any[]>(patientDossiers);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const submittingRef = useRef(false);
  const [clinicSettings, setClinicSettings] = useState<any>(null);

  // Load clinic settings
  useEffect(() => {
    const loadClinicSettings = async () => {
      const settings = await db.clinics.get(user?.clinic_id || "");
      setClinicSettings(settings);
    };
    if (user) {
      loadClinicSettings();
    }
  }, [user]);

  // Focus Mode & Favorites Template States
  const { focusMode, setFocusMode } = useShell();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [favNameInput, setFavNameInput] = useState("");
  const [showSaveFavDialog, setShowSaveFavDialog] = useState(false);

  // Load patients from DB with fallback
  useEffect(() => {
    const loadPatients = async () => {
      const clinicId = user?.clinic_id || "";
      const list = await db.patients.list(clinicId);
      const dossiers = list.length > 0 ? list.map((p: any) => ({
        id: p.patient_id,
        name: p.name,
        age: p.age,
        gender: p.gender,
        phone: p.phone,
        lastVisit: p.last_visit || "May 20, 2026",
        doctor: p.doctor || user?.name || "Dr. Sarah Connor",
        bloodGroup: p.blood_group || "O+",
        allergies: p.allergies || "None",
        dues: p.dues || "₹0",
        condition: p.condition || "General Physical",
        vitals: p.vitals || { bp: "120/80 mmHg", spo2: "98%", temp: "98.6 °F", pulse: "76 bpm" },
        history: p.history || "No history recorded."
      })) : patientDossiers;

      setPatients(dossiers);

      setActivePatient((current: any) => {
        const paramId = searchParams.get("patientId");
        const selectedId = paramId || (current ? current.id : dossiers[0]?.id);
        const match = dossiers.find((p: any) => p.id === selectedId);
        if (current && dossiers.some(p => p.id === current.id)) {
          const fresh = dossiers.find(p => p.id === current.id);
          return { ...fresh, ...current };
        }
        return match || dossiers[0];
      });
    };

    loadPatients();

    window.addEventListener("aegis_data_synced", loadPatients);
    window.addEventListener("sync_queue_updated", loadPatients);

    return () => {
      window.removeEventListener("aegis_data_synced", loadPatients);
      window.removeEventListener("sync_queue_updated", loadPatients);
    };
  }, [user, searchParams]);

  // Load custom favorites on mount
  useEffect(() => {
    const saved = localStorage.getItem("aegis_fav_prescriptions");
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Active Consult Form States
  const [activeSymptoms, setActiveSymptoms] = useState<string[]>(["High Fever", "Mild Fatigue"]);
  const [newSymptom, setNewSymptom] = useState("");
  const [activeDiagnoses, setActiveDiagnoses] = useState<string[]>(["Acute Viral Fever"]);
  const [newDiagnosis, setNewDiagnosis] = useState("");
  const [adviceNotes, setAdviceNotes] = useState("Drink plenty of warm fluids. Complete rest for 3 days.");
  const [signatureData, setSignatureData] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSignatureData(localStorage.getItem("aegis_doc_signature_data"));
    }
  }, []);

  // Chronically-Aware Follow-up suggestions
  const suggestedFollowUps = useMemo(() => {
    const diags = activeDiagnoses.map(d => d.toLowerCase());
    const isChronic = diags.some(d => d.includes("diabetes") || d.includes("hypertension") || d.includes("chronic") || d.includes("bp"));
    const isAcute = diags.some(d => d.includes("fever") || d.includes("bronchitis") || d.includes("cough") || d.includes("acute") || d.includes("gastric") || d.includes("gerd"));
    
    if (isChronic) {
      return [15, 30];
    }
    if (isAcute) {
      return [3, 5];
    }
    return [7]; // Default
  }, [activeDiagnoses]);
  
  // Smart Prescription Pad list
  const [prescribedMeds, setPrescribedMeds] = useState<any[]>([
    { name: "Tab. Paracetamol 650mg (Dolo)", dose: "1-0-1", timing: "After Meal", duration: "5 Days", qty: 10 }
  ]);

  // Prescription builder inputs
  const [medName, setMedName] = useState("");
  const [medMorn, setMedMorn] = useState(true);
  const [medNoon, setMedNoon] = useState(false);
  const [medNight, setMedNight] = useState(true);
  const [medTiming, setMedTiming] = useState("After Meal");
  const [medDuration, setMedDuration] = useState("5 Days");

  // Revisit Scheduling
  const [followUpDays, setFollowUpDays] = useState(5);
  const [followUpDateStr, setFollowUpDateStr] = useState("");
  const [followUpType, setFollowUpType] = useState("OPD Visit");

  // Collapsible panels & History Drawer States
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeDrawerTab, setActiveDrawerTab] = useState<"dossier" | "templates" | "scheduling">("dossier");
  const [showPostCompleteModal, setShowPostCompleteModal] = useState(false);
  const [existingRx, setExistingRx] = useState<any>(null);
  const [showRxOverwriteConfirm, setShowRxOverwriteConfirm] = useState(false);

  // Preview and Messaging Statuses
  const [whatsappStatus, setWhatsappStatus] = useState<"pending" | "sent" | "delivered">("pending");
  const [previewOpen, setPreviewOpen] = useState(false);

  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState("");
  const [pdfError, setPdfError] = useState<string | null>(null);

  const handleDownloadPrescriptionPDF = async (rx: any) => {
    if (!rx) return;
    const formattedName = (rx.name || "Patient").replace(/\s+/g, "_");
    const filename = `Prescription-${rx.invoiceNo || rx.id || "Rx"}-${formattedName}.pdf`;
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


  const triggerBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 4000);
  };

  // Revisit date calculator
  useEffect(() => {
    const today = new Date();
    today.setDate(today.getDate() + followUpDays);
    setFollowUpDateStr(today.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    }));
  }, [followUpDays]);

  // Calculate dynamic drug quantity based on checkboxes and duration
  const getCalculatedQty = () => {
    let dailyDoseCount = 0;
    if (medMorn) dailyDoseCount += 1;
    if (medNoon) dailyDoseCount += 1;
    if (medNight) dailyDoseCount += 1;
    
    const days = parseInt(medDuration.replace(/\D/g, "")) || 0;
    const qty = dailyDoseCount * days;
    return qty === 0 ? 10 : qty; // Fallback to 10 if Morn/Noon/Night are all unchecked (e.g. for SOS / As Needed)
  };

  const getDoseString = () => {
    return `${medMorn ? "1" : "0"}-${medNoon ? "1" : "0"}-${medNight ? "1" : "0"}`;
  };

  const addPrescriptionRow = () => {
    if (!medName.trim()) {
      triggerBanner("Please search or enter a medicine name.");
      return;
    }
    
    const qty = getCalculatedQty();
    const dose = getDoseString();
    
    const newMed = {
      name: medName,
      dose,
      timing: medTiming,
      duration: medDuration,
      qty
    };

    setPrescribedMeds([...prescribedMeds, newMed]);
    setMedName("");
    triggerBanner(`Added ${medName} to active Rx prescription.`);
  };

  // Quick Prescription Pack shortcuts
  const applyQuickPack = (type: string) => {
    if (type === "Fever Pack") {
      setPrescribedMeds([
        { name: "Tab. Paracetamol 650mg (Dolo)", dose: "1-0-1", timing: "After Meal", duration: "5 Days", qty: 10 },
        { name: "Cap. Pantocid 40mg", dose: "1-0-0", timing: "Before Meal", duration: "5 Days", qty: 5 }
      ]);
      setActiveSymptoms(["High Fever", "Headache", "Body Ache"]);
      setActiveDiagnoses(["Acute Viral Fever"]);
      setAdviceNotes("Rest and drink plenty of fluids. Tepid sponging if temp goes above 101F.");
      triggerBanner("Applied Fever Pack templates to consultation desk.");
    } else if (type === "Cough Pack") {
      setPrescribedMeds([
        { name: "Syr. Ascoril LS (10ml)", dose: "1-1-1", timing: "After Meal", duration: "5 Days", qty: 15 },
        { name: "Tab. Montair LC", dose: "0-0-1", timing: "After Meal", duration: "5 Days", qty: 5 }
      ]);
      setActiveSymptoms(["Dry Cough", "Throat Soreness"]);
      setActiveDiagnoses(["Bronchitis"]);
      setAdviceNotes("Avoid cold water/beverages. Salt water gargle 3 times daily.");
      triggerBanner("Applied Cough & Cold Pack templates.");
    } else if (type === "BP Follow-up") {
      setPrescribedMeds([
        { name: "Tab. Telma 40mg", dose: "1-0-0", timing: "Before Meal", duration: "30 Days", qty: 30 }
      ]);
      setActiveSymptoms(["Mild Headache", "No other symptoms"]);
      setActiveDiagnoses(["Essential Hypertension Review"]);
      setAdviceNotes("Reduce dietary salt intake. Moderate walking for 30 minutes daily. Monitor BP twice weekly.");
      triggerBanner("BP Follow-up templates applied.");
    } else if (type === "Diabetes Follow-up") {
      setPrescribedMeds([
        { name: "Tab. Glycomet GP 1mg", dose: "1-0-1", timing: "After Meal", duration: "30 Days", qty: 60 }
      ]);
      setActiveSymptoms(["Polydipsia", "Weakness"]);
      setActiveDiagnoses(["Diabetes Mellitus Type-2 Review"]);
      setAdviceNotes("Avoid refined sugars and fast carbohydrates. Check fasting blood sugar levels weekly.");
      triggerBanner("Diabetes Follow-up templates applied.");
    } else if (type === "Gastric Relief") {
      setPrescribedMeds([
        { name: "Cap. Pantocid 40mg", dose: "1-0-0", timing: "Before Meal", duration: "10 Days", qty: 10 }
      ]);
      setActiveSymptoms(["Acidity", "Heartburn"]);
      setActiveDiagnoses(["Acid GERD Gastritis"]);
      setAdviceNotes("Avoid spicy and oily food. Do not lie down immediately after dinner.");
      triggerBanner("Gastric Relief template applied.");
    } else if (type === "Skin Consult") {
      setPrescribedMeds([
        { name: "Tab. Montair LC", dose: "0-0-1", timing: "After Meal", duration: "10 Days", qty: 10 }
      ]);
      setActiveSymptoms(["Skin Rash", "Itching"]);
      setActiveDiagnoses(["Allergic Dermatitis"]);
      setAdviceNotes("Apply soothing calamine lotion. Avoid trigger allergens and synthetic clothing.");
      triggerBanner("Skin Consult template applied.");
    } else if (type === "Dental Care") {
      setPrescribedMeds([
        { name: "Tab. Paracetamol 650mg (Dolo)", dose: "1-0-1", timing: "After Meal", duration: "5 Days", qty: 10 }
      ]);
      setActiveSymptoms(["Toothache", "Gum Swelling"]);
      setActiveDiagnoses(["Dental Caries / Pulpitis"]);
      setAdviceNotes("Warm salt water gargles. Avoid hot or very sweet foods. Visit dentist for clinical check.");
      triggerBanner("Dental Care template applied.");
    } else if (type === "Pediatric Cough") {
      setPrescribedMeds([
        { name: "Syr. Ascoril LS (10ml)", dose: "1-0-1", timing: "After Meal", duration: "5 Days", qty: 10 }
      ]);
      setActiveSymptoms(["Spasmodic Cough", "Mild Fever"]);
      setActiveDiagnoses(["Pediatric Bronchial Cough"]);
      setAdviceNotes("Keep child hydrated. Rest. Consult pediatrician if breathing fast or has wheeze.");
      triggerBanner("Pediatric Cough template applied.");
    }
  };

  // Custom Favorites Logic
  const handleSaveAsFavorite = () => {
    if (!favNameInput.trim()) {
      triggerBanner("Please enter a template name.");
      return;
    }
    if (prescribedMeds.length === 0) {
      triggerBanner("Cannot save an empty prescription.");
      return;
    }

    const newFav = {
      name: favNameInput.trim(),
      medicines: prescribedMeds,
      symptoms: activeSymptoms,
      diagnoses: activeDiagnoses,
      advice: adviceNotes
    };

    const updated = [...favorites, newFav];
    setFavorites(updated);
    localStorage.setItem("aegis_fav_prescriptions", JSON.stringify(updated));
    setFavNameInput("");
    setShowSaveFavDialog(false);
    triggerBanner(`Template "${newFav.name}" saved to favorites.`);
  };

  const applyFavoriteTemplate = (favName: string) => {
    const fav = favorites.find(f => f.name === favName);
    if (fav) {
      setPrescribedMeds(fav.medicines);
      setActiveSymptoms(fav.symptoms);
      setActiveDiagnoses(fav.diagnoses);
      setAdviceNotes(fav.advice);
      triggerBanner(`Applied favorite template "${favName}".`);
    }
  };

  // WhatsApp reminder Simulator: steps through single check -> double check
  const dispatchWhatsApp = () => {
    setWhatsappStatus("sent");
    triggerBanner("Prescription PDF sent to patient via WhatsApp API.");
    
    setTimeout(() => {
      setWhatsappStatus("delivered");
      triggerBanner("WhatsApp prescription link successfully delivered & read by patient.");
    }, 2500);
  };

  const handleFinishOPDSession = async (forceBypass = false) => {
    if (submittingRef.current) return;
    if (!activePatient) return;
    
    submittingRef.current = true;
    setIsLoading(true);
    
    const clinicId = user?.clinic_id || "";

    // Check if duplicate prescription exists for active patient today
    if (!forceBypass) {
      try {
        const rxList = await db.prescriptions.list(clinicId);
        const todayStr = new Date().toISOString().split("T")[0];
        
        // Match today's ISO date, or if created_at contains today's local format
        const match = rxList.find(r => 
          r.patient_id === activePatient.id && 
          ((r.created_at && r.created_at.startsWith(todayStr)) || (r.follow_up_date === followUpDateStr))
        );

        if (match) {
          setExistingRx(match);
          setShowRxOverwriteConfirm(true);
          submittingRef.current = false;
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.error("Duplicate check failed:", err);
      }
    }

    try {
      const rxPayload = {
        patient_id: activePatient.id,
        symptoms: activeSymptoms,
        diagnoses: activeDiagnoses,
        advice: adviceNotes,
        medicines: prescribedMeds,
        follow_up_days: followUpDays,
        follow_up_date: followUpDateStr,
        follow_up_type: followUpType
      };

      // 1. Create or Update Prescription
      if (existingRx && forceBypass) {
        await db.prescriptions.update(clinicId, existingRx.id, rxPayload);
      } else {
        await db.prescriptions.create(clinicId, rxPayload);
      }

      // 2. Update appointment status to Completed in DB
      const apptList = await db.appointments.list(clinicId);
      const activeAppt = apptList.find(a => 
        (a.patient_id === activePatient.id || a.patient_code === activePatient.id || a.patient_name === activePatient.name) &&
        a.status !== "Completed" && a.status !== "Cancelled"
      );
      if (activeAppt && activeAppt.id) {
        await db.appointments.update(clinicId, activeAppt.id, { status: "Completed" });
      }

      // 3. Book follow-up callback in DB if followUpDays > 0
      if (followUpDays > 0) {
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + followUpDays);
        const targetIsoDate = new Date(targetDate.getTime() - targetDate.getTimezoneOffset() * 60000).toISOString().split('T')[0];
        
        await db.followups.create(clinicId, {
          patient_id: activePatient.id,
          patient_name: activePatient.name,
          patient_phone: activePatient.phone,
          patient_code: activePatient.id,
          patient_condition: activeDiagnoses.join(", ") || activePatient.condition || "General OPD",
          date: targetIsoDate,
          status: "Scheduled",
          notes: `Follow-up revisit booked in ${followUpDays} days for condition review.`
        });
      }

      // 4. Update patient details (condition, timeline, prescriptions list, followUps list) in DB
      const patientList = await db.patients.list(clinicId);
      const currentPatient = patientList.find(p => p.patient_id === activePatient.id || p.id === activePatient.id);
      if (currentPatient) {
        const currentTimeline = (currentPatient as any).timeline || [];
        const newTimelineEntry = {
          type: "consultation",
          desc: existingRx && forceBypass
            ? `Updated OPD Consultation: ${activeDiagnoses.join(", ") || "General Checkup"}. Prescribed ${prescribedMeds.length} medications.`
            : `Completed OPD Consultation: ${activeDiagnoses.join(", ") || "General Checkup"}. Prescribed ${prescribedMeds.length} medications.`,
          doctor: user?.name || "Dr. Sarah Connor",
          date: "May 27, 2026 • Just Now"
        };
        const updatedTimeline = [newTimelineEntry, ...currentTimeline];

        // Replace or prepend the prescription details in patient card
        let updatedPrescriptions = (currentPatient as any).prescriptions || [];
        if (existingRx && forceBypass) {
          // If overwriting, we can just prepend the new version or replace
          updatedPrescriptions = [
            {
              diagnoses: activeDiagnoses,
              symptoms: activeSymptoms,
              medicines: prescribedMeds,
              date: "May 27, 2026",
              doctor: user?.name || "Dr. Sarah Connor"
            },
            ...updatedPrescriptions.slice(1) // Replace latest
          ];
        } else {
          updatedPrescriptions = [
            {
              diagnoses: activeDiagnoses,
              symptoms: activeSymptoms,
              medicines: prescribedMeds,
              date: "May 27, 2026",
              doctor: user?.name || "Dr. Sarah Connor"
            },
            ...updatedPrescriptions
          ];
        }

        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + followUpDays);
        const dateStr = targetDate.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric"
        });
        const updatedFollowUps = (currentPatient as any).followUps ? [...(currentPatient as any).followUps, { date: dateStr, type: followUpType, status: "Scheduled" }] : [{ date: dateStr, type: followUpType, status: "Scheduled" }];

        await db.patients.update(clinicId, activePatient.id, {
          condition: activeDiagnoses.join(", ") || (currentPatient as any).condition || "General Physical",
          timeline: updatedTimeline,
          prescriptions: updatedPrescriptions,
          followUps: updatedFollowUps,
          follow_up_status: "Active",
          follow_up_date: dateStr
        } as any);
      }

      triggerBanner(existingRx && forceBypass 
        ? `OPD Consultation prescription updated for ${activePatient.name}. EHR sync successful.`
        : `OPD Consultation session completed for ${activePatient.name}. EHR sync successful.`
      );
      setExistingRx(null);
      setShowPostCompleteModal(true);

      if (localStorage.getItem("aegis_first_time") === "true") {
        localStorage.setItem("aegis_task_create_prescription", "true");
        window.dispatchEvent(new Event("checklist_update"));
      }

      // Dispatch sync events to reload views
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error("Save Rx failed:", err);
      triggerBanner("Error saving prescription records.");
    } finally {
      submittingRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-16 relative">
      {/* Toast notifications banner */}
      {bannerMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-slate-900 border border-slate-800 text-white text-[12px] font-bold rounded-full shadow-xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-primary" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {/* TOP DESK HEADER BAR WITH DOSSIER SWITCHER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/70 border border-slate-200/50 p-4 rounded-[18px] glass-card animate-in fade-in duration-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-primary/10 text-primary flex items-center justify-center">
            <Stethoscope className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-[15px] font-extrabold text-text-main leading-tight">OPD Consultation desk</h2>
            <span className="text-[10px] text-text-muted font-bold block mt-0.5">Apollo Clinic OPD Room 1 • Dr. Sarah Connor</span>
          </div>
        </div>

        {/* Hot-swapping active patient switcher */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className={`px-3.5 h-9 border rounded-[10px] text-[11.5px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 focus:outline-none ${
              drawerOpen 
                ? "bg-primary border-primary text-white shadow-md" 
                : "bg-white border-slate-200 text-text-sub hover:bg-slate-50 hover:border-slate-350"
            }`}
            title="Toggle Clinical Tools & History Panel"
          >
            <span>📜 Clinical Tools & History</span>
          </button>

          <span className="text-[11px] text-text-sub font-black uppercase tracking-wider">Active Patient:</span>
          <select
            value={activePatient?.id || ""}
            onChange={(e) => {
              const pt = patients.find(p => p.id === e.target.value);
              if (pt) {
                setActivePatient(pt);
                setWhatsappStatus("pending");
                // Clear and repopulate templates based on condition
                if (pt.condition === "Chronic Asthma") {
                  applyQuickPack("Cough Pack");
                } else if (pt.condition === "Hypertension") {
                  applyQuickPack("BP Follow-up");
                } else if (pt.condition === "Type-2 Diabetes") {
                  applyQuickPack("Diabetes Follow-up");
                } else {
                  applyQuickPack("Fever Pack");
                }
                triggerBanner(`Loaded Patient Dossier for ${pt.name}.`);
              }
            }}
            className="h-9 px-3 bg-white border border-slate-200 rounded-[10px] text-[12px] font-bold text-text-main focus:outline-none shadow-sm cursor-pointer hover:border-slate-350"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
            ))}
          </select>
        </div>
      </div>

      {/* CORE LAYOUT STRUCTURE */}
      <div className="max-w-4xl mx-auto w-full animate-in fade-in duration-200">
        
        {/* ==========================================
            CENTER: Main Consultation Workspace (Symptoms, Diagnosis, Notes, Prescription Builder)
           ========================================== */}
        <div className="space-y-6">
          <div className="glass-card p-5 rounded-[20px] space-y-5">
            
            {/* Focus Mode Banner */}
            {focusMode && (
              <div className="flex items-center justify-between p-4 bg-primary/10 border border-primary/20 rounded-[16px] text-primary mb-2">
                <div>
                  <span className="block text-[10px] text-primary font-black uppercase tracking-wider">Distraction-free focus mode active</span>
                  <span className="text-[13px] font-black text-text-main">
                    Patient: {activePatient.name} ({activePatient.id})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setFocusMode(false)}
                  className="px-3.5 h-8 bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white text-[11px] font-extrabold rounded-[10px] shadow-sm transition-all flex items-center gap-1.5 focus:outline-none"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Exit Focus</span>
                </button>
              </div>
            )}

            {/* Consultation Symptoms Section */}
            <div className="space-y-2">
              <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Presented Symptoms</label>
              <div className="flex flex-wrap gap-1.5 items-center bg-slate-50/50 p-2.5 border border-slate-100 rounded-[14px]">
                {activeSymptoms.map((sym, index) => (
                  <span key={index} className="px-2.5 py-1 bg-primary/10 text-primary border border-primary/15 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1">
                    {sym}
                    <button 
                      onClick={() => setActiveSymptoms(prev => prev.filter((_, i) => i !== index))}
                      className="hover:text-danger focus:outline-none"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                
                <div className="flex items-center gap-1.5 flex-1 min-w-[120px]">
                  <input
                    type="text"
                    placeholder="+ Add Symptom"
                    value={newSymptom}
                    onChange={(e) => setNewSymptom(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newSymptom.trim()) {
                        setActiveSymptoms([...activeSymptoms, newSymptom.trim()]);
                        setNewSymptom("");
                      }
                    }}
                    className="w-full h-7 px-2 bg-transparent text-[11px] text-text-main placeholder-slate-400 focus:outline-none"
                  />
                </div>
              </div>
              
              {/* Quick Suggest chips for symptoms */}
              <div className="flex flex-wrap gap-1 items-center">
                <span className="text-[9px] text-text-muted font-bold mr-1">Suggestions:</span>
                {["High Fever", "Dry Cough", "Throat Pain", "Headache", "Body Ache", "Acidity"].map(s => (
                  <button
                    key={s}
                    onClick={() => {
                      if (!activeSymptoms.includes(s)) {
                        setActiveSymptoms([...activeSymptoms, s]);
                      }
                    }}
                    className="px-2 py-0.5 bg-white border border-slate-200 hover:border-primary/30 text-[9.5px] font-bold text-text-sub rounded-md transition-colors"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Diagnosis Tag Section */}
            <div className="space-y-2">
              <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Clinical Diagnosis</label>
              <div className="flex flex-wrap gap-1.5 items-center bg-slate-50/50 p-2.5 border border-slate-100 rounded-[14px]">
                {activeDiagnoses.map((diag, index) => (
                  <span key={index} className="px-2.5 py-1 bg-secondary/10 text-secondary border border-secondary/15 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1">
                    {diag}
                    <button 
                      onClick={() => setActiveDiagnoses(prev => prev.filter((_, i) => i !== index))}
                      className="hover:text-danger focus:outline-none"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                
                <div className="flex items-center gap-1.5 flex-1 min-w-[120px]">
                  <input
                    type="text"
                    placeholder="+ Add Diagnosis"
                    value={newDiagnosis}
                    onChange={(e) => setNewDiagnosis(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newDiagnosis.trim()) {
                        setActiveDiagnoses([...activeDiagnoses, newDiagnosis.trim()]);
                        setNewDiagnosis("");
                      }
                    }}
                    className="w-full h-7 px-2 bg-transparent text-[11px] text-text-main placeholder-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Expandable advice/notes editor */}
            <div className="space-y-2">
              <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Clinical Advice & Notes</label>
              <textarea
                rows={focusMode ? 6 : 2}
                value={adviceNotes}
                onChange={(e) => setAdviceNotes(e.target.value)}
                placeholder="Dosing schedules, rest advisories, clinical warnings..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-[14px] text-[11.5px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:bg-white transition-all shadow-inner leading-relaxed"
              />
              
              {/* Quick Advice Note Insertion pills */}
              <div className="flex flex-wrap gap-1.5 mt-1.5 bg-slate-50/50 p-2 border border-slate-100 rounded-[14px]">
                <span className="text-[9.5px] text-text-muted font-bold self-center mr-1">Quick Notes:</span>
                {[
                  "Drink warm water",
                  "Avoid oily / spicy meals",
                  "Rest for 3 days",
                  "Check BP daily",
                  "Check blood sugar fasting",
                  "Review reports in 3 days"
                ].map((note) => (
                  <button
                    key={note}
                    type="button"
                    onClick={() => {
                      setAdviceNotes((prev) => {
                        const trimmed = prev.trim();
                        if (!trimmed) return note + ".";
                        if (trimmed.endsWith(".") || trimmed.endsWith("!") || trimmed.endsWith("?")) {
                          return trimmed + " " + note + ".";
                        }
                        return trimmed + ". " + note + ".";
                      });
                      triggerBanner(`Appended "${note}" to clinical advice.`);
                    }}
                    className="px-2 py-0.5 bg-white border border-slate-200 hover:border-primary/30 text-[9.5px] font-bold text-text-sub rounded-md transition-colors focus:outline-none"
                  >
                    + {note}
                  </button>
                ))}
              </div>
            </div>

            {/* ==========================================
                PRESCRIPTION BUILDER
               ========================================== */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Prescription (Rx) builder</label>
                  <button
                    type="button"
                    onClick={() => {
                      if (prescribedMeds.length === 0) {
                        triggerBanner("Add medicines first to save as a template.");
                      } else {
                        setShowSaveFavDialog(true);
                      }
                    }}
                    className="px-2.5 py-1 bg-secondary/10 hover:bg-secondary text-secondary hover:text-white text-[9px] font-black rounded-lg flex items-center gap-1 transition-colors focus:outline-none"
                    title="Save current prescription as custom template"
                  >
                    <Bookmark className="w-3 h-3" />
                    Save Template
                  </button>
                </div>
                <span className="text-[9.5px] text-text-muted font-bold">Auto quantity calculation enabled</span>
              </div>

              {/* Save template inline prompt */}
              {showSaveFavDialog && (
                <div className="bg-secondary/5 border border-secondary/15 p-3.5 rounded-[16px] space-y-2 animate-in fade-in duration-200">
                  <label className="text-[9.5px] text-secondary font-black uppercase tracking-wider block">Enter Custom Template Name</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. My Diabetic Course, Standard Paediatric"
                      value={favNameInput}
                      onChange={(e) => setFavNameInput(e.target.value)}
                      className="flex-1 h-9 px-3 bg-white border border-slate-200 rounded-[10px] text-[11.5px] text-text-main placeholder-slate-400 focus:outline-none focus:border-secondary transition-all"
                    />
                    <button
                      type="button"
                      onClick={handleSaveAsFavorite}
                      className="px-3.5 bg-secondary text-white text-[11px] font-extrabold rounded-[10px] hover:shadow transition-all focus:outline-none"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowSaveFavDialog(false); setFavNameInput(""); }}
                      className="px-2.5 border border-slate-200 hover:bg-slate-50 text-text-sub text-[11px] rounded-[10px] focus:outline-none"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Added Medicines Table list */}
              <div className="space-y-2 max-h-[160px] overflow-y-auto bg-slate-50 border border-slate-100 p-2.5 rounded-[16px]">
                {prescribedMeds.length === 0 ? (
                  <p className="text-center text-[11px] text-text-muted py-6">No medicines added to Rx. Use selector below.</p>
                ) : (
                  prescribedMeds.map((med, index) => (
                    <div key={index} className="flex items-center justify-between bg-white p-3 border border-slate-200/50 rounded-[12px] text-[11.5px] font-bold shadow-sm">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 bg-primary/10 text-primary flex items-center justify-center rounded-[6px] text-[9.5px] font-black">
                          {index + 1}
                        </span>
                        <div>
                          <span className="text-text-main block">{med.name}</span>
                          <span className="text-[9.5px] text-text-muted block mt-0.5">{med.timing} • Duration: {med.duration}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-md text-[10px] font-black tracking-widest">{med.dose}</span>
                        <span className="text-text-sub text-[10.5px]">Qty: <b className="text-text-main">{med.qty}</b></span>
                        <button
                          onClick={() => setPrescribedMeds(prev => prev.filter((_, i) => i !== index))}
                          className="text-danger hover:bg-red-50 p-1 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Inline Builder Selector inputs */}
              <div className="space-y-3 pt-2 bg-slate-50/50 p-3.5 border border-slate-100 rounded-[18px]">
                
                {/* Favorite Medicines Shelf */}
                <div className="flex flex-wrap gap-1.5 items-center bg-white border border-slate-100 p-2 rounded-[14px]">
                  <span className="text-[9.5px] text-text-muted font-bold mr-1">Favorite Shelf:</span>
                  {medicinePool.slice(0, 6).map((m) => (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => {
                        setMedName(m.name);
                        triggerBanner(`Selected favorite: ${m.name}`);
                      }}
                      className="px-2 py-0.5 bg-slate-50 hover:bg-primary/10 border border-slate-200 hover:border-primary/20 text-[9.5px] font-bold text-text-sub hover:text-primary rounded-md transition-colors focus:outline-none"
                    >
                      {m.name.replace(/Tab\.|Cap\.|Syr\./g, "").split(" ")[0]} {m.name.replace(/Tab\.|Cap\.|Syr\./g, "").split(" ")[1] || ""}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Search Medicine (e.g. Tab. Paracetamol)"
                      value={medName}
                      onChange={(e) => setMedName(e.target.value)}
                      className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 transition-all shadow-inner"
                    />
                    
                    {/* Quick Medicine Suggestions dropdown when writing */}
                    {medName && !medicinePool.some(m => m.name === medName) && medicinePool.some(m => m.name.toLowerCase().includes(medName.toLowerCase()) || m.comp.toLowerCase().includes(medName.toLowerCase())) && (
                      <div className="absolute left-0 right-0 top-[44px] bg-white border border-slate-200 rounded-[12px] shadow-lg z-20 max-h-[160px] overflow-y-auto p-1.5 divide-y divide-slate-100 text-[11px] font-bold">
                        {medicinePool
                          .filter(m => m.name.toLowerCase().includes(medName.toLowerCase()) || m.comp.toLowerCase().includes(medName.toLowerCase()))
                          .map(m => (
                            <button
                              key={m.name}
                              type="button"
                              onClick={() => setMedName(m.name)}
                              className="w-full text-left p-2.5 hover:bg-slate-50 rounded-lg text-text-sub transition-colors focus:outline-none flex flex-col gap-0.5"
                            >
                              <span className="text-text-main font-bold text-[12px]">{m.name}</span>
                              <span className="text-[10px] text-primary">{m.comp}</span>
                              <span className="text-[9px] text-text-muted font-normal">{m.desc}</span>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={addPrescriptionRow}
                    className="w-10 h-10 bg-primary/10 hover:bg-primary text-primary hover:text-white rounded-[12px] flex items-center justify-center transition-all focus:outline-none"
                  >
                    <Plus className="w-5 h-5 stroke-[2.5]" />
                  </button>
                </div>

                {/* Dosage Morning/Noon/Night checkbox toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] font-bold">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-text-muted uppercase">Daily Schedule Dose</span>
                      <div className="flex gap-1">
                        {["OD", "BD", "TDS", "HS", "SOS"].map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => {
                              if (p === "OD") {
                                setMedMorn(true); setMedNoon(false); setMedNight(false);
                              } else if (p === "BD") {
                                setMedMorn(true); setMedNoon(false); setMedNight(true);
                              } else if (p === "TDS") {
                                setMedMorn(true); setMedNoon(true); setMedNight(true);
                              } else if (p === "HS") {
                                setMedMorn(false); setMedNoon(false); setMedNight(true);
                              } else if (p === "SOS") {
                                setMedMorn(false); setMedNoon(false); setMedNight(false);
                                setMedTiming("As Needed");
                              }
                            }}
                            className="px-1.5 py-0.5 bg-white border border-slate-200 hover:border-primary/30 rounded text-[8.5px] font-black text-text-sub focus:outline-none"
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1 bg-white border border-slate-200 p-1.5 rounded-[12px] text-center">
                      <button
                        type="button"
                        onClick={() => setMedMorn(!medMorn)}
                        className={`py-1.5 rounded-lg border text-[10.5px] transition-all flex flex-col items-center gap-0.5 ${
                          medMorn ? "bg-primary/10 border-primary/20 text-primary" : "border-transparent text-text-muted hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-xs">☀️</span>
                        <span>Morn</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMedNoon(!medNoon)}
                        className={`py-1.5 rounded-lg border text-[10.5px] transition-all flex flex-col items-center gap-0.5 ${
                          medNoon ? "bg-primary/10 border-primary/20 text-primary" : "border-transparent text-text-muted hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-xs">⛅</span>
                        <span>Noon</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMedNight(!medNight)}
                        className={`py-1.5 rounded-lg border text-[10.5px] transition-all flex flex-col items-center gap-0.5 ${
                          medNight ? "bg-primary/10 border-primary/20 text-primary" : "border-transparent text-text-muted hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-xs">🌙</span>
                        <span>Night</span>
                      </button>
                    </div>
                  </div>

                  {/* Meal instruction & duration selectors */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[9px] text-text-muted uppercase">Timing Meal</span>
                      <select
                        value={medTiming}
                        onChange={(e) => setMedTiming(e.target.value)}
                        className="h-9 px-2 bg-white border border-slate-200 rounded-[12px] text-[11px] focus:outline-none"
                      >
                        <option value="After Meal">After Meal</option>
                        <option value="Before Meal">Before Meal</option>
                        <option value="As Needed">As Needed</option>
                      </select>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {["Before Meal", "After Meal", "As Needed"].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setMedTiming(t)}
                            className={`px-1.5 py-0.5 border text-[8.5px] font-bold rounded-md transition-colors focus:outline-none ${
                              medTiming === t 
                                ? "bg-primary/10 border-primary/25 text-primary" 
                                : "bg-white border-slate-200 text-text-sub hover:bg-slate-50"
                            }`}
                          >
                            {t === "Before Meal" ? "Before" : t === "After Meal" ? "After" : "SOS"}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[9px] text-text-muted uppercase">Duration</span>
                      <select
                        value={medDuration}
                        onChange={(e) => setMedDuration(e.target.value)}
                        className="h-9 px-2 bg-white border border-slate-200 rounded-[12px] text-[11px] focus:outline-none"
                      >
                        <option value="3 Days">3 Days</option>
                        <option value="5 Days">5 Days</option>
                        <option value="7 Days">7 Days</option>
                        <option value="10 Days">10 Days</option>
                        <option value="15 Days">15 Days</option>
                        <option value="30 Days">30 Days</option>
                      </select>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {["3 Days", "5 Days", "7 Days", "15 Days", "30 Days"].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setMedDuration(d)}
                            className={`px-1.5 py-0.5 border text-[8.5px] font-bold rounded-md transition-colors focus:outline-none ${
                              medDuration === d 
                                ? "bg-primary/10 border-primary/25 text-primary" 
                                : "bg-white border-slate-200 text-text-sub hover:bg-slate-50"
                            }`}
                          >
                            {d.replace(" Days", "")}D
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Estimated Quantity calculation */}
                <div className="text-[10px] text-text-muted font-bold flex justify-between items-center border-t border-slate-200/40 pt-2.5">
                  <span>Dose string: <b className="text-primary tracking-widest">{getDoseString()}</b></span>
                  <span>Estimated quantity: <b className="text-text-main">{getCalculatedQty()} units</b></span>
                </div>
              </div>
            </div>

            {/* Sticky Action Consultation Bar */}
            <div className={`sticky bottom-2 z-30 bg-white border border-slate-200/80 p-3 rounded-[16px] shadow-lg flex items-center justify-between gap-3 mt-4 ${
              focusMode ? "ring-2 ring-primary/20" : ""
            }`}>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleFinishOPDSession(false)}
                  className="px-3.5 h-9 bg-success hover:bg-success/90 text-white text-[11.5px] font-extrabold rounded-[10px] transition-all flex items-center gap-1.5 focus:outline-none shadow-sm font-black"
                  disabled={isLoading}
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{isLoading ? "Saving..." : "Complete Consult"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="px-3 h-9 bg-primary text-white text-[11.5px] font-extrabold rounded-[10px] hover:bg-primary/95 transition-all flex items-center gap-1.5 focus:outline-none shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Letterhead</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/billing?patientId=${activePatient?.id}`}
                  className="px-3 h-9 bg-white border border-slate-200 hover:bg-slate-50 text-text-sub text-[11.5px] font-extrabold rounded-[10px] transition-all flex items-center gap-1.5 focus:outline-none shadow-sm"
                >
                  <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                  <span>Generate Bill</span>
                </Link>

                <Link
                  href={`/appointments?patientId=${activePatient?.id}`}
                  className="px-3 h-9 bg-white border border-slate-200 hover:bg-slate-50 text-text-sub text-[11.5px] font-extrabold rounded-[10px] transition-all flex items-center gap-1.5 focus:outline-none shadow-sm"
                >
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>Book Revisit</span>
                </Link>
                <button
                  onClick={() => setDrawerOpen(true)}
                  className="w-9 h-9 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-[10px] transition-all"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* ==========================================
          CLINICAL TOOLS & PATIENT HISTORY DRAWER
         ========================================== */}
      {drawerOpen && (
        <div className="fixed inset-0 bg-slate-900/25 backdrop-blur-[2px] z-50 flex justify-end animate-in fade-in duration-200">
          {/* Overlay to close */}
          <div className="absolute inset-0 -z-10" onClick={() => setDrawerOpen(false)} />
          
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300">
            {/* Header with Tabs */}
            <div className="bg-slate-50 border-b border-slate-100 flex flex-col shrink-0">
              <div className="p-4 flex justify-between items-center pb-2">
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-primary" />
                  <h4 className="text-[13px] font-black text-slate-905 uppercase tracking-wider">Clinical Drawer</h4>
                </div>
                <button 
                  onClick={() => setDrawerOpen(false)}
                  className="p-1 hover:bg-slate-250 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tab Navigation */}
              <div className="flex px-4 border-t border-slate-200/50">
                <button
                  type="button"
                  onClick={() => setActiveDrawerTab("dossier")}
                  className={`flex-1 py-3 text-[11px] font-black uppercase tracking-wider text-center border-b-2 transition-all focus:outline-none ${
                    activeDrawerTab === "dossier" 
                      ? "border-primary text-primary" 
                      : "border-transparent text-text-muted hover:text-text-sub"
                  }`}
                >
                  Dossier & History
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDrawerTab("templates")}
                  className={`flex-1 py-3 text-[11px] font-black uppercase tracking-wider text-center border-b-2 transition-all focus:outline-none ${
                    activeDrawerTab === "templates" 
                      ? "border-primary text-primary" 
                      : "border-transparent text-text-muted hover:text-text-sub"
                  }`}
                >
                  Templates & Packs
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDrawerTab("scheduling")}
                  className={`flex-1 py-3 text-[11px] font-black uppercase tracking-wider text-center border-b-2 transition-all focus:outline-none ${
                    activeDrawerTab === "scheduling" 
                      ? "border-primary text-primary" 
                      : "border-transparent text-text-muted hover:text-text-sub"
                  }`}
                >
                  AI & Revisit
                </button>
              </div>
            </div>

            {/* Tab Contents */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              
              {activeDrawerTab === "dossier" && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  {/* Patient Info Card */}
                  <div className="bg-slate-50 border border-slate-200 rounded-[18px] p-4 text-center">
                    <div className="w-12 h-12 rounded-[14px] bg-primary/10 text-primary flex items-center justify-center font-bold text-[14px] mx-auto mb-2.5">
                      {activePatient.name ? activePatient.name.split(" ").map((n: string) => n[0]).join("") : ""}
                    </div>
                    <h3 className="text-[13px] font-extrabold text-text-main">{activePatient.name}</h3>
                    <p className="text-[9.5px] text-text-muted font-bold mt-0.5">{activePatient.id} • {activePatient.age} • {activePatient.gender}</p>
                    <span className="inline-block text-[9px] text-primary font-black uppercase tracking-wider mt-2 px-2 py-0.5 bg-primary/5 rounded-full border border-primary/10">
                      {activePatient.condition}
                    </span>
                  </div>

                  {/* Vitals Grid */}
                  <div className="space-y-2">
                    <span className="block text-[9px] text-text-muted font-bold uppercase tracking-wider">Vitals</span>
                    <div className="grid grid-cols-2 gap-2 bg-slate-50 border border-slate-100 p-3 rounded-[14px] text-center text-[10px] font-bold text-text-sub">
                      <div className="p-1">
                        <span className="block text-[8px] text-text-muted uppercase">BP</span>
                        <span className="block text-[10.5px] font-extrabold text-text-main mt-0.5">{activePatient.vitals?.bp}</span>
                      </div>
                      <div className="p-1">
                        <span className="block text-[8px] text-text-muted uppercase">SpO₂</span>
                        <span className="block text-[10.5px] font-extrabold text-text-main mt-0.5">{activePatient.vitals?.spo2}</span>
                      </div>
                      <div className="p-1 border-t border-slate-200/50">
                        <span className="block text-[8px] text-text-muted uppercase">Temp</span>
                        <span className="block text-[10.5px] font-extrabold text-text-main mt-0.5">{activePatient.vitals?.temp}</span>
                      </div>
                      <div className="p-1 border-t border-slate-200/50">
                        <span className="block text-[8px] text-text-muted uppercase">PR</span>
                        <span className="block text-[10.5px] font-extrabold text-text-main mt-0.5">{activePatient.vitals?.pulse}</span>
                      </div>
                    </div>
                  </div>

                  {/* Allergies & Dues */}
                  <div className="space-y-2">
                    <span className="block text-[9px] text-text-muted font-bold uppercase tracking-wider">Clinical Alerts</span>
                    <div className="space-y-1.5 text-[10px] font-bold">
                      <div className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border ${
                        activePatient.allergies === "None" 
                          ? "bg-slate-50 border-slate-100 text-text-muted" 
                          : "bg-danger/5 border-danger/10 text-danger"
                      }`}>
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Allergies: {activePatient.allergies}</span>
                      </div>
                      {activePatient.dues !== "₹0" && (
                        <div className="flex items-center gap-1.5 bg-warning/5 border border-warning/10 text-warning px-2.5 py-2 rounded-lg animate-pulse">
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Dues: {activePatient.dues}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* History Timeline */}
                  <div className="space-y-2">
                    <span className="block text-[9px] text-text-muted font-bold uppercase tracking-wider">Consultation History</span>
                    <div className="space-y-4 relative pl-4 border-l border-slate-200 ml-2 pt-1.5">
                      <div className="relative">
                        <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-primary/20"></span>
                        <div className="text-[9.5px] font-bold text-text-muted flex justify-between">
                          <span>{activePatient.lastVisit}</span>
                          <span className="text-[8.5px] text-primary uppercase font-black">Last Consult</span>
                        </div>
                        <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-[12px] mt-1 text-[10px] text-text-sub">
                          <p className="font-semibold leading-normal">{activePatient.history}</p>
                        </div>
                      </div>
                      <div className="relative">
                        <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-secondary ring-4 ring-secondary/20"></span>
                        <div className="text-[9.5px] font-bold text-text-muted flex justify-between">
                          <span>1 Week Prior</span>
                          <span className="text-[8.5px] text-secondary uppercase font-black">Lab Submission</span>
                        </div>
                        <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-[12px] mt-1 text-[10px] text-text-sub">
                          <span className="block font-bold text-text-main">CBC & Fasting Blood Sugar</span>
                          <p className="font-semibold text-text-muted leading-tight">Hb: 13.8 g/dL, FBS: 110 mg/dL.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeDrawerTab === "templates" && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="space-y-2">
                    <span className="block text-[9px] text-text-muted font-bold uppercase tracking-wider">Quick Packs</span>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-black">
                      {["Fever Pack", "Cough Pack", "BP Follow-up", "Diabetes Follow-up", "Gastric Relief", "Skin Consult", "Dental Care", "Pediatric Cough"].map(pack => (
                        <button
                          key={pack}
                          type="button"
                          onClick={() => applyQuickPack(pack)}
                          className="px-2 py-2 bg-slate-50 border border-slate-150 rounded-lg hover:border-primary/30 text-text-sub hover:text-primary hover:bg-primary/5 transition-all text-center focus:outline-none"
                        >
                          {pack}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <span className="block text-[9px] text-text-muted font-bold uppercase tracking-wider">Clinic Favourites Shelf</span>
                    <div className="flex flex-wrap gap-1">
                      {medicinePool.slice(0, 8).map(m => (
                        <button
                          key={m.name}
                          type="button"
                          onClick={() => setMedName(m.name)}
                          className="px-2 py-0.5 bg-white border border-slate-200 hover:border-primary/25 rounded text-[9.5px] font-bold text-text-sub"
                        >
                          {m.name.replace(/Tab\.|Cap\.|Syr\./g, "")}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <span className="block text-[9px] text-text-muted font-bold uppercase tracking-wider">Saved Custom Templates</span>
                    {favorites.length === 0 ? (
                      <span className="text-[10px] text-text-muted italic block">No custom templates saved.</span>
                    ) : (
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            applyFavoriteTemplate(e.target.value);
                            e.target.value = "";
                          }
                        }}
                        className="w-full h-8 px-2 bg-white border border-slate-200 rounded-lg text-[10.5px] font-bold text-text-sub focus:outline-none cursor-pointer"
                      >
                        <option value="">Select a template...</option>
                        {favorites.map((fav, index) => (
                          <option key={index} value={fav.name}>{fav.name}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              )}

              {activeDrawerTab === "scheduling" && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  {/* Scheduling Section */}
                  <div className="space-y-3.5">
                    <span className="block text-[9px] text-text-muted font-bold uppercase tracking-wider">Schedule Revisit</span>
                    <div className="grid grid-cols-4 gap-1.5 text-center text-[10.5px] font-black">
                      {[3, 7, 15, 30].map(days => (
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
                          {days}D
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 bg-slate-50 p-2 border border-slate-100 rounded-[12px]">
                      <span className="text-[9px] text-text-muted font-bold">Recommended:</span>
                      {suggestedFollowUps.map(days => (
                        <button
                          key={days}
                          type="button"
                          onClick={() => {
                            setFollowUpDays(days);
                            triggerBanner(`Set follow-up to ${days} Days.`);
                          }}
                          className={`px-2 py-0.5 rounded border text-[9px] font-black flex items-center gap-0.5 transition-colors focus:outline-none ${
                            followUpDays === days
                              ? "bg-primary text-white border-primary"
                              : "bg-white border-primary/20 text-primary hover:bg-primary/5"
                          }`}
                        >
                          <span>{days}D</span>
                          <span className="text-[8px] opacity-85">(Rec)</span>
                        </button>
                      ))}
                    </div>

                    <div className="text-[10.5px] font-bold">
                      <span className="block text-[8.5px] text-text-muted uppercase mb-1">Estimated Revisit Date</span>
                      <span className="block text-[11px] font-extrabold text-text-main bg-slate-50 p-2 border border-slate-100 rounded-lg text-center">{followUpDateStr}</span>
                    </div>
                  </div>

                  {/* AI Clinical Copilot Section */}
                  <div className="border-t border-slate-100 pt-4 space-y-2">
                    <span className="flex items-center gap-1 text-[9.5px] text-primary font-black uppercase tracking-wider"><Sparkles className="w-3.5 h-3.5 text-primary stroke-[2.5]" /> AI Clinical Copilot</span>
                    <div className="p-3 bg-gradient-to-r from-primary/5 to-secondary/5 border border-primary/10 rounded-[14px] text-[10.5px] text-text-sub font-semibold leading-relaxed">
                      {activeDiagnoses.includes("Acute Viral Fever") ? (
                        <p>Based on diagnosis <b>Acute Viral Fever</b>, recommended medicines: <b>Tab. Paracetamol 650mg</b>, dosage <b>1-0-1</b>, timing <b>After Meal</b> for <b>5 Days</b>.</p>
                      ) : activeDiagnoses.some(d => d.toLowerCase().includes("hypertension")) ? (
                        <p>Based on <b>Hypertension</b>, recommended: <b>Tab. Telma 40mg</b> once daily in morning. Check BP records.</p>
                      ) : activeDiagnoses.some(d => d.toLowerCase().includes("asthma")) ? (
                        <p>Based on <b>Asthma</b>, recommended: <b>Budecort Inhaler</b> + <b>Syr. Ascoril LS</b>. Avoid cold beverages.</p>
                      ) : (
                        <p>Select diagnostic tags to trigger real-time dose, drug interactions, and follow-up clinical scheduling alerts.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
            
            {/* Drawer Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-[10.5px] font-black focus:outline-none"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* lightweight Complete Consult post-action modal */}
      {showPostCompleteModal && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-sm w-full overflow-hidden animate-in zoom-in-95 duration-200 select-none">
            <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="text-[13px] font-extrabold text-text-main flex items-center gap-1.5 uppercase tracking-wider">
                <CheckCircle className="w-5 h-5 text-success" /> Prescription Ready
              </h3>
              <button 
                onClick={() => {
                  setShowPostCompleteModal(false);
                  window.location.reload();
                }}
                className="p-1 hover:bg-slate-200 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-[11.5px] font-bold text-text-sub">
              <p className="text-center font-semibold text-text-muted leading-relaxed">
                Consultation successfully recorded! Choose how you would like to share or print the prescription.
              </p>
              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    dispatchWhatsApp();
                  }}
                  className="w-full h-10 bg-emerald-500 hover:bg-emerald-600 text-white rounded-[12px] flex items-center justify-center gap-2 shadow-sm font-black focus:outline-none"
                >
                  <MessageSquare className="w-4.5 h-4.5" />
                  <span>Send WhatsApp</span>
                </button>
                <button
                  onClick={() => {
                    setPreviewOpen(true);
                  }}
                  className="w-full h-10 bg-primary hover:bg-primary/95 text-white rounded-[12px] flex items-center justify-center gap-2 shadow-sm font-black focus:outline-none"
                >
                  <Printer className="w-4.5 h-4.5" />
                  <span>Print Prescription</span>
                </button>
                <Link
                  href={`/billing?patientId=${activePatient?.id}`}
                  className="w-full h-10 bg-slate-900 hover:bg-slate-800 text-white rounded-[12px] flex items-center justify-center gap-2 shadow-sm font-black"
                >
                  <CreditCard className="w-4.5 h-4.5" />
                  <span>Generate Bill</span>
                </Link>
                <button
                  onClick={() => {
                    setShowPostCompleteModal(false);
                    window.location.reload();
                  }}
                  className="w-full h-10 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-[12px] flex items-center justify-center shadow-inner font-black focus:outline-none"
                >
                  <span>Close & Next Patient</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Prescription Overwrite Confirmation Modal */}
      {showRxOverwriteConfirm && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-sm w-full overflow-hidden animate-in zoom-in-95 duration-200 select-none">
            <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="text-[13px] font-extrabold text-text-main flex items-center gap-1.5 uppercase tracking-wider">
                <AlertCircle className="w-5 h-5 text-warning" /> Prescription Exists
              </h3>
              <button 
                onClick={() => {
                  setShowRxOverwriteConfirm(false);
                  setExistingRx(null);
                }}
                className="p-1 hover:bg-slate-200 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-[11.5px] font-bold text-text-sub">
              <p className="text-center font-semibold text-text-muted leading-relaxed">
                A prescription has already been created for <b>{activePatient?.name}</b> today. 
                Would you like to overwrite it, or create a new duplicate prescription?
              </p>
              <div className="flex flex-col gap-2.5">
                <button
                  onClick={async () => {
                    setShowRxOverwriteConfirm(false);
                    await handleFinishOPDSession(true);
                  }}
                  className="w-full h-10 bg-warning hover:bg-warning/90 text-white rounded-[12px] flex items-center justify-center font-black focus:outline-none"
                >
                  <span>Yes, Overwrite Existing</span>
                </button>
                <button
                  onClick={async () => {
                    setShowRxOverwriteConfirm(false);
                    setExistingRx(null); // Clear reference so a new one is created
                    await handleFinishOPDSession(true); // Bypass check
                  }}
                  className="w-full h-10 bg-primary text-white hover:bg-primary/90 rounded-[12px] flex items-center justify-center font-black focus:outline-none"
                >
                  <span>Create New Duplicate</span>
                </button>
                <button
                  onClick={() => {
                    setShowRxOverwriteConfirm(false);
                    setExistingRx(null);
                  }}
                  className="w-full h-10 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-[12px] flex items-center justify-center font-black focus:outline-none"
                >
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          SECTION 6: LIVE PRESCRIPTION PREVIEW MODAL
         ========================================== */}
      {previewOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Modal Actions bar */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-primary" />
                <h3 className="text-[13px] font-extrabold text-text-main uppercase tracking-wider">Print Letterhead Prescription Preview</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownloadPrescriptionPDF(activePatient)}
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
                    setPreviewOpen(false);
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
                    onClick={() => handleDownloadPrescriptionPDF(activePatient)}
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
              {clinicSettings?.show_letterhead !== false ? (
                <div className="flex justify-between items-start border-b-[2.5px] border-primary pb-4">
                  <div>
                    <h1 className="text-[18px] font-black text-text-main tracking-tight flex items-center gap-1">
                      {clinicSettings?.name || "APOLLO CLINIC"}
                    </h1>
                    <span className="text-[9.5px] text-text-muted font-bold block">{clinicSettings?.address || "14, Outer Ring Road, Indiranagar, Bengaluru"}</span>
                    <span className="text-[9px] text-text-muted font-semibold block mt-0.5">Phone: {clinicSettings?.phone || "+91 80 4920 1200"} | GSTIN: {clinicSettings?.gstin || "29AAAAA0000A1Z5"}</span>
                  </div>
                  <div className="text-right">
                    <h2 className="text-[13.5px] font-black text-text-main">{clinicSettings?.prescription_footer_signer || "Dr. Sarah Connor"}</h2>
                    <span className="text-[9.5px] text-primary font-bold block">{clinicSettings?.prescription_footer_signer === "Dr. Sarah Connor" ? "MD, Chief Cardiologist" : "Consulting Physician"}</span>
                    <span className="text-[8.5px] text-text-muted font-semibold block mt-0.5">{clinicSettings?.prescription_footer_signer === "Dr. Sarah Connor" ? "KMC Reg No: 89201-B" : "Reg No: Active"}</span>
                  </div>
                </div>
              ) : (
                <div className="h-[110px]" /> // Blank spacer for pre-printed letterhead
              )}

              {/* Patient Demographics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-4 border border-slate-100 rounded-[14px] text-[11px] font-bold text-text-sub leading-normal">
                <div>
                  <span className="text-text-muted block text-[9.5px] uppercase font-medium">Patient ID</span>
                  <span className="text-text-main block">{activePatient.id}</span>
                </div>
                <div>
                  <span className="text-text-muted block text-[9.5px] uppercase font-medium">Patient Name</span>
                  <span className="text-text-main block">{activePatient.name}</span>
                </div>
                <div>
                  <span className="text-text-muted block text-[9.5px] uppercase font-medium">Age / Gender</span>
                  <span className="text-text-main block">{activePatient.age} • {activePatient.gender}</span>
                </div>
                <div>
                  <span className="text-text-muted block text-[9.5px] uppercase font-medium">OPD Date</span>
                  <span className="text-text-main block">May 27, 2026</span>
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
                      <th className="py-2">Duration</th>
                      <th className="py-2 text-right">Total Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-text-sub">
                    {prescribedMeds.map((med, index) => (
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
                <p className="text-text-main leading-relaxed font-semibold">{adviceNotes}</p>
                <div className="flex gap-4 pt-1.5 text-text-sub text-[9.5px]">
                  <span>Follow-up: <b>{followUpDays} Days ({followUpDateStr})</b></span>
                  <span>Channel: <b>{followUpType}</b></span>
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
                    <span className="block text-[8px] text-text-muted uppercase font-bold">Scan to pay fee</span>
                    <span className="block text-[10.5px] font-black text-text-main">₹450 via UPI GPay</span>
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
                  <span className="block text-[11px] font-extrabold text-text-main leading-none">{clinicSettings?.prescription_footer_signer || "Dr. Sarah Connor"}</span>
                  <span className="block text-[8px] text-text-muted mt-1 uppercase tracking-widest font-black">Authorized Signatory</span>
                </div>
              </div>

            </div>

            {/* Modal footer print action */}
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setPreviewOpen(false)}
                className="px-3.5 h-9 border border-slate-200 hover:bg-slate-100 text-text-sub text-[10.5px] font-bold rounded-[8px] transition-colors focus:outline-none"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  printElement("print-prescription-area");
                  triggerBanner("Initiating print template printer dialog...");
                }}
                className="px-4 h-9 bg-primary text-white text-[10.5px] font-extrabold rounded-[8px] hover:shadow-md hover:shadow-primary/10 transition-all focus:outline-none"
              >
                Print Document
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function ConsultationPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-[12px] font-bold text-text-sub flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span>Loading consultation desk...</span>
        </div>
      </div>
    }>
      <ConsultWorkspace />
    </Suspense>
  );
}
