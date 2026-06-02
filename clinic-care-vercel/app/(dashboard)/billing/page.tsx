"use client";

import { useState, useEffect, Suspense, useRef, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db, DBWhatsAppLog } from "@/lib/db";
import { generatePDFFromElement, printElement } from "@/lib/pdfHelper";
import {
  CreditCard,
  Receipt,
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
  TrendingUp,
  Percent,
  Calculator,
  AlertCircle,
  Calendar,
  Clock,
  ArrowUpRight,
  Sparkles,
  Edit3,
  Undo2,
  Check,
  Send
} from "lucide-react";

// Mock Patients (For Invoice creation dropdown)
const patientRegistry = [
  { id: "PT-4829", name: "Aarav Sharma", phone: "+91 98765 43210" },
  { id: "PT-9021", name: "Priyanshi Sen", phone: "+91 99123 45678" },
  { id: "PT-7718", name: "Rajesh Patel", phone: "+91 97890 12345" },
  { id: "PT-1038", name: "Anjali Gupta", phone: "+91 96543 21098" }
];

// Mock Initial Bills Data
const initialBills = [
  {
    invoiceNo: "INV-2026-902",
    patientId: "PT-4829",
    patientName: "Aarav Sharma",
    date: "May 27, 2026 • 10:30 AM",
    consultationFee: 300,
    medicineCharge: 150,
    labCharge: 0,
    procedureCharge: 0,
    discount: 0,
    gstEnabled: true,
    subtotal: 450,
    cgst: 40.5,
    sgst: 40.5,
    grandTotal: 531,
    paidAmount: 531,
    balanceDue: 0,
    status: "Paid", // Paid, Partial, Overdue/Pending
    paymentMode: "UPI",
    whatsappStatus: "delivered", // pending, sent, delivered
    notes: "Standard consultation fee and pharmacy charges."
  },
  {
    invoiceNo: "INV-2026-891",
    patientId: "PT-9021",
    patientName: "Priyanshi Sen",
    date: "May 25, 2026 • 11:00 AM",
    consultationFee: 300,
    medicineCharge: 50,
    labCharge: 200,
    procedureCharge: 0,
    discount: 50,
    gstEnabled: true,
    subtotal: 500,
    cgst: 45,
    sgst: 45,
    grandTotal: 590,
    paidAmount: 200,
    balanceDue: 390,
    status: "Partial",
    paymentMode: "Mixed",
    whatsappStatus: "sent",
    notes: "Partial payment via UPI, balance pending next consult."
  },
  {
    invoiceNo: "INV-2026-804",
    patientId: "PT-7718",
    patientName: "Rajesh Patel",
    date: "May 20, 2026 • 11:30 AM",
    consultationFee: 300,
    medicineCharge: 0,
    labCharge: 300,
    procedureCharge: 0,
    discount: 0,
    gstEnabled: false,
    subtotal: 600,
    cgst: 0,
    sgst: 0,
    grandTotal: 600,
    paidAmount: 0,
    balanceDue: 600,
    status: "Overdue",
    paymentMode: "Cash",
    whatsappStatus: "pending",
    notes: "ECG charges pending confirmation."
  },
  {
    invoiceNo: "INV-2026-788",
    patientId: "PT-1038",
    patientName: "Anjali Gupta",
    date: "May 15, 2026 • 09:00 AM",
    consultationFee: 300,
    medicineCharge: 0,
    labCharge: 900,
    procedureCharge: 0,
    discount: 100,
    gstEnabled: true,
    subtotal: 1100,
    cgst: 99,
    sgst: 99,
    grandTotal: 1299,
    paidAmount: 1299,
    balanceDue: 0,
    status: "Paid",
    paymentMode: "Card",
    whatsappStatus: "delivered",
    notes: "Routine antenatal check-up and blood screen clear."
  }
];

