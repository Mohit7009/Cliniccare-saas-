"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Activity, Thermometer, Heart, Eye, ArrowRight, Loader2 } from "lucide-react";

interface StartConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (consultation: any) => void;
  activeQueue?: any[];
}

const mockQueue = [
  { id: "PT-4829", name: "David Miller", age: "45 Yrs", gender: "Male", time: "10 min ago" },
  { name: "Emily Watson", id: "PT-9021", age: "28 Yrs", gender: "Female", time: "22 min ago" },
  { name: "Robert Chen", id: "PT-7718", age: "61 Yrs", gender: "Male", time: "45 min ago" },
];

export default function StartConsultationModal({ isOpen, onClose, onSuccess, activeQueue = mockQueue }: StartConsultationModalProps) {
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);
  const [formData, setFormData] = useState({
    patientId: activeQueue[0]?.id || "",
    bp: "",
    hr: "",
    spo2: "",
    temp: "",
    symptoms: "",
    diagnosis: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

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

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.patientId) newErrors.patientId = "Please select a patient from the queue";
    if (!formData.symptoms.trim()) newErrors.symptoms = "Symptoms/Chief complaints are required";
    if (formData.bp && !/^\d{2,3}\/\d{2,3}$/.test(formData.bp)) {
      newErrors.bp = "Use format SYS/DIA (e.g. 120/80)";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    if (submittingRef.current) return;
    if (!validate()) return;

    submittingRef.current = true;
    setLoading(true);
    setTimeout(() => {
      submittingRef.current = false;
      setLoading(false);
      const selectedPatient = activeQueue.find((p) => p.id === formData.patientId);
      if (onSuccess) {
        onSuccess({
          patientId: formData.patientId,
          patientName: selectedPatient?.name || "Patient",
          vitals: {
            bp: formData.bp || "N/A",
            hr: formData.hr || "N/A",
            spo2: formData.spo2 || "N/A",
            temp: formData.temp || "N/A",
          },
          symptoms: formData.symptoms,
          diagnosis: formData.diagnosis || "Under Observation",
        });
      }
      onClose();
      // Reset form
      setFormData({
        patientId: activeQueue[0]?.id || "",
        bp: "",
        hr: "",
        spo2: "",
        temp: "",
        symptoms: "",
        diagnosis: "",
      });
    }, 1500);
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
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative w-full max-w-xl bg-white rounded-[24px] shadow-modal border border-slate-100 p-6 md:p-8 z-10 max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-[18px] font-bold text-text-main">Start Consultation</h3>
                <p className="text-[12px] text-text-muted mt-1">
                  Select a queue patient, record vitals, and log clinical diagnosis.
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-[10px] hover:bg-slate-100 text-text-muted hover:text-text-main transition-colors focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 flex flex-col flex-1 overflow-hidden">
              <div className="overflow-y-auto pr-1.5 flex-1 space-y-4 max-h-[calc(90vh-160px)]">
              {/* Select Queue Patient */}
              <div>
                <label className="block text-[13px] font-semibold text-text-sub mb-1.5">
                  Select Patient from Today's Queue <span className="text-danger">*</span>
                </label>
                <select
                  name="patientId"
                  value={formData.patientId}
                  onChange={handleInputChange}
                  disabled={loading}
                  className="w-full h-12 px-4 bg-white border border-slate-200 rounded-[14px] text-[13px] text-text-main focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all hover:border-slate-300"
                >
                  {activeQueue.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.age}, {p.gender}) — Waiting {p.time}
                    </option>
                  ))}
                </select>
                {errors.patientId && <span className="text-[11px] text-danger font-medium mt-1 block">{errors.patientId}</span>}
              </div>

              {/* Patient Vitals Grid */}
              <div>
                <label className="block text-[13px] font-semibold text-text-sub mb-2">
                  Patient Vitals (Pre-check)
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {/* Blood Pressure */}
                  <div>
                    <div className="relative">
                      <input
                        type="text"
                        name="bp"
                        value={formData.bp}
                        onChange={handleInputChange}
                        placeholder="120/80"
                        disabled={loading}
                        className={`w-full h-11 px-3 bg-white border rounded-[12px] text-[12px] text-center text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all ${
                          errors.bp ? "border-danger" : "border-slate-200"
                        }`}
                      />
                    </div>
                    <span className="block text-center text-[10px] text-text-muted mt-1 font-medium">BP (mmHg)</span>
                    {errors.bp && <span className="text-[9px] text-danger text-center font-medium mt-0.5 block">{errors.bp}</span>}
                  </div>

                  {/* Heart Rate */}
                  <div>
                    <input
                      type="number"
                      name="hr"
                      value={formData.hr}
                      onChange={handleInputChange}
                      placeholder="72"
                      disabled={loading}
                      className="w-full h-11 px-3 bg-white border border-slate-200 rounded-[12px] text-[12px] text-center text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all"
                    />
                    <span className="block text-center text-[10px] text-text-muted mt-1 font-medium">Pulse (bpm)</span>
                  </div>

                  {/* SpO2 */}
                  <div>
                    <input
                      type="number"
                      name="spo2"
                      value={formData.spo2}
                      onChange={handleInputChange}
                      placeholder="98"
                      disabled={loading}
                      className="w-full h-11 px-3 bg-white border border-slate-200 rounded-[12px] text-[12px] text-center text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all"
                    />
                    <span className="block text-center text-[10px] text-text-muted mt-1 font-medium">SpO₂ (%)</span>
                  </div>

                  {/* Temperature */}
                  <div>
                    <input
                      type="text"
                      name="temp"
                      value={formData.temp}
                      onChange={handleInputChange}
                      placeholder="98.6"
                      disabled={loading}
                      className="w-full h-11 px-3 bg-white border border-slate-200 rounded-[12px] text-[12px] text-center text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all"
                    />
                    <span className="block text-center text-[10px] text-text-muted mt-1 font-medium">Temp (°F)</span>
                  </div>
                </div>
              </div>

              {/* Symptoms & Concerns */}
              <div>
                <label className="block text-[13px] font-semibold text-text-sub mb-1.5">
                  Symptoms & Chief Complaints <span className="text-danger">*</span>
                </label>
                <textarea
                  name="symptoms"
                  value={formData.symptoms}
                  onChange={handleInputChange}
                  placeholder="e.g. Chest pain radiating to left arm, shortness of breath, mild fatigue..."
                  rows={2}
                  disabled={loading}
                  className={`w-full px-4 py-3 bg-white border rounded-[14px] text-[13px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all resize-none ${
                    errors.symptoms ? "border-danger" : "border-slate-200 hover:border-slate-300"
                  }`}
                />
                {errors.symptoms && <span className="text-[11px] text-danger font-medium mt-1 block">{errors.symptoms}</span>}
              </div>

              {/* Primary Diagnosis */}
              <div>
                <label className="block text-[13px] font-semibold text-text-sub mb-1.5">
                  Provisional / Primary Diagnosis (Optional)
                </label>
                <input
                  type="text"
                  name="diagnosis"
                  value={formData.diagnosis}
                  onChange={handleInputChange}
                  placeholder="e.g. Suspected Angina Pectoris / Hypertension Risk"
                  disabled={loading}
                  className="w-full h-12 px-4 bg-white border border-slate-200 rounded-[14px] text-[13px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all hover:border-slate-300"
                />
              </div>

              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="px-5 h-11 text-[13px] font-bold text-text-sub border border-slate-200 rounded-[14px] hover:bg-slate-50 transition-all focus:outline-none disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 h-11 text-[13px] font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-[14px] hover:shadow-md hover:shadow-primary/15 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Initiating Room...
                    </>
                  ) : (
                    <>
                      Start Session
                      <ArrowRight className="w-4 h-4" />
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
