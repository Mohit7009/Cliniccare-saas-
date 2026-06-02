"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Phone, Mail, Calendar, Clipboard, Loader2, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import { db } from "@/lib/db";
import { useAuth } from "@/context/AuthContext";

interface AddPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (patient: any) => void;
}

export default function AddPatientModal({ isOpen, onClose, onSuccess }: AddPatientModalProps) {
  const { user } = useAuth();
  const clinicId = user?.clinic_id || "";
  const [loading, setLoading] = useState(false);
  const [showOptional, setShowOptional] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "Male",
    phone: "",
    email: "",
    bloodGroup: "O+",
    allergies: "None",
    address: "",
    emergencyContact: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [existingPatients, setExistingPatients] = useState<any[]>([]);
  const [duplicateMatch, setDuplicateMatch] = useState<any | null>(null);

  const [showRecoveredBanner, setShowRecoveredBanner] = useState(false);

  // Auto-focus name field on open & load database patients & check draft
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        nameInputRef.current?.focus();
      }, 150);
      
      if (clinicId) {
        db.patients.list(clinicId).then((list) => {
          setExistingPatients(list);
        }).catch(err => console.error(err));
      }

      // Load draft
      const draft = localStorage.getItem("aegis_patient_modal_draft");
      if (draft) {
        try {
          const parsed = JSON.parse(draft);
          if (parsed.name || parsed.phone || parsed.age) {
            setFormData(parsed);
            setShowRecoveredBanner(true);
          }
        } catch {}
      }
    } else {
      setDuplicateMatch(null);
      setFormData({
        name: "",
        age: "",
        gender: "Male",
        phone: "",
        email: "",
        bloodGroup: "O+",
        allergies: "None",
        address: "",
        emergencyContact: "",
      });
      setErrors({});
      setShowRecoveredBanner(false);
    }
  }, [isOpen]);

  // Save draft whenever formData changes
  useEffect(() => {
    if (isOpen && (formData.name || formData.phone || formData.age)) {
      localStorage.setItem("aegis_patient_modal_draft", JSON.stringify(formData));
    }
  }, [formData, isOpen]);

  // Duplicate Phone Matcher
  useEffect(() => {
    const cleanPhone = formData.phone.trim().replace(/\s+/g, "");
    if (cleanPhone.length >= 10) {
      const match = existingPatients.find((p) => {
        const cleanPPhone = (p.phone || "").trim().replace(/\s+/g, "");
        return cleanPPhone.endsWith(cleanPhone) || cleanPhone.endsWith(cleanPPhone);
      });
      setDuplicateMatch(match || null);
    } else {
      setDuplicateMatch(null);
    }
  }, [formData.phone, existingPatients]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleDiscardDraft = () => {
    localStorage.removeItem("aegis_patient_modal_draft");
    setFormData({
      name: "",
      age: "",
      gender: "Male",
      phone: "",
      email: "",
      bloodGroup: "O+",
      allergies: "None",
      address: "",
      emergencyContact: "",
    });
    setShowRecoveredBanner(false);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.age.trim() || isNaN(Number(formData.age))) {
      newErrors.age = "Valid age is required";
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else {
      const cleanPhone = formData.phone.trim().replace(/\D/g, "");
      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        newErrors.phone = "Enter a valid 10-digit Indian phone (starts with 6-9)";
      }
    }
    if (formData.email.trim() && !/\S+@\S+\.\S+/.test(formData.email.trim())) {
      newErrors.email = "Invalid email format";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e?.preventDefault();
    if (submittingRef.current) return;
    
    submittingRef.current = true;
    setLoading(true);

    if (!validate()) {
      submittingRef.current = false;
      setLoading(false);
      return;
    }
    try {
      // Create patient in db
      const newPtId = `PT-${Math.floor(1000 + Math.random() * 9000)}`;
      
      const payload = {
        patient_id: newPtId,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        age: `${formData.age.trim()} Yrs`,
        gender: formData.gender,
        blood_group: formData.bloodGroup,
        allergies: formData.allergies.trim(),
        address: formData.address.trim(),
        referred_by: "Walk-in",
        emergency_contact: formData.emergencyContact.trim(),
        condition: "General Checkup",
        vitals: { bp: "120/80 mmHg", spo2: "98%", temp: "98.6 °F", pulse: "72 bpm" },
        history: "Registered as new walk-in patient."
      };

      const isOfflineSim = localStorage.getItem("aegis_offline") === "true" || !navigator.onLine;
      if (isOfflineSim) {
        const queueKey = clinicId ? `aegis_sync_queue_${clinicId}` : "aegis_sync_queue";
        const queue = JSON.parse(localStorage.getItem(queueKey) || "[]");
        queue.push({
          id: "sync-" + Date.now(),
          type: "add_patient",
          data: {
            id: newPtId,
            name: payload.name,
            age: payload.age,
            gender: payload.gender,
            phone: payload.phone,
            allergies: payload.allergies,
            time: "Just Now",
          },
          timestamp: Date.now()
        });
        localStorage.setItem(queueKey, JSON.stringify(queue));
        window.dispatchEvent(new Event("sync_queue_updated"));

        if (onSuccess) {
          onSuccess({
            id: newPtId,
            name: payload.name,
            age: payload.age,
            gender: payload.gender,
            phone: payload.phone,
            status: "Waiting",
            time: "Just Now",
          });
        }
        localStorage.removeItem("aegis_patient_modal_draft");
        onClose();
        return;
      }

      // 1. Persist patient to database with proper clinic isolation
      await db.patients.create(clinicId, payload);

      // 2. Generate OPD token and persist queue appointment entry to database
      const appts = await db.appointments.list(clinicId);
      const tokenNo = `#0${appts.length + 1}`;
      const apptPayload = {
        patient_id: newPtId,
        patient_name: payload.name,
        patient_phone: payload.phone,
        patient_code: newPtId,
        doctor_name: "Dr. Sarah Connor",
        appointment_date: new Date().toISOString().split("T")[0],
        time_slot: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        status: "Waiting",
        type: "Walk-in",
        token_no: tokenNo
      };
      await db.appointments.create(clinicId, apptPayload);

      // 3. Mark checklist onboarding task complete if first time
      const firstTimeKey = clinicId ? `aegis_first_time_${clinicId}` : "aegis_first_time";
      if (localStorage.getItem(firstTimeKey) === "true") {
        const taskKey = clinicId ? `aegis_task_add_patient_${clinicId}` : "aegis_task_add_patient";
        localStorage.setItem(taskKey, "true");
        window.dispatchEvent(new Event("checklist_update"));
      }

      // 4. Dispatch sync events to refresh all components (OPD queue, search, recent patients, stats)
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));

      if (onSuccess) {
        onSuccess({
          id: newPtId,
          name: payload.name,
          age: payload.age,
          gender: payload.gender,
          phone: payload.phone,
          status: "Waiting",
          time: "Just Now",
        });
      }
      localStorage.removeItem("aegis_patient_modal_draft");
      onClose();
    } catch (err) {
      console.error(err);
      alert("Failed to register patient: " + (err instanceof Error ? err.message : String(err)));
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
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-[17px] font-extrabold text-text-main">Quick Walk-in Registration</h3>
                <p className="text-[11.5px] text-text-muted mt-0.5">
                  Register a walk-in patient in under 5 seconds. Required fields are marked.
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
                  <Clipboard className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>Unsaved registration draft loaded.</span>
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

            {/* Duplicate Patient check banner */}
            {duplicateMatch && (
              <div className="mb-4 bg-warning/10 border border-warning/20 p-3 rounded-[14px] text-[11px] text-warning flex items-center justify-between gap-3 shadow-inner">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-warning flex-shrink-0" />
                  <span>
                    Existing patient found: <b>{duplicateMatch.name}</b> ({duplicateMatch.patient_id || duplicateMatch.id})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (onSuccess) {
                      onSuccess({
                        id: duplicateMatch.patient_id || duplicateMatch.id,
                        name: duplicateMatch.name,
                        age: duplicateMatch.age,
                        gender: duplicateMatch.gender,
                        phone: duplicateMatch.phone,
                        status: "Checked In",
                        time: "Just Now",
                        isDuplicateCheckin: true,
                      });
                    }
                    onClose();
                  }}
                  className="px-2.5 h-7 bg-warning hover:bg-warning/90 text-slate-900 text-[10px] font-black rounded-lg transition-all focus:outline-none flex items-center gap-1 shadow-sm"
                >
                  Check-in Existing
                </button>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 flex flex-col flex-1 overflow-hidden">
              <div className="overflow-y-auto pr-1.5 flex-1 space-y-4 max-h-[calc(90vh-160px)]">
              {/* Name field */}
              <div>
                <label className="block text-[11px] font-bold text-text-sub uppercase tracking-wider mb-1">
                  Patient Full Name <span className="text-danger">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input
                    ref={nameInputRef}
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g. Aarav Sharma"
                    disabled={loading}
                    className={`w-full h-11 pl-11 pr-4 bg-white border rounded-[12px] text-[12.5px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 transition-all ${
                      errors.name ? "border-danger" : "border-slate-200 hover:border-slate-350"
                    }`}
                  />
                </div>
                {errors.name && <span className="text-[10px] text-danger font-bold mt-0.5 block">{errors.name}</span>}
              </div>

              {/* Mobile Phone number */}
              <div>
                <label className="block text-[11px] font-bold text-text-sub uppercase tracking-wider mb-1">
                  Mobile Number <span className="text-danger">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. 9876543210"
                    disabled={loading}
                    className={`w-full h-11 pl-11 pr-4 bg-white border rounded-[12px] text-[12.5px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 transition-all ${
                      errors.phone ? "border-danger" : "border-slate-200 hover:border-slate-350"
                    }`}
                  />
                </div>
                {errors.phone && <span className="text-[10px] text-danger font-bold mt-0.5 block">{errors.phone}</span>}
              </div>

              {/* Age and Gender row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-text-sub uppercase tracking-wider mb-1">
                    Age (Years) <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    placeholder="e.g. 35"
                    disabled={loading}
                    className={`w-full h-11 px-4 bg-white border rounded-[12px] text-[12.5px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 transition-all ${
                      errors.age ? "border-danger" : "border-slate-200 hover:border-slate-350"
                    }`}
                  />
                  {errors.age && <span className="text-[10px] text-danger font-bold mt-0.5 block">{errors.age}</span>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-text-sub uppercase tracking-wider mb-1">
                    Gender <span className="text-danger">*</span>
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    disabled={loading}
                    className="w-full h-11 px-4 bg-white border border-slate-200 rounded-[12px] text-[12.5px] text-text-main focus:outline-none focus:border-primary/80 transition-all"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Collapsible Optional Section */}
              <div className="border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowOptional(!showOptional)}
                  className="flex items-center gap-1 text-[11px] font-bold text-primary hover:text-primary-emerald focus:outline-none transition-colors"
                >
                  {showOptional ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  <span>{showOptional ? "Hide Optional Fields" : "Add Address, Blood Group, Allergies"}</span>
                </button>

                {showOptional && (
                  <div className="space-y-3.5 mt-3 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10.5px] font-semibold text-text-sub mb-1">Blood Group</label>
                        <select
                          name="bloodGroup"
                          value={formData.bloodGroup}
                          onChange={handleInputChange}
                          className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-[12px] text-text-main focus:outline-none"
                        >
                          {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map(bg => (
                            <option key={bg} value={bg}>{bg}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10.5px] font-semibold text-text-sub mb-1">Email Address</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="name@example.com"
                          className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-[12px] text-text-main focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10.5px] font-semibold text-text-sub mb-1">Allergies</label>
                      <input
                        type="text"
                        name="allergies"
                        value={formData.allergies}
                        onChange={handleInputChange}
                        placeholder="e.g. Sulfonamides, Penicillin (leave 'None' if none)"
                        className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-[12px] text-text-main focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10.5px] font-semibold text-text-sub mb-1">Address Details</label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="Flat, Street, Area name"
                        className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-[12px] text-text-main focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10.5px] font-semibold text-text-sub mb-1">Emergency Contact</label>
                      <input
                        type="text"
                        name="emergencyContact"
                        value={formData.emergencyContact}
                        onChange={handleInputChange}
                        placeholder="e.g. Amit Sharma (+91 98765 43211)"
                        className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-[12px] text-text-main focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="px-4.5 h-10.5 text-[12px] font-bold text-text-sub border border-slate-200 rounded-[12px] hover:bg-slate-50 transition-all focus:outline-none disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5.5 h-10.5 text-[12px] font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-[12px] hover:shadow-md hover:shadow-primary/15 transition-all duration-200 flex items-center justify-center gap-1.5 disabled:opacity-60 focus:outline-none"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <span>Register Patient</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