function BillingWorkspace() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [bills, setBills] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>(patientRegistry);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const invoiceSubmittingRef = useRef(false);
  const editInvoiceSubmittingRef = useRef(false);
  const paySubmittingRef = useRef(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState("");
  const [pdfError, setPdfError] = useState<string | null>(null);

  const handleDownloadInvoicePDF = async (bill: any) => {
    if (!bill) return;
    const formattedName = (bill.patientName || "Patient").replace(/\s+/g, "_");
    const filename = `Invoice-${bill.invoiceNo}-${formattedName}.pdf`;
    setPdfError(null);

    try {
      await generatePDFFromElement("print-invoice-area", {
        filename,
        onStart: () => {
          setGeneratingPdf(true);
          setPdfProgress("Preparing layout sandbox...");
          triggerBanner("Generating high-resolution Invoice PDF...");
        },
        onProgress: (step: string) => {
          setPdfProgress(step);
        },
        onSuccess: () => {
          setGeneratingPdf(false);
          setPdfProgress("");
          triggerBanner("Invoice PDF downloaded successfully!");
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

  useEffect(() => {
    const clinicId = user?.clinic_id || "";
    const firstTimeKey = clinicId ? `aegis_first_time_${clinicId}` : "aegis_first_time";
    const firstTime = localStorage.getItem(firstTimeKey) === "true";
    setIsFirstTime(firstTime);

    const loadData = async () => {
      // Load patients
      const patientList = await db.patients.list(clinicId);
      if (patientList.length > 0) {
        const prepped = patientList.map(p => ({ id: p.patient_id, name: p.name, phone: p.phone }));
        setPatients(prepped);
        if (prepped[0]) setFormPatientId(prepped[0].id);
      } else {
        setPatients([]);
      }

      // Load bills
      const list = await db.bills.list(clinicId);
      setBills(list.map((b: any) => ({
        invoiceNo: b.invoice_no,
        patientId: b.patient_id,
        patientName: b.patient_name || "Patient",
        date: b.date || "May 27, 2026",
        consultationFee: b.consultation_fee,
        medicineCharge: b.medicine_charge,
        labCharge: b.lab_charge,
        procedureCharge: b.procedure_charge,
        discount: b.discount,
        gstEnabled: b.gst_enabled,
        subtotal: b.subtotal || b.grand_total,
        cgst: b.cgst || 0,
        sgst: b.sgst || 0,
        grandTotal: b.grand_total,
        paidAmount: b.paid_amount,
        balanceDue: b.balance_due,
        status: b.status,
        paymentMode: b.payment_mode,
        whatsappStatus: b.whatsapp_status || "pending",
        notes: b.notes || ""
      })));
    };

    loadData();

    window.addEventListener("aegis_data_synced", loadData);
    window.addEventListener("sync_queue_updated", loadData);

    return () => {
      window.removeEventListener("aegis_data_synced", loadData);
      window.removeEventListener("sync_queue_updated", loadData);
    };
  }, [user]);

  // Pre-load patient if patientId query parameter is present
  useEffect(() => {
    const paramId = searchParams.get("patientId");
    if (paramId) {
      const match = patients.find(p => p.id === paramId);
      if (match) {
        setFormPatientId(match.id);
        setCreateModalOpen(true);
        triggerBanner(`Loaded billing context for patient ${match.name}`);
      }
    }
  }, [searchParams, patients]);

  useEffect(() => {
    const targetInvoice = sessionStorage.getItem("aegis_select_invoice");
    if (targetInvoice && bills.length > 0) {
      const match = bills.find(b => b.invoiceNo === targetInvoice || b.invoice_no === targetInvoice);
      if (match) {
        setSelectedBill(match);
        setPreviewModalOpen(true);
        sessionStorage.removeItem("aegis_select_invoice");
      }
    }
  }, [bills]);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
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

  // Modals Toggles
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  
  // WhatsApp Dialog States
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [whatsappMsg, setWhatsappMsg] = useState("");
  const [whatsappTargetName, setWhatsappTargetName] = useState("");
  const [whatsappDeliveryStatus, setWhatsappDeliveryStatus] = useState<"pending" | "sent" | "delivered">("pending");

  // Active Selected items (For Edit & Preview)
  const [selectedBill, setSelectedBill] = useState<any | null>(null);

  // Invoice creator form states
  const [formPatientId, setFormPatientId] = useState(patientRegistry[0].id);
  const [formConsultFee, setFormConsultFee] = useState("300");
  const [formMedicineCharge, setFormMedicineCharge] = useState("0");
  const [formLabCharge, setFormLabCharge] = useState("0");
  const [formProcedureCharge, setFormProcedureCharge] = useState("0");
  const [formDiscount, setFormDiscount] = useState("0");
  const [formGstEnabled, setFormGstEnabled] = useState(true);
  const [formPaymentMode, setFormPaymentMode] = useState("UPI");
  const [formPaidAmount, setFormPaidAmount] = useState("");
  const [formNotes, setFormNotes] = useState("");

  const [existingBill, setExistingBill] = useState<any | null>(null);
  const [billingAction, setBillingAction] = useState<"create" | "overwrite">("create");

  useEffect(() => {
    if (createModalOpen && formPatientId) {
      const todayStr = new Date().toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric"
      });
      const match = bills.find(b => 
        b.patientId === formPatientId && 
        (b.date?.includes("Just Now") || b.date?.includes(todayStr) || (b.created_at && new Date(b.created_at).toDateString() === new Date().toDateString()))
      );
      if (match) {
        setExistingBill(match);
        setBillingAction("overwrite");
      } else {
        setExistingBill(null);
        setBillingAction("create");
      }
    } else {
      setExistingBill(null);
      setBillingAction("create");
    }
  }, [formPatientId, createModalOpen, bills]);

  // Edit Invoice form states (linked to selected edit invoice)
  const [editConsultFee, setEditConsultFee] = useState("300");
  const [editMedicineCharge, setEditMedicineCharge] = useState("0");
  const [editLabCharge, setEditLabCharge] = useState("0");
  const [editProcedureCharge, setEditProcedureCharge] = useState("0");
  const [editDiscount, setEditDiscount] = useState("0");
  const [editGstEnabled, setEditGstEnabled] = useState(true);
  const [editPaymentMode, setEditPaymentMode] = useState("UPI");
  const [editPaidAmount, setEditPaidAmount] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editStatus, setEditStatus] = useState("Paid");

  const triggerBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 4000);
  };

  // Helper: auto calculations for form
  const getFormCalculations = () => {
    const cf = parseFloat(formConsultFee) || 0;
    const mc = parseFloat(formMedicineCharge) || 0;
    const lc = parseFloat(formLabCharge) || 0;
    const pc = parseFloat(formProcedureCharge) || 0;
    const disc = parseFloat(formDiscount) || 0;

    const subtotal = Math.max(0, cf + mc + lc + pc - disc);
    const taxRate = formGstEnabled ? 0.09 : 0;
    const cgst = subtotal * taxRate;
    const sgst = subtotal * taxRate;
    const grandTotal = subtotal + cgst + sgst;

    const paidVal = formPaidAmount === "" ? grandTotal : (parseFloat(formPaidAmount) || 0);
    const balanceDue = Math.max(0, grandTotal - paidVal);

    let status = "Paid";
    if (paidVal === 0) status = "Overdue";
    else if (paidVal < grandTotal) status = "Partial";

    return { subtotal, cgst, sgst, grandTotal, balanceDue, status, paidVal };
  };

  // Helper: auto calculations for edit form
  const getEditCalculations = () => {
    const cf = parseFloat(editConsultFee) || 0;
    const mc = parseFloat(editMedicineCharge) || 0;
    const lc = parseFloat(editLabCharge) || 0;
    const pc = parseFloat(editProcedureCharge) || 0;
    const disc = parseFloat(editDiscount) || 0;

    const subtotal = Math.max(0, cf + mc + lc + pc - disc);
    const taxRate = editGstEnabled ? 0.09 : 0;
    const cgst = subtotal * taxRate;
    const sgst = subtotal * taxRate;
    const grandTotal = subtotal + cgst + sgst;

    const paidVal = editPaidAmount === "" ? grandTotal : (parseFloat(editPaidAmount) || 0);
    const balanceDue = Math.max(0, grandTotal - paidVal);

    let status = "Paid";
    if (paidVal === 0) status = "Overdue";
    else if (paidVal < grandTotal) status = "Partial";

    return { subtotal, cgst, sgst, grandTotal, balanceDue, status, paidVal };
  };

  // Create invoice handler
  const handleCreateInvoice = (whatsappShare: boolean) => {
    if (invoiceSubmittingRef.current) return;
    const patient = patients.find(p => p.id === formPatientId);
    if (!patient) return;

    if (existingBill) {
      const actionName = billingAction === "overwrite" ? "overwrite the existing invoice" : "create a duplicate invoice";
      const confirmSubmit = window.confirm(`An invoice already exists for this patient today. Are you sure you want to ${actionName}?`);
      if (!confirmSubmit) {
        return;
      }
    }

    invoiceSubmittingRef.current = true;

    const cf = parseFloat(formConsultFee) || 0;
    const mc = parseFloat(formMedicineCharge) || 0;
    const lc = parseFloat(formLabCharge) || 0;
    const pc = parseFloat(formProcedureCharge) || 0;
    const disc = parseFloat(formDiscount) || 0;

    const saveBill = async () => {
      const calcs = getFormCalculations();
      const invoiceNo = existingBill && billingAction === "overwrite" ? (existingBill.invoiceNo || existingBill.invoice_no) : `INV-2026-${Math.floor(100 + Math.random() * 900)}`;
      const clinicId = user?.clinic_id || "";
      
      try {
        if (existingBill && billingAction === "overwrite") {
          await db.bills.update(clinicId, invoiceNo, {
            consultation_fee: cf,
            medicine_charge: mc,
            lab_charge: lc,
            procedure_charge: pc,
            discount: disc,
            gst_enabled: formGstEnabled,
            grand_total: calcs.grandTotal,
            paid_amount: calcs.paidVal,
            balance_due: calcs.balanceDue,
            status: calcs.status,
            payment_mode: formPaymentMode,
            notes: formNotes,
            whatsapp_status: whatsappShare ? "sent" : "pending"
          });
        } else {
          await db.bills.create(clinicId, {
            invoice_no: invoiceNo,
            patient_id: formPatientId,
            patient_name: patient.name,
            consultation_fee: cf,
            medicine_charge: mc,
            lab_charge: lc,
            procedure_charge: pc,
            discount: disc,
            gst_enabled: formGstEnabled,
            grand_total: calcs.grandTotal,
            paid_amount: calcs.paidVal,
            balance_due: calcs.balanceDue,
            status: calcs.status,
            payment_mode: formPaymentMode,
            notes: formNotes,
            whatsapp_status: whatsappShare ? "sent" : "pending"
          });
        }

        const newBill = {
          invoiceNo: invoiceNo,
          patientId: formPatientId,
          patientName: patient.name,
          date: existingBill && billingAction === "overwrite" ? existingBill.date : "May 27, 2026 • Just Now",
          consultationFee: cf,
          medicineCharge: mc,
          labCharge: lc,
          procedureCharge: pc,
          discount: disc,
          gstEnabled: formGstEnabled,
          subtotal: calcs.subtotal,
          cgst: calcs.cgst,
          sgst: calcs.sgst,
          grandTotal: calcs.grandTotal,
          paidAmount: calcs.paidVal,
          balanceDue: calcs.balanceDue,
          status: calcs.status,
          paymentMode: formPaymentMode,
          whatsappStatus: whatsappShare ? "sent" : "pending",
          notes: formNotes
        };

        if (existingBill && billingAction === "overwrite") {
          setBills(prev => prev.map(b => b.invoiceNo === invoiceNo ? newBill : b));
        } else {
          setBills(prev => [newBill, ...prev]);
        }
        setCreateModalOpen(false);

        if (localStorage.getItem("aegis_first_time") === "true") {
          localStorage.setItem("aegis_task_generate_bill", "true");
          window.dispatchEvent(new Event("checklist_update"));
        }

        // Reset Form
        setFormConsultFee("300");
        setFormMedicineCharge("0");
        setFormLabCharge("0");
        setFormProcedureCharge("0");
        setFormDiscount("0");
        setFormGstEnabled(true);
        setFormPaymentMode("UPI");
        setFormPaidAmount("");
        setFormNotes("");

        triggerBanner(existingBill && billingAction === "overwrite" ? `Invoice ${invoiceNo} successfully updated for ${newBill.patientName}.` : `Invoice ${newBill.invoiceNo} successfully generated for ${newBill.patientName}.`);
        window.dispatchEvent(new Event("aegis_data_synced"));
        window.dispatchEvent(new Event("sync_queue_updated"));

        if (whatsappShare) {
          setTimeout(async () => {
            await db.bills.update(clinicId, newBill.invoiceNo, { whatsapp_status: "delivered" });
            setBills(prev => prev.map(b => b.invoiceNo === newBill.invoiceNo ? { ...b, whatsappStatus: "delivered" } : b));
            triggerBanner(`WhatsApp Invoice receipt delivered to ${patient.name}.`);
            window.dispatchEvent(new Event("aegis_data_synced"));
          }, 2505);
        }
      } catch (err) {
        console.error("Save bill failed:", err);
        triggerBanner("Error generating billing invoice.");
      } finally {
        invoiceSubmittingRef.current = false;
      }
    };

    saveBill();
  };

  // Edit invoice save handler
  const handleSaveEditInvoice = async () => {
    if (editInvoiceSubmittingRef.current) return;
    if (!selectedBill) return;

    editInvoiceSubmittingRef.current = true;

    const cf = parseFloat(editConsultFee) || 0;
    const mc = parseFloat(editMedicineCharge) || 0;
    const lc = parseFloat(editLabCharge) || 0;
    const pc = parseFloat(editProcedureCharge) || 0;
    const disc = parseFloat(editDiscount) || 0;

    const calcs = getEditCalculations();
    const clinicId = user?.clinic_id || "";

    setIsLoading(true);
    try {
      await db.bills.update(clinicId, selectedBill.invoiceNo, {
        consultation_fee: cf,
        medicine_charge: mc,
        lab_charge: lc,
        procedure_charge: pc,
        discount: disc,
        gst_enabled: editGstEnabled,
        grand_total: calcs.grandTotal,
        paid_amount: calcs.paidVal,
        balance_due: calcs.balanceDue,
        status: editStatus,
        payment_mode: editPaymentMode,
        notes: editNotes
      });

      setBills(prev => prev.map(b => {
        if (b.invoiceNo === selectedBill.invoiceNo) {
          return {
            ...b,
            consultationFee: cf,
            medicineCharge: mc,
            labCharge: lc,
            procedureCharge: pc,
            discount: disc,
            gstEnabled: editGstEnabled,
            subtotal: calcs.subtotal,
            cgst: calcs.cgst,
            sgst: calcs.sgst,
            grandTotal: calcs.grandTotal,
            paidAmount: calcs.paidVal,
            balanceDue: calcs.balanceDue,
            status: editStatus,
            paymentMode: editPaymentMode,
            notes: editNotes
          };
        }
        return b;
      }));

      setEditModalOpen(false);
      triggerBanner(`Invoice ${selectedBill.invoiceNo} successfully updated.`);
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error("Edit bill failed:", err);
      triggerBanner("Error updating billing invoice.");
    } finally {
      editInvoiceSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  // WhatsApp Alert dispatch
  const handleWhatsAppOutreach = (bill: any) => {
    setSelectedBill(bill);
    setWhatsappTargetName(bill.patientName);
    setWhatsappDeliveryStatus("pending");
    
    // Load message template
    let templatesStr = localStorage.getItem("aegis_msg_templates");
    let templates = {
      payment: "Hi [Patient], pending payment of [Dues] is due for [Invoice]. Clear via UPI: [Link]."
    };
    if (templatesStr) {
      try {
        const parsed = JSON.parse(templatesStr);
        if (parsed.payment) templates.payment = parsed.payment;
      } catch (e) {}
    }

    const msg = templates.payment
      .replace(/\[Patient\]/g, bill.patientName)
      .replace(/\[Clinic\]/g, "APOLLO CLINIC")
      .replace(/\[Invoice\]/g, bill.invoiceNo)
      .replace(/\[Dues\]/g, `₹${bill.balanceDue}`)
      .replace(/\[Link\]/g, `https://aegis-health.in/pay/${bill.patientId || bill.patientName}`);

    setWhatsappMsg(msg);
    setWhatsappModalOpen(true);
  };

  const handleDispatchWhatsApp = async () => {
    if (!selectedBill) return;
    setWhatsappDeliveryStatus("sent");
    triggerBanner("WhatsApp payload dispatched via Aegis Gateway.");

    const clinicId = user?.clinic_id || "default";
    const logPayload: DBWhatsAppLog = {
      recipient_phone: "+91 99999 88888",
      message_type: "Payment",
      status: "sent",
      sent_by: user?.name || "OPD Front Desk",
      payload: {
        patient_name: selectedBill.patientName,
        message_text: whatsappMsg,
        document_id: selectedBill.invoiceNo
      }
    };

    // Try finding the patient phone from patients registry
    const matchedPt = patients.find(p => p.id === selectedBill.patientId || p.name === selectedBill.patientName);
    if (matchedPt && matchedPt.phone) {
      logPayload.recipient_phone = matchedPt.phone;
    }

    try {
      const newLog = await db.whatsappLogs.create(clinicId, logPayload);

      setTimeout(async () => {
        setWhatsappDeliveryStatus("delivered");
        triggerBanner("WhatsApp message read by patient (Double blue checkmarks).");

        if (newLog.id) {
          await db.whatsappLogs.updateStatus(clinicId, newLog.id, "delivered");
        }

        // Update billing whatsapp status in view
        setBills(prev => prev.map(b => b.invoiceNo === selectedBill.invoiceNo ? { ...b, whatsappStatus: "delivered" } : b));
        window.dispatchEvent(new Event("aegis_data_synced"));
      }, 2000);
    } catch (e) {
      console.error(e);
      triggerBanner("Error sending WhatsApp message.");
    }
  };

  // Mark invoice as fully cleared Paid
  const handleMarkAsPaid = async (invoiceNo: string) => {
    if (paySubmittingRef.current) return;
    const bill = bills.find(b => b.invoiceNo === invoiceNo);
    if (!bill) return;

    paySubmittingRef.current = true;
    try {
      await db.bills.updateStatus(user?.clinic_id || "", invoiceNo, "Paid", bill.grandTotal, 0);

      setBills(prev => prev.map(b => {
        if (b.invoiceNo === invoiceNo) {
          return {
            ...b,
            paidAmount: b.grandTotal,
            balanceDue: 0,
            status: "Paid",
            whatsappStatus: "delivered"
          };
        }
        return b;
      }));
      triggerBanner(`Invoice ${invoiceNo} marked as fully Paid (Cleared dues).`);
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    } catch (err) {
      console.error("Mark bill paid failed:", err);
      triggerBanner("Error updating payment status.");
    } finally {
      paySubmittingRef.current = false;
    }
  };

  // Filter logic
  const filteredBills = bills.filter((b) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      b.invoiceNo.toLowerCase().includes(q) ||
      b.patientName.toLowerCase().includes(q) ||
      b.patientId.toLowerCase().includes(q) ||
      b.paymentMode.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeTab === "All") return true;
    if (activeTab === "Today") return b.date.includes("May 27");
    if (activeTab === "Pending") return b.status === "Overdue" || b.status === "Partial";
    if (activeTab === "Paid") return b.status === "Paid";
    if (activeTab === "GST Bills") return b.gstEnabled;
    if (activeTab === "UPI Payments") return b.paymentMode === "UPI";
    return true;
  });

  // Calculate totals
  const totalRevenue = bills
    .filter(b => b.status === "Paid" || b.status === "Partial")
    .reduce((sum, b) => sum + b.paidAmount, 0);

  const totalDues = bills.reduce((sum, b) => sum + b.balanceDue, 0);

  const gstBillsCount = bills.filter(b => b.gstEnabled).length;

  const pendingFilesCount = useMemo(() => {
    return bills.filter(b => b.status === "Overdue" || b.status === "Partial").length;
  }, [bills]);

  const paymentShares = useMemo(() => {
    if (bills.length === 0) return { upi: 0, cash: 0, card: 0 };
    const upiCount = bills.filter(b => b.paymentMode === "UPI").length;
    const cashCount = bills.filter(b => b.paymentMode === "Cash").length;
    const cardCount = bills.filter(b => b.paymentMode === "Card" || b.paymentMode === "Mixed").length;
    const total = bills.length;
    const upi = Math.round((upiCount / total) * 100);
    const cash = Math.round((cashCount / total) * 100);
    const card = Math.max(0, 100 - upi - cash);
    return { upi, cash, card };
  }, [bills]);

  return (
    <div className="space-y-6 pb-16 relative">
      {/* Toast banner notification */}
      {bannerMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-slate-900 border border-slate-800 text-white text-[12px] font-bold rounded-full shadow-xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-primary" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {/* SECTION 1: FINANCIAL OVERVIEW DASHBOARD */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-[16px] flex flex-col justify-between h-[96px]">
          <div>
            <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">Today's Revenue</span>
            <span className="block text-[18px] font-black text-text-main mt-1">₹{totalRevenue.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex items-center gap-1 text-[9.5px] text-success font-bold mt-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+18% vs last week</span>
          </div>
        </div>

        <div className="glass-card p-4 rounded-[16px] flex flex-col justify-between h-[96px]">
          <div>
            <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">Outstanding Dues</span>
            <span className="block text-[18px] font-black text-danger mt-1">₹{totalDues.toLocaleString("en-IN")}</span>
          </div>
          <span className="text-[9.5px] text-text-muted font-bold">Pending collection from {pendingFilesCount} files</span>
        </div>

        <div className="glass-card p-4 rounded-[16px] flex flex-col justify-between h-[96px]">
          <div>
            <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">GST Invoices Issued</span>
            <span className="block text-[18px] font-black text-text-main mt-1">{gstBillsCount} Bills</span>
          </div>
          <span className="text-[9.5px] text-text-muted font-semibold mt-1 flex items-center gap-1">
            <Receipt className="w-3.5 h-3.5 text-primary" />
            CGST/SGST 9% tracked
          </span>
        </div>

        <div className="glass-card p-4 rounded-[16px] flex flex-col justify-between h-[96px]">
          <div>
            <span className="block text-[10px] text-text-muted font-bold uppercase tracking-wider">UPI GPay Share</span>
            <span className="block text-[18px] font-black text-text-main mt-1">{paymentShares.upi}%</span>
          </div>
          {/* Stacked payment shares bar graph */}
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden flex mt-1">
            <div className="bg-primary h-full" style={{ width: `${paymentShares.upi}%` }} title="UPI" />
            <div className="bg-success h-full" style={{ width: `${paymentShares.cash}%` }} title="Cash" />
            <div className="bg-secondary h-full" style={{ width: `${paymentShares.card}%` }} title="Card" />
          </div>
        </div>
      </div>

      {/* Visual Analytics section: Revenue Trend Chart & Method breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Revenue Trend Line chart */}
        <div className="lg:col-span-2 glass-card p-5 rounded-[20px] space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Activity className="w-4.5 h-4.5 text-primary" />
              <h3 className="text-[13.5px] font-extrabold text-text-main uppercase tracking-wider">OPD Collections Trend</h3>
            </div>
            <span className="text-[9.5px] text-text-muted font-bold">Weekly collections view (May 2026)</span>
          </div>
          
          {/* Inline SVG Chart */}
          <div className="h-[140px] flex items-center justify-center relative select-none">
            <svg viewBox="0 0 500 130" className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {/* Grid Lines */}
              <line x1="0" y1="30" x2="500" y2="30" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="70" x2="500" y2="70" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="110" x2="500" y2="110" stroke="#f1f5f9" strokeWidth="1" />
              
              {/* Chart Line path */}
              <path
                d="M 10 110 Q 100 80, 180 90 T 325 35 T 490 60"
                fill="none"
                stroke="#14B8A6"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              
              {/* Chart Area gradient fill */}
              <path
                d="M 10 110 Q 100 80, 180 90 T 325 35 T 490 60 L 490 120 L 10 120 Z"
                fill="url(#areaGrad)"
              />

              {/* Data circles */}
              <circle cx="10" cy="110" r="4.5" className="fill-white stroke-primary stroke-[2.5]" />
              <circle cx="100" cy="85" r="4.5" className="fill-white stroke-primary stroke-[2.5]" />
              <circle cx="180" cy="90" r="4.5" className="fill-white stroke-primary stroke-[2.5]" />
              <circle cx="325" cy="35" r="4.5" className="fill-white stroke-primary stroke-[2.5]" />
              <circle cx="490" cy="60" r="4.5" className="fill-white stroke-primary stroke-[2.5]" />
            </svg>
          </div>
          
          <div className="grid grid-cols-5 text-center text-[10px] font-bold text-text-muted">
            <span>May 23</span>
            <span>May 24</span>
            <span>May 25</span>
            <span>May 26</span>
            <span>May 27</span>
          </div>
        </div>

        {/* Payment Share breakdown */}
        <div className="glass-card p-5 rounded-[20px] space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h3 className="text-[13.5px] font-extrabold text-text-main uppercase tracking-wider">Payment Breakdown</h3>
          </div>
          <div className="space-y-3 pt-2 text-[11px] font-bold text-text-sub">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                <span>UPI Transactions</span>
              </div>
              <span className="text-text-main">₹12,600 (68%)</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-success" />
                <span>Cash Receipts</span>
              </div>
              <span className="text-text-main">₹4,200 (23%)</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                <span>Card Terminal</span>
              </div>
              <span className="text-text-main">₹1,600 (9%)</span>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-100 p-3 rounded-[14px] text-[10px] text-text-muted font-bold">
            💡 GPay and PhonePe QR codes account for the peak volume in clinic co-pays.
          </div>
        </div>

      </div>

      {/* Invoices Toolbar Search & Filters */}
      <div className="glass-card p-4 rounded-[18px] flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-200/50 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search invoice number, patient name, payment mode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-white border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 transition-all shadow-inner"
          />
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="px-4 h-10 bg-primary hover:bg-primary/95 text-white text-[11.5px] font-extrabold rounded-[12px] transition-all flex items-center justify-center gap-1.5 focus:outline-none hover:shadow-md hover:shadow-primary/10"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Create GST Invoice
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {["All", "Today", "Pending", "Paid", "GST Bills", "UPI Payments"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 text-[11px] font-extrabold rounded-[10px] border whitespace-nowrap focus:outline-none transition-all ${
              activeTab === tab
                ? "bg-primary/10 border-primary/20 text-primary"
                : "bg-white border-slate-200 text-text-sub hover:border-slate-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Invoices listing grid table */}
      {bills.length === 0 ? (
        <div className="glass-card rounded-[20px] p-8 text-center border border-slate-200/50 shadow-sm flex flex-col items-center justify-center min-h-[350px] space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <Calculator className="w-8 h-8" />
          </div>
          <div className="max-w-md space-y-1">
            <h3 className="text-[16px] font-black text-slate-800">No Billing Invoices Generated Yet</h3>
            <p className="text-[12px] text-slate-500 leading-relaxed">
              Start generating GST-compliant invoices and custom UPI QR scan codes. Billing details sync with patient timelines automatically.
            </p>
          </div>
          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-5 h-10 bg-primary hover:bg-primary/95 text-white text-[11.5px] font-extrabold rounded-[12px] transition-all hover:shadow-md hover:shadow-primary/10 flex items-center gap-1.5 focus:outline-none"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Generate First GST Invoice
          </button>
        </div>
      ) : (
        <div className="glass-card rounded-[20px] overflow-hidden border border-slate-200/50 shadow-sm">
          <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-black uppercase tracking-widest text-text-muted">
                <th className="px-6 py-4">Invoice ID</th>
                <th className="px-6 py-4">Patient Profile</th>
                <th className="px-6 py-4">OPD Date</th>
                <th className="px-6 py-4">GST Value</th>
                <th className="px-6 py-4">Grand Total</th>
                <th className="px-6 py-4">Payment Method</th>
                <th className="px-6 py-4">Dues Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150/40 text-[11.5px] font-bold text-text-sub">
              {filteredBills.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-text-muted text-[11px]">
                    No issued invoices found matching active search filters.
                  </td>
                </tr>
              ) : (
                filteredBills.map((bill, index) => (
                  <tr key={index} className="hover:bg-slate-50/60 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary" />
                        <span>{bill.invoiceNo}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div>
                        <span className="block text-text-main leading-tight">{bill.patientName}</span>
                        <span className="block text-[9.5px] text-text-muted font-bold mt-0.5">{bill.patientId}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 font-semibold text-text-muted">{bill.date.split(" • ")[0]}</td>

                    <td className="px-6 py-4">
                      {bill.gstEnabled ? (
                        <span>₹{(bill.cgst + bill.sgst).toFixed(0)} (18%)</span>
                      ) : (
                        <span className="text-text-muted">0% Exempt</span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-text-main font-extrabold">₹{bill.grandTotal.toFixed(0)}</span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 bg-slate-100 rounded font-black text-[9.5px] uppercase text-text-sub">
                        {bill.paymentMode}
                      </span>
                    </td>

                    {/* SECTION 6: PAYMENT STATUS SYSTEM INDICATORS */}
                    <td className="px-6 py-4">
                      <select
                        value={bill.status}
                        onChange={async (e) => {
                          const newStatus = e.target.value;
                          let paidAmount = bill.paidAmount;
                          let balanceDue = bill.balanceDue;
                          if (newStatus === "Paid") {
                            paidAmount = bill.grandTotal;
                            balanceDue = 0;
                          } else if (newStatus === "Refunded") {
                            paidAmount = 0;
                            balanceDue = 0;
                          } else if (newStatus === "Overdue") {
                            paidAmount = 0;
                            balanceDue = bill.grandTotal;
                          }
                          
                          try {
                            await db.bills.updateStatus(user?.clinic_id || "", bill.invoiceNo, newStatus, paidAmount, balanceDue);
                            setBills(prev => prev.map(b => {
                              if (b.invoiceNo === bill.invoiceNo) {
                                return {
                                  ...b,
                                  status: newStatus,
                                  paidAmount,
                                  balanceDue
                                };
                              }
                              return b;
                            }));
                            triggerBanner(`Invoice ${bill.invoiceNo} status updated to ${newStatus}.`);
                          } catch (err) {
                            console.error("Quick status update failed:", err);
                            triggerBanner("Error updating payment status.");
                          }
                        }}
                        className={`px-2.5 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider bg-transparent border focus:outline-none cursor-pointer ${
                          bill.status === "Paid"
                            ? "bg-success/10 text-success border-success/20"
                            : bill.status === "Partial"
                            ? "bg-warning/10 text-warning border-warning/20"
                            : bill.status === "Refunded"
                            ? "bg-slate-100 text-slate-500 border-slate-200"
                            : "bg-danger/10 text-danger border-danger/20"
                        }`}
                      >
                        <option value="Paid" className="bg-white text-success">Paid</option>
                        <option value="Partial" className="bg-white text-warning">Partial</option>
                        <option value="Overdue" className="bg-white text-danger">Overdue</option>
                        <option value="Refunded" className="bg-white text-slate-500">Refunded</option>
                      </select>
                      {bill.balanceDue > 0 && bill.status !== "Refunded" && (
                        <span className="block text-[9.5px] text-text-muted mt-1">₹{bill.balanceDue.toFixed(0)} due</span>
                      )}
                    </td>

                    {/* Action buttons */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedBill(bill);
                            setPreviewModalOpen(true);
                          }}
                          className="px-2 py-1.5 bg-primary/10 hover:bg-primary text-primary hover:text-white rounded-[8px] text-[10.5px] font-black transition-all flex items-center gap-1 focus:outline-none shadow-sm"
                          title="View Invoice Letterhead"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                        
                        <button
                          onClick={() => {
                            setSelectedBill(bill);
                            setEditConsultFee(bill.consultationFee.toString());
                            setEditMedicineCharge(bill.medicineCharge.toString());
                            setEditLabCharge(bill.labCharge.toString());
                            setEditProcedureCharge(bill.procedureCharge.toString());
                            setEditDiscount(bill.discount.toString());
                            setEditGstEnabled(bill.gstEnabled);
                            setEditPaymentMode(bill.paymentMode);
                            setEditPaidAmount(bill.paidAmount.toString());
                            setEditNotes(bill.notes || "");
                            setEditStatus(bill.status);
                            setEditModalOpen(true);
                          }}
                          className="p-1.5 hover:bg-slate-150 rounded text-text-sub transition-colors focus:outline-none"
                          title="Edit Invoice Fields"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleWhatsAppOutreach(bill)}
                          className="p-1.5 hover:bg-slate-100 rounded text-text-sub transition-colors focus:outline-none"
                          title="WhatsApp Dispatch Invoice"
                        >
                          <MessageSquare className="w-4 h-4 text-success" />
                        </button>

                        {bill.status !== "Paid" && (
                          <button
                            onClick={() => handleMarkAsPaid(bill.invoiceNo)}
                            className="px-2 py-1 bg-success text-white rounded-[6px] hover:shadow text-[10px] font-bold transition-all focus:outline-none"
                            title="Mark Dues Paid"
                          >
                            Clear
                          </button>
                        )}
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

      {/* ==========================================
          SECTION 2: QUICK BILL CREATION MODAL
         ========================================== */}
      {createModalOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary" />
                <h3 className="text-[14.5px] font-extrabold text-text-main">Create GST Invoice Record</h3>
              </div>
              <button 
                onClick={() => setCreateModalOpen(false)}
                className="p-1 hover:bg-slate-250 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="p-6 space-y-3.5 text-[11px] font-bold text-text-sub max-h-[420px] overflow-y-auto">
              {existingBill && (
                <div className="bg-warning/10 border border-warning/20 p-3.5 rounded-[14px] text-[11px] text-warning space-y-2 mb-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>
                      <b>Invoice already exists today</b> for this patient ({existingBill.invoiceNo || existingBill.invoice_no}).
                    </span>
                  </div>
                  <div className="flex gap-2 pt-1 border-t border-warning/15">
                    <button
                      type="button"
                      onClick={() => setBillingAction("overwrite")}
                      className={`flex-1 h-7 rounded-lg text-[10px] font-black uppercase transition-all ${
                        billingAction === "overwrite"
                          ? "bg-warning text-slate-905 shadow-sm"
                          : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      Overwrite INV ({existingBill.invoiceNo || existingBill.invoice_no})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const confirmDuplicate = window.confirm("Are you sure you want to generate a duplicate invoice for this patient today?");
                        if (confirmDuplicate) {
                          setBillingAction("create");
                        }
                      }}
                      className={`flex-1 h-7 rounded-lg text-[10px] font-black uppercase transition-all ${
                        billingAction === "create"
                          ? "bg-primary text-white shadow-sm"
                          : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      Create New Invoice
                    </button>
                  </div>
                </div>
              )}
              
              {/* Patient Selector */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Select Patient</label>
                <select
                  value={formPatientId}
                  onChange={(e) => setFormPatientId(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-text-main focus:outline-none focus:bg-white"
                >
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
                  ))}
                </select>
              </div>

              {/* Grid: consultation fee, medicine charge */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Consultation Fee</label>
                  <input
                    type="number"
                    value={formConsultFee}
                    onChange={(e) => setFormConsultFee(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Medicine Charges</label>
                  <input
                    type="number"
                    value={formMedicineCharge}
                    onChange={(e) => setFormMedicineCharge(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              {/* Grid: lab charge, procedure charge */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Lab Charges (ECG/Blood)</label>
                  <input
                    type="number"
                    value={formLabCharge}
                    onChange={(e) => setFormLabCharge(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Procedure Charges</label>
                  <input
                    type="number"
                    value={formProcedureCharge}
                    onChange={(e) => setFormProcedureCharge(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              {/* Discount and Payment Mode */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Discount Deduction (₹)</label>
                  <input
                    type="number"
                    value={formDiscount}
                    onChange={(e) => setFormDiscount(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Payment Channel</label>
                  <select
                    value={formPaymentMode}
                    onChange={(e) => setFormPaymentMode(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  >
                    <option value="UPI">UPI GPay/PhonePe</option>
                    <option value="Cash">Cash Receipt</option>
                    <option value="Card">Card Swipe Terminal</option>
                    <option value="Mixed">Mixed Payment</option>
                  </select>
                </div>
              </div>

              {/* Paid Amount (For partial calculations) */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Paid Amount (Leave blank if fully paid)</label>
                <input
                  type="number"
                  placeholder="e.g. 500"
                  value={formPaidAmount}
                  onChange={(e) => setFormPaidAmount(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white shadow-inner"
                />
              </div>

              {/* Invoice Notes */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Invoice Notes</label>
                <textarea
                  rows={2}
                  placeholder="e.g. consultation fee discount applied, follow-up notes..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white resize-none"
                />
              </div>

              {/* GST Toggle and Calculations output preview */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-text-main">Apply 18% CGST/SGST Taxes</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormGstEnabled(!formGstEnabled)}
                  className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none border ${
                    formGstEnabled ? "bg-primary border-primary/20" : "bg-slate-200 border-slate-350"
                  }`}
                >
                  <span className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                    formGstEnabled ? "left-5" : "left-0.5"
                  }`} />
                </button>
              </div>

              {/* Auto calculated totals box */}
              <div className="bg-slate-50 border border-slate-150 p-3 rounded-[16px] space-y-1.5 text-[11px] font-bold text-text-sub shadow-inner">
                <div className="flex justify-between">
                  <span className="text-text-muted">Item Subtotal</span>
                  <span className="text-text-main">₹{getFormCalculations().subtotal.toFixed(0)}</span>
                </div>
                {formGstEnabled && (
                  <div className="flex justify-between text-[10px] text-text-muted font-medium">
                    <span>CGST (9%) + SGST (9%)</span>
                    <span>₹{(getFormCalculations().cgst + getFormCalculations().sgst).toFixed(0)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200/60 pt-1.5">
                  <span className="text-text-main font-black">Grand Total Invoice</span>
                  <span className="text-primary font-black">₹{getFormCalculations().grandTotal.toFixed(0)}</span>
                </div>
                {getFormCalculations().balanceDue > 0 && (
                  <div className="flex justify-between text-danger font-extrabold text-[10px]">
                    <span>Balance Dues</span>
                    <span>₹{getFormCalculations().balanceDue.toFixed(0)}</span>
                  </div>
                )}
              </div>

            </div>

            {/* Footer buttons */}
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-2">
              <button
                onClick={() => handleCreateInvoice(false)}
                className="px-3.5 h-10 border border-slate-200 hover:bg-slate-100 text-text-sub text-[11px] font-black rounded-[10px] transition-colors focus:outline-none order-2 sm:order-1"
              >
                Save Record Only
              </button>
              <button
                onClick={() => handleCreateInvoice(true)}
                className="px-4 h-10 bg-primary text-white text-[11.5px] font-black rounded-[10px] hover:shadow-md hover:shadow-primary/10 transition-all focus:outline-none order-1 sm:order-2"
              >
                Save & Share WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          SECTION 8: QUICK EDIT BILL MODAL WORKFLOW
         ========================================== */}
      {editModalOpen && selectedBill && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-primary" />
                <h3 className="text-[14.5px] font-extrabold text-text-main">Edit Invoice: {selectedBill.invoiceNo}</h3>
              </div>
              <button 
                onClick={() => setEditModalOpen(false)}
                className="p-1 hover:bg-slate-250 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="p-6 space-y-3.5 text-[11px] font-bold text-text-sub max-h-[420px] overflow-y-auto">
              
              {/* Demographics details info */}
              <div className="bg-slate-50 p-3 rounded-[12px] border border-slate-100 text-[10.5px]">
                <span className="text-text-muted font-bold uppercase tracking-wider block mb-0.5">Patient Details</span>
                <span className="text-text-main font-extrabold block">{selectedBill.patientName} ({selectedBill.patientId})</span>
              </div>

              {/* Grid: fees */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Consultation Fee</label>
                  <input
                    type="number"
                    value={editConsultFee}
                    onChange={(e) => setEditConsultFee(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Medicine Charges</label>
                  <input
                    type="number"
                    value={editMedicineCharge}
                    onChange={(e) => setEditMedicineCharge(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              {/* Grid: labs */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Lab Charges (ECG/Blood)</label>
                  <input
                    type="number"
                    value={editLabCharge}
                    onChange={(e) => setEditLabCharge(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Procedure Charges</label>
                  <input
                    type="number"
                    value={editProcedureCharge}
                    onChange={(e) => setEditProcedureCharge(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              {/* Discount & Payment mode */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Discount Deduction (₹)</label>
                  <input
                    type="number"
                    value={editDiscount}
                    onChange={(e) => setEditDiscount(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Payment Channel</label>
                  <select
                    value={editPaymentMode}
                    onChange={(e) => setEditPaymentMode(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                  >
                    <option value="UPI">UPI GPay/PhonePe</option>
                    <option value="Cash">Cash Receipt</option>
                    <option value="Card">Card Swipe Terminal</option>
                    <option value="Mixed">Mixed Payment</option>
                  </select>
                </div>
              </div>

              {/* Paid Amount */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Paid Amount (Leave blank if fully paid)</label>
                <input
                  type="number"
                  placeholder="e.g. 500"
                  value={editPaidAmount}
                  onChange={(e) => setEditPaidAmount(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white shadow-inner"
                />
              </div>

              {/* Payment Status Dropdown Override */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Payment Status Override</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-text-main focus:outline-none focus:bg-white cursor-pointer"
                >
                  <option value="Paid">Paid</option>
                  <option value="Partial">Partial</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>

              {/* Invoice Notes */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Invoice Notes</label>
                <textarea
                  rows={2}
                  placeholder="e.g. consultation fee discount applied, follow-up notes..."
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:bg-white resize-none"
                />
              </div>

              {/* GST Toggle */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-text-main">Apply 18% CGST/SGST Taxes</span>
                <button
                  type="button"
                  onClick={() => setEditGstEnabled(!editGstEnabled)}
                  className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none border ${
                    editGstEnabled ? "bg-primary border-primary/20" : "bg-slate-200 border-slate-350"
                  }`}
                >
                  <span className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                    editGstEnabled ? "left-5" : "left-0.5"
                  }`} />
                </button>
              </div>

              {/* Auto calculated totals box */}
              <div className="bg-slate-50 border border-slate-150 p-3 rounded-[16px] space-y-1.5 text-[11px] font-bold text-text-sub shadow-inner">
                <div className="flex justify-between">
                  <span className="text-text-muted">Item Subtotal</span>
                  <span className="text-text-main">₹{getEditCalculations().subtotal.toFixed(0)}</span>
                </div>
                {editGstEnabled && (
                  <div className="flex justify-between text-[10px] text-text-muted font-medium">
                    <span>CGST (9%) + SGST (9%)</span>
                    <span>₹{(getEditCalculations().cgst + getEditCalculations().sgst).toFixed(0)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200/60 pt-1.5">
                  <span className="text-text-main font-black">Grand Total Invoice</span>
                  <span className="text-primary font-black">₹{getEditCalculations().grandTotal.toFixed(0)}</span>
                </div>
                {getEditCalculations().balanceDue > 0 && (
                  <div className="flex justify-between text-danger font-extrabold text-[10px]">
                    <span>Balance Dues</span>
                    <span>₹{getEditCalculations().balanceDue.toFixed(0)}</span>
                  </div>
                )}
              </div>

            </div>

            {/* Footer buttons */}
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setEditModalOpen(false)}
                className="px-3.5 h-9 border border-slate-200 hover:bg-slate-100 text-text-sub text-[10.5px] font-bold rounded-[8px] transition-colors focus:outline-none"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEditInvoice}
                className="px-4 h-9 bg-primary text-white text-[10.5px] font-extrabold rounded-[8px] hover:shadow-md hover:shadow-primary/10 transition-all focus:outline-none"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          SECTION 3: PREMIUM GST INVOICE DESIGN MODAL
         ========================================== */}
      {previewModalOpen && selectedBill && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Modal actions bar */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-primary" />
                <h3 className="text-[13px] font-extrabold text-text-main uppercase tracking-wider">Print GST Invoice Preview</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownloadInvoicePDF(selectedBill)}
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
                    setSelectedBill(null);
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
                    onClick={() => handleDownloadInvoicePDF(selectedBill)}
                    className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black uppercase focus:outline-none transition-colors"
                  >
                    Retry Download
                  </button>
                  <button 
                    onClick={() => {
                      printElement("print-invoice-area");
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
            <div id="print-invoice-area" className="p-8 space-y-6 max-h-[500px] overflow-y-auto bg-white font-sans text-slate-800">
              
              {/* Header Letterhead */}
              {clinicSettings?.show_letterhead !== false ? (
                <div className="flex justify-between items-start border-b-[2.5px] border-primary pb-4">
                  <div>
                    <h1 className="text-[18px] font-black text-text-main tracking-tight">
                      {clinicSettings?.name || "APOLLO CLINIC"}
                    </h1>
                    <span className="text-[9.5px] text-text-muted font-bold block">{clinicSettings?.address || "14, Outer Ring Road, Indiranagar, Bengaluru"}</span>
                    <span className="text-[9px] text-text-muted font-semibold block mt-0.5">Phone: {clinicSettings?.phone || "+91 80 4920 1200"} | GSTIN: {clinicSettings?.gstin || "29AAAAA0000A1Z5"}</span>
                  </div>
                  <div className="text-right">
                    <h2 className="text-[12.5px] font-extrabold text-text-main leading-tight">Tax Invoice Receipt</h2>
                    <span className="text-[9.5px] text-text-muted block mt-1">Invoice: <b>{selectedBill.invoiceNo}</b></span>
                    <span className="text-[9px] text-text-muted block mt-0.5">Date: {selectedBill.date.split(" • ")[0]}</span>
                  </div>
                </div>
              ) : (
                <div className="h-[110px]" /> // Blank spacer for pre-printed letterhead
              )}

              {/* Patient and Doctor info */}
              <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 border border-slate-100 rounded-[14px] text-[11px] font-bold text-text-sub leading-normal">
                <div>
                  <span className="text-text-muted block text-[9.5px] uppercase font-medium">Billed Patient</span>
                  <span className="text-text-main block">{selectedBill.patientName}</span>
                  <span className="text-text-muted block font-medium mt-0.5">ID: {selectedBill.patientId}</span>
                </div>
                <div className="text-right">
                  <span className="text-text-muted block text-[9.5px] uppercase font-medium">Consulting Physician</span>
                  <span className="text-text-main block">Dr. Sarah Connor</span>
                  <span className="text-text-muted block font-medium mt-0.5">Cardiology OPD</span>
                </div>
              </div>

              {/* Services details table */}
              <div className="space-y-4">
                <span className="text-[12px] font-black text-text-main border-b border-slate-100 pb-1 block">Itemized Services</span>
                
                <table className="w-full text-left text-[11px] font-bold text-text-sub border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-text-muted text-[9px] uppercase tracking-wider">
                      <th className="py-2">Service Description</th>
                      <th className="py-2 text-right">Standard Fee</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-text-sub">
                    {selectedBill.consultationFee > 0 && (
                      <tr>
                        <td className="py-3">OPD Medical Consultation Fee</td>
                        <td className="py-3 text-right text-text-main">₹{selectedBill.consultationFee.toFixed(0)}</td>
                      </tr>
                    )}
                    {selectedBill.medicineCharge > 0 && (
                      <tr>
                        <td className="py-3">Prescribed Pharmacy Medications</td>
                        <td className="py-3 text-right text-text-main">₹{selectedBill.medicineCharge.toFixed(0)}</td>
                      </tr>
                    )}
                    {selectedBill.labCharge > 0 && (
                      <tr>
                        <td className="py-3">Diagnostic Lab & ECG Tests</td>
                        <td className="py-3 text-right text-text-main">₹{selectedBill.labCharge.toFixed(0)}</td>
                      </tr>
                    )}
                    {selectedBill.procedureCharge > 0 && (
                      <tr>
                        <td className="py-3">Nebulisation / Clinical Procedures</td>
                        <td className="py-3 text-right text-text-main">₹{selectedBill.procedureCharge.toFixed(0)}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Financial Breakdowns */}
              <div className="flex justify-between items-start gap-8 pt-4 border-t border-slate-100">
                <div className="text-[10px] text-text-muted font-bold space-y-1 flex-1">
                  <span>GST Breakdown Summary (Rule 29 - Bengaluru Hub):</span>
                  {selectedBill.gstEnabled ? (
                    <>
                      <span className="block">Intra-State CGST (9%) applied on subtotal.</span>
                      <span className="block">Intra-State SGST (9%) applied on subtotal.</span>
                    </>
                  ) : (
                    <span className="block">Consultation is Exempted from CGST/SGST Taxes under Section 11 of GST Act.</span>
                  )}
                </div>
                
                <div className="w-[200px] text-[11px] font-bold text-text-sub space-y-1.5 text-right">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Item Subtotal:</span>
                    <span className="text-text-main">₹{selectedBill.subtotal.toFixed(0)}</span>
                  </div>
                  {selectedBill.discount > 0 && (
                    <div className="flex justify-between text-success">
                      <span>Deductions Discount:</span>
                      <span>-₹{selectedBill.discount.toFixed(0)}</span>
                    </div>
                  )}
                  {selectedBill.gstEnabled && (
                    <>
                      <div className="flex justify-between text-[10px] text-text-muted font-medium">
                        <span>CGST (9%):</span>
                        <span>₹{selectedBill.cgst.toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between text-[10px] text-text-muted font-medium">
                        <span>SGST (9%):</span>
                        <span>₹{selectedBill.sgst.toFixed(0)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between border-t border-slate-200/60 pt-1.5">
                    <span className="text-text-main font-black">Grand Total:</span>
                    <span className="text-primary font-black">₹{selectedBill.grandTotal.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-text-muted">
                    <span>Paid Amount:</span>
                    <span>₹{selectedBill.paidAmount.toFixed(0)}</span>
                  </div>
                  {selectedBill.balanceDue > 0 && (
                    <div className="flex justify-between text-danger font-extrabold">
                      <span>Remaining Balance Due:</span>
                      <span>₹{selectedBill.balanceDue.toFixed(0)}</span>
                    </div>
                  )}
                </div>
              </div>

              {selectedBill.notes && (
                <div className="bg-slate-50/50 border border-slate-150 p-4 rounded-[16px] text-[11px] font-bold">
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block mb-1">Invoice Notes</span>
                  <p className="text-text-main leading-relaxed font-semibold">{selectedBill.notes}</p>
                </div>
              )}

              {/* Custom Invoice Footer Message */}
              <div className="bg-slate-50/50 border border-slate-150 p-4 rounded-[16px] text-[11px] font-bold text-center text-text-sub">
                <p className="italic leading-relaxed">
                  {clinicSettings?.invoice_footer_msg || "Thank you for choosing Aegis Care. Get well soon!"}
                </p>
              </div>

              {/* Dynamic QR Dynamic Payments + Signature layout footer */}
              <div className="flex justify-between items-end border-t border-slate-100 pt-6">
                
                {/* Dynamic UPI QR Code box placeholder */}
                <div className="flex items-center gap-3">
                  {selectedBill.status === "Paid" ? (
                    <div className="flex items-center gap-2 px-3 py-2 bg-success/15 border border-success/30 rounded-lg text-success text-[11px] font-black uppercase">
                      <Check className="w-4.5 h-4.5 stroke-[2.5]" />
                      <span>Invoice Cleared</span>
                    </div>
                  ) : (
                    <>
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
                        <span className="block text-[8px] text-text-muted uppercase font-bold">UPI GPay Scan QR</span>
                        <span className="block text-[10.5px] font-black text-text-main">₹{selectedBill.balanceDue.toFixed(0)} Pending</span>
                        <span className="block text-[8px] text-text-muted font-medium mt-0.5">Apollo Co-pay collections</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Doctor signature section */}
                <div className="text-center">
                  <span className="block text-[10.5px] font-extrabold text-text-main leading-none">Anjali Sharma</span>
                  <span className="block text-[8px] text-text-muted mt-1 uppercase tracking-widest font-black">OPD Billing Desk</span>
                </div>
              </div>

            </div>

            {/* Modal footer print action */}
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setSelectedBill(null)}
                className="px-3.5 h-9 border border-slate-200 hover:bg-slate-100 text-text-sub text-[10.5px] font-bold rounded-[8px] transition-colors focus:outline-none"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  printElement("print-invoice-area");
                  triggerBanner("Initiated print preview dialog.");
                }}
                className="px-4 h-9 bg-primary text-white text-[10.5px] font-extrabold rounded-[8px] hover:shadow-md hover:shadow-primary/10 transition-all focus:outline-none"
              >
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          WHATSAPP OUTREACH DISPATCH WITH PDF PREVIEW
         ========================================== */}
      {whatsappModalOpen && selectedBill && (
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

            {/* Body */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-150">
              
              {/* Left Column: Form Draft */}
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

                  {/* Delivery Status */}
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

                {/* Footer Buttons */}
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

              {/* Right Column: PDF Preview */}
              <div className="p-6 bg-slate-50/50 space-y-4 max-h-[460px] overflow-y-auto">
                <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest border-b border-slate-150 pb-1">
                  Live Document PDF Preview
                </span>
                
                {/* Billing Invoice Preview */}
                <div className="bg-white border border-slate-200/40 p-4 rounded-xl text-[9.5px] text-text-sub space-y-3 shadow-sm">
                  <div className="flex justify-between border-b pb-1.5 border-primary/40">
                    <div>
                      <span className="block font-black text-text-main text-[11px]">APOLLO CLINIC</span>
                      <span className="block text-[8px] text-text-muted">GSTIN: 29AAAAA0000A1Z5</span>
                    </div>
                    <div className="text-right">
                      <span className="block font-black text-text-main text-[10px]">Tax Invoice</span>
                      <span className="block text-[8px] text-text-muted">{selectedBill.invoiceNo}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    {selectedBill.consultationFee > 0 && (
                      <div className="flex justify-between border-b py-1">
                        <span>OPD Medical Consultation Fee</span>
                        <span>₹{selectedBill.consultationFee}</span>
                      </div>
                    )}
                    {selectedBill.medicineCharge > 0 && (
                      <div className="flex justify-between border-b py-1">
                        <span>Pharmacy Medications</span>
                        <span>₹{selectedBill.medicineCharge}</span>
                      </div>
                    )}
                    {selectedBill.labCharge > 0 && (
                      <div className="flex justify-between border-b py-1">
                        <span>Diagnostic Lab & ECG Tests</span>
                        <span>₹{selectedBill.labCharge}</span>
                      </div>
                    )}
                    {selectedBill.procedureCharge > 0 && (
                      <div className="flex justify-between border-b py-1">
                        <span>Nebulisation / Clinical Procedures</span>
                        <span>₹{selectedBill.procedureCharge}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-black text-text-main pt-1.5">
                      <span>Grand Total:</span>
                      <span className="text-primary">₹{selectedBill.grandTotal}</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-2 rounded text-[7.5px] text-text-muted text-center uppercase tracking-wider">
                    Payment Mode: {selectedBill.paymentMode} • direct to Clinic A/C
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-[12px] font-bold text-text-sub flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span>Loading billing desk...</span>
        </div>
      </div>
    }>
      <BillingWorkspace />
    </Suspense>
  );
}
