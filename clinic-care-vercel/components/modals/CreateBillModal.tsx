"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Receipt, CreditCard, Landmark, Coins, Plus, Trash, Loader2, Smartphone, MessageSquare, Printer, CheckCircle, AlertCircle } from "lucide-react";
import { db } from "@/lib/db";
import { useAuth } from "@/context/AuthContext";

interface CreateBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (bill: any) => void;
  defaultPatientId?: string;
}

const availableItems = [
  { name: "General Consultation Fee", price: 300 },
  { name: "Specialist Consultation Fee", price: 500 },
  { name: "Electrocardiogram (ECG)", price: 400 },
  { name: "Complete Hemogram (CBC)", price: 350 },
  { name: "Wound Dressing / Sutures", price: 200 },
  { name: "Nebulizer Session", price: 150 },
];

export default function CreateBillModal({ isOpen, onClose, onSuccess, defaultPatientId }: CreateBillModalProps) {
  const { user } = useAuth();
  const clinicId = user?.clinic_id || "";
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);
  const submittingRef = useRef(false);
  const [patientId, setPatientId] = useState("");
  const [existingBill, setExistingBill] = useState<any | null>(null);
  const [billingAction, setBillingAction] = useState<"create" | "overwrite">("create");

  useEffect(() => {
    if (isOpen && patientId && clinicId) {
      db.bills.list(clinicId).then((bills) => {
        const todayStr = new Date().toLocaleDateString("en-IN", {
          day: "numeric", month: "short", year: "numeric"
        });
        
        const match = bills.find(b => 
          b.patient_id === patientId && 
          (b.date?.includes("Just Now") || b.date?.includes(todayStr) || (b.created_at && new Date(b.created_at).toDateString() === new Date().toDateString()))
        );

        if (match) {
          setExistingBill(match);
          setBillingAction("overwrite");
        } else {
          setExistingBill(null);
          setBillingAction("create");
        }
      }).catch(err => console.error("Error checking existing bills:", err));
    } else {
      setExistingBill(null);
      setBillingAction("create");
    }
  }, [patientId, isOpen, clinicId]);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [paymentStatus, setPaymentStatus] = useState("Paid");
  const [gstEnabled, setGstEnabled] = useState(true);
  const [gstRate, setGstRate] = useState(12); // default to 12% combined
  const [discountInput, setDiscountInput] = useState(0);
  const [showRecoveredBanner, setShowRecoveredBanner] = useState(false);
  
  // Custom items list in invoice
  const [invoiceItems, setInvoiceItems] = useState<{ id: string; name: string; price: number }[]>([]);

  const [selectedItemToAdd, setSelectedItemToAdd] = useState(availableItems[0].name);

  // Load patients from DB on open and check draft
  useEffect(() => {
    if (isOpen) {
      if (clinicId) {
        db.patients.list(clinicId).then((list) => {
          setPatients(list);
          if (defaultPatientId && list.some(p => p.patient_id === defaultPatientId || p.id === defaultPatientId)) {
            setPatientId(defaultPatientId);
          } else if (list.length > 0) {
            setPatientId(list[0].patient_id || list[0].id || "");
          }
        }).catch(err => console.error(err));
      }
      
      // Load draft
      const draft = localStorage.getItem("aegis_billing_modal_draft");
      if (draft) {
        try {
          const parsed = JSON.parse(draft);
          if (parsed.invoiceItems?.length > 0 || parsed.patientId) {
            setInvoiceItems(parsed.invoiceItems || []);
            setPatientId(parsed.patientId || "");
            setPaymentMethod(parsed.paymentMethod || "UPI");
            setPaymentStatus(parsed.paymentStatus || "Paid");
            setGstEnabled(parsed.gstEnabled !== undefined ? parsed.gstEnabled : true);
            setGstRate(parsed.gstRate !== undefined ? parsed.gstRate : 12);
            setDiscountInput(parsed.discountInput || 0);
            setShowRecoveredBanner(true);
            return; // skip default preset
          }
        } catch {}
      }

      // Default to adding a General Consultation Fee to speed up billing
      setInvoiceItems([
        { id: "1", name: "General Consultation Fee", price: 300 }
      ]);
    } else {
      setInvoiceItems([]);
      setDiscountInput(0);
      setGstRate(12);
      setShowRecoveredBanner(false);
    }
  }, [isOpen]);

  // Save draft whenever inputs change
  useEffect(() => {
    if (isOpen && (invoiceItems.length > 0 || patientId)) {
      localStorage.setItem("aegis_billing_modal_draft", JSON.stringify({
        invoiceItems,
        patientId,
        paymentMethod,
        paymentStatus,
        gstEnabled,
        gstRate,
        discountInput
      }));
    }
  }, [invoiceItems, patientId, paymentMethod, paymentStatus, gstEnabled, gstRate, discountInput, isOpen]);

  const handleDiscardDraft = () => {
    localStorage.removeItem("aegis_billing_modal_draft");
    setInvoiceItems([
      { id: "1", name: "General Consultation Fee", price: 300 }
    ]);
    setPatientId(patients[0]?.patient_id || patients[0]?.id || "");
    setPaymentMethod("UPI");
    setPaymentStatus("Paid");
    setGstEnabled(true);
    setGstRate(12);
    setDiscountInput(0);
    setShowRecoveredBanner(false);
  };

  const handleAddItem = (itemName?: string) => {
    const targetName = itemName || selectedItemToAdd;
    const matched = availableItems.find((i) => i.name === targetName);
    if (!matched) return;
    setInvoiceItems((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, name: matched.name, price: matched.price },
    ]);
  };

  const applyConsultPreset = (fee: number) => {
    setInvoiceItems([
      { id: `${Date.now()}`, name: fee === 300 ? "General Consultation Fee" : "Specialist Consultation Fee", price: fee }
    ]);
  };

  const handleRemoveItem = (id: string) => {
    setInvoiceItems((prev) => prev.filter((i) => i.id !== id));
  };

  // Pricing calculations (INR with CGST/SGST Splitting)
  const subtotal = invoiceItems.reduce((acc, curr) => acc + curr.price, 0);
  const discount = Math.max(0, Math.min(subtotal, discountInput)); // Cap discount to subtotal
  const taxableAmount = Math.max(0, subtotal - discount);
  const taxRate = gstEnabled ? gstRate / 100 : 0; 
  const cgst = taxableAmount * (taxRate / 2);
  const sgst = taxableAmount * (taxRate / 2);
  const grandTotal = taxableAmount + cgst + sgst;

  const handleSubmit = async (e: React.FormEvent) => {
    if (submittingRef.current) return;
    if (invoiceItems.length === 0 || !patientId) return;

    if (existingBill) {
      const actionName = billingAction === "overwrite" ? "overwrite the existing invoice" : "create a duplicate invoice";
      const confirmSubmit = window.confirm(`An invoice already exists for this patient today. Are you sure you want to ${actionName}?`);
      if (!confirmSubmit) {
        return;
      }
    }

    submittingRef.current = true;
    setLoading(true);
    try {
      const selectedPatient = patients.find((p) => (p.patient_id === patientId || p.id === patientId));
      const invoiceNo = `INV-2026-${Math.floor(100 + Math.random() * 900)}`;
      
      const payload = {
        invoice_no: invoiceNo,
        patient_id: patientId,
        patient_name: selectedPatient?.name || "Walk-in Patient",
        consultation_fee: invoiceItems.find(i => i.name.includes("Consultation"))?.price || 0,
        medicine_charge: 0,
        lab_charge: invoiceItems.find(i => i.name.includes("CBC"))?.price || 0,
        procedure_charge: invoiceItems.filter(i => !i.name.includes("Consultation") && !i.name.includes("CBC")).reduce((acc, curr) => acc + curr.price, 0),
        discount: discount,
        gst_enabled: gstEnabled,
        grand_total: Math.round(grandTotal),
        paid_amount: paymentStatus === "Paid" ? Math.round(grandTotal) : 0,
        balance_due: paymentStatus === "Paid" ? 0 : Math.round(grandTotal),
        status: paymentStatus,
        payment_mode: paymentMethod,
        whatsapp_status: "sent",
        notes: "Generated via Receptionist Fast Billing."
      };

      const isOfflineSim = localStorage.getItem("aegis_offline") === "true" || !navigator.onLine;
      if (isOfflineSim) {
        const queueKey = clinicId ? `aegis_sync_queue_${clinicId}` : "aegis_sync_queue";
        const queue = JSON.parse(localStorage.getItem(queueKey) || "[]");
        queue.push({
          id: "sync-" + Date.now(),
          type: existingBill && billingAction === "overwrite" ? "update_bill" : "create_bill",
          invoice_no: existingBill && billingAction === "overwrite" ? (existingBill.invoice_no || existingBill.invoiceNo) : undefined,
          data: payload,
          timestamp: Date.now()
        });
        localStorage.setItem(queueKey, JSON.stringify(queue));
        window.dispatchEvent(new Event("sync_queue_updated"));

        if (onSuccess) {
          onSuccess({
            invoiceNo: existingBill && billingAction === "overwrite" ? (existingBill.invoice_no || existingBill.invoiceNo) : payload.invoice_no,
            patientName: payload.patient_name,
            itemsCount: invoiceItems.length,
            total: payload.grand_total,
            method: payload.payment_mode,
            status: payload.status,
            date: new Date().toLocaleDateString("en-IN")
          });
        }
        localStorage.removeItem("aegis_billing_modal_draft");
        onClose();
        return;
      }

      if (existingBill && billingAction === "overwrite") {
        await db.bills.update(clinicId, existingBill.invoice_no || existingBill.invoiceNo, payload);
      } else {
        await db.bills.create(clinicId, payload);
      }

      // Dispatch sync events to refresh billing list and dashboard metrics
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));

      if (onSuccess) {
        onSuccess({
          invoiceNo: payload.invoice_no,
          patientName: payload.patient_name,
          itemsCount: invoiceItems.length,
          total: payload.grand_total,
          method: payload.payment_mode,
          status: payload.status,
          date: new Date().toLocaleDateString("en-IN")
        });
      }
      localStorage.removeItem("aegis_billing_modal_draft");
      onClose();
    } catch (err) {
      console.error(err);
      alert("Failed to create bill: " + (err instanceof Error ? err.message : String(err)));
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[4px]"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative w-full max-w-lg bg-white rounded-[24px] shadow-modal border border-slate-100 p-6 md:p-8 z-10 max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-[17px] font-extrabold text-text-main">One-Click Fast Billing</h3>
                <p className="text-[11.5px] text-text-muted mt-0.5">
                  Rapid invoice generation with pre-set consultation fees and favorite items.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-[10px] hover:bg-slate-100 text-text-muted hover:text-text-main transition-colors focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Draft Recovery Banner */}
            {showRecoveredBanner && (
              <div className="mb-4 bg-primary/5 border border-primary/15 p-3 rounded-[14px] text-[11.5px] text-text-sub flex items-center justify-between gap-3 shadow-inner animate-in slide-in-from-top-2 duration-200">
                <div className="flex items-center gap-2">
                  <Coins className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>Unsaved fast billing draft loaded.</span>
                </div>
                <button
                  type="button"
                  onClick={handleDiscardDraft}
                  className="px-2.5 h-7 border border-slate-200 hover:bg-slate-100 text-slate-500 text-[10px] font-black rounded-lg transition-all focus:outline-none flex items-center gap-1"
                >
                  Discard Draft
                </button>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 flex flex-col flex-1 overflow-hidden">
              <div className="overflow-y-auto pr-1.5 flex-1 space-y-4 max-h-[calc(90vh-160px)]">
              {existingBill && (
                <div className="bg-warning/10 border border-warning/20 p-3.5 rounded-[14px] text-[11.5px] text-warning space-y-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>
                      <b>Invoice already exists today</b> for this patient ({existingBill.invoice_no || existingBill.invoiceNo}).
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
                      Overwrite INV ({existingBill.invoice_no || existingBill.invoiceNo})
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
              {/* Select Patient */}
              <div>
                <label className="block text-[11px] font-bold text-text-sub uppercase tracking-wider mb-1">
                  Billing Patient <span className="text-danger">*</span>
                </label>
                <select
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  disabled={loading}
                  className="w-full h-11 px-4 bg-white border border-slate-200 rounded-[12px] text-[12.5px] text-text-main focus:outline-none focus:border-primary/80 transition-all hover:border-slate-300"
                >
                  {patients.map((p) => (
                    <option key={p.patient_id || p.id} value={p.patient_id || p.id}>
                      {p.name} ({p.patient_id || p.id}) — {p.phone}
                    </option>
                  ))}
                </select>
              </div>

              {/* Consultation Presets Row */}
              <div>
                <label className="block text-[11px] font-bold text-text-sub uppercase tracking-wider mb-1">
                  Consultation Fee Presets
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => applyConsultPreset(300)}
                    className="flex-1 h-9 bg-primary/10 hover:bg-primary/20 text-primary text-[12px] font-extrabold rounded-[10px] transition-colors focus:outline-none"
                  >
                    General Consult (₹300)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyConsultPreset(500)}
                    className="flex-1 h-9 bg-secondary/10 hover:bg-secondary/20 text-secondary text-[12px] font-extrabold rounded-[10px] transition-colors focus:outline-none"
                  >
                    Specialist Consult (₹500)
                  </button>
                </div>
              </div>

              {/* Favorite Billing Items Shelf */}
              <div>
                <label className="block text-[11px] font-bold text-text-sub uppercase tracking-wider mb-1">
                  Favorite Procedures (One-Click Append)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableItems.slice(2).map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => handleAddItem(item.name)}
                      className="px-2.5 py-1 bg-slate-50 border border-slate-200 hover:border-primary/30 text-[10.5px] font-bold text-text-sub hover:text-primary rounded-lg transition-colors focus:outline-none"
                    >
                      + {item.name.replace(/\(.*\)/g, "").split(" ")[0]} (₹{item.price})
                    </button>
                  ))}
                </div>
              </div>

              {/* Line Items Selection */}
              <div className="flex gap-2">
                <select
                  value={selectedItemToAdd}
                  onChange={(e) => setSelectedItemToAdd(e.target.value)}
                  disabled={loading}
                  className="flex-1 h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-[12px] focus:outline-none"
                >
                  {availableItems.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name} (₹{item.price})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleAddItem()}
                  disabled={loading}
                  className="w-10 h-10 bg-primary hover:bg-primary/90 text-white rounded-[10px] flex items-center justify-center transition-colors focus:outline-none"
                >
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* Added Items List */}
              <div className="border border-slate-100 rounded-[14px] p-3 max-h-[120px] overflow-y-auto space-y-2 bg-slate-50/50">
                {invoiceItems.length === 0 ? (
                  <p className="text-center text-[11px] text-text-muted py-4 font-semibold">No billing items added.</p>
                ) : (
                  invoiceItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-[11.5px] font-bold bg-white p-2 border border-slate-150 rounded-[8px] shadow-sm">
                      <span className="text-text-main truncate max-w-[280px]">{item.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-text-sub">₹{item.price}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-danger hover:bg-red-50 p-1 rounded-md transition-colors focus:outline-none"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Pricing breakdown Summary */}
              <div className="bg-slate-50 border border-slate-100 rounded-[14px] p-3.5 text-[11.5px] font-bold text-text-sub space-y-2.5 shadow-inner">
                <div className="flex justify-between">
                  <span>Subtotal Amount:</span>
                  <span className="text-text-main">₹{subtotal}</span>
                </div>

                {/* Discount Input */}
                <div className="flex justify-between items-center text-[11px] font-bold text-text-sub">
                  <span>Discount (₹):</span>
                  <input
                    type="number"
                    min="0"
                    max={subtotal}
                    value={discountInput}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(subtotal, Number(e.target.value)));
                      setDiscountInput(val);
                    }}
                    className="w-20 h-7 border border-slate-200 rounded text-center text-[11px] font-bold focus:outline-none bg-white text-slate-800"
                  />
                </div>

                {/* GST Toggle and Rate Controls */}
                <div className="flex justify-between items-center text-[10.5px] text-text-muted flex-wrap gap-2 pt-1 border-t border-slate-100">
                  <div className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      id="gstToggle"
                      checked={gstEnabled}
                      onChange={(e) => setGstEnabled(e.target.checked)}
                      className="rounded text-primary border-slate-350 focus:ring-primary w-3.5 h-3.5"
                    />
                    <label htmlFor="gstToggle" className="cursor-pointer font-bold">Include Combined GST</label>
                  </div>
                  {gstEnabled && (
                    <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-[8px] px-2 py-0.5 shadow-sm">
                      <input
                        type="number"
                        min="0"
                        max="28"
                        value={gstRate}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(28, Number(e.target.value)));
                          setGstRate(val);
                        }}
                        className="w-9 h-5 border rounded text-center text-[10px] font-extrabold focus:outline-none text-slate-800"
                      />
                      <span className="text-[10px] text-text-sub font-bold">%</span>
                    </div>
                  )}
                </div>

                {gstEnabled && (
                  <div className="flex justify-between text-[10px] text-text-muted">
                    <span>GST Splitting (State/Central):</span>
                    <span>CGST: ₹{Math.round(cgst)} | SGST: ₹{Math.round(sgst)} ({gstRate}%)</span>
                  </div>
                )}

                <div className="flex justify-between text-text-main font-black text-[13px] border-t border-slate-200/65 pt-2.5 mt-1.5">
                  <span>Total Amount (INR):</span>
                  <span>₹{Math.round(grandTotal)}</span>
                </div>
              </div>

              {/* UPI QR & Dispatch mode settings */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-text-sub uppercase tracking-wider mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    disabled={loading}
                    className="w-full h-11 px-4 bg-white border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none cursor-pointer"
                  >
                    <option value="UPI">UPI (GPay / PhonePe)</option>
                    <option value="Cash">Cash payment</option>
                    <option value="Card">Credit/Debit Card</option>
                    <option value="Insurance">Insurance / TPA Claim</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-text-sub uppercase tracking-wider mb-1">
                    Payment Status
                  </label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value)}
                    disabled={loading}
                    className="w-full h-11 px-4 bg-white border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none cursor-pointer"
                  >
                    <option value="Paid">Paid / Cleared</option>
                    <option value="Pending">Unpaid / Pending</option>
                    <option value="Partial">Partial Payment</option>
                  </select>
                </div>
              </div>

              {/* simulated UPI QR code container */}
              {paymentMethod === "UPI" && paymentStatus === "Paid" && (
                <div className="border border-slate-200 rounded-[14px] p-2.5 flex items-center gap-3 bg-slate-50/50 shadow-sm animate-in fade-in duration-200">
                  <div className="w-12 h-12 bg-white border rounded flex items-center justify-center p-1">
                    <svg className="w-full h-full text-slate-800" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
                      <rect x="5" y="5" width="25" height="25" />
                      <rect x="10" y="10" width="15" height="15" fill="currentColor" />
                      <rect x="70" y="5" width="25" height="25" />
                      <rect x="75" y="10" width="15" height="15" fill="currentColor" />
                      <rect x="5" y="70" width="25" height="25" />
                      <rect x="10" y="75" width="15" height="15" fill="currentColor" />
                      <path d="M45,15 L55,15 L55,25 L45,25 Z M45,45 M75,45 M45,75 M75,75" />
                    </svg>
                  </div>
                  <div>
                    <span className="block text-[8px] text-text-muted font-bold uppercase leading-none">Instant QR Link</span>
                    <span className="block text-[11px] font-extrabold text-text-main mt-0.5">UPI Request generated (₹{Math.round(grandTotal)})</span>
                    <span className="block text-[8px] text-success font-semibold mt-0.5">✓ Ready to print / send WhatsApp link</span>
                  </div>
                </div>
              )}

              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 shrink-0">
                <div className="text-[10px] text-text-muted font-bold">
                  Autofills consult charge on entry
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={loading}
                    className="px-4.5 h-10 text-[12px] font-bold text-text-sub border border-slate-200 rounded-[12px] hover:bg-slate-50 transition-all focus:outline-none disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || invoiceItems.length === 0 || !patientId}
                    className="px-5.5 h-10 text-[12px] font-bold text-white bg-gradient-to-r from-success to-primary-emerald rounded-[12px] hover:shadow-md hover:shadow-success/15 transition-all duration-200 flex items-center justify-center gap-1.5 disabled:opacity-60 focus:outline-none animate-pulse"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Dispatching...</span>
                      </>
                    ) : (
                      <>
                        <MessageSquare className="w-4 h-4" />
                        <span>Save & WhatsApp</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
