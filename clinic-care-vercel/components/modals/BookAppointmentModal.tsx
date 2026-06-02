"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, User, UserPlus, Clock, CheckSquare, Loader2 } from "lucide-react";
import { db } from "@/lib/db";
import { useAuth } from "@/context/AuthContext";

interface BookAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (appointment: any) => void;
}

const doctorsList = [
  { name: "Dr. Sarah Connor", specialty: "Cardiology" },
  { name: "Dr. Gregory House", specialty: "Diagnostics" },
  { name: "Dr. Meredith Grey", specialty: "General Surgery" },
  { name: "Dr. Shaun Murphy", specialty: "Pediatrics" },
];

const timeSlots = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "02:00 PM", "02:30 PM",
  "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"
];

export default function BookAppointmentModal({ isOpen, onClose, onSuccess }: BookAppointmentModalProps) {
  const { user } = useAuth();
  const clinicId = user?.clinic_id || "";

  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);
  const submittingRef = useRef(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);

  const [formData, setFormData] = useState({
    patientName: "",
    doctor: doctorsList[0].name,
    date: "",
    timeSlot: "",
    type: "Consultation",
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredPatients = formData.patientName.trim()
    ? patients.filter(p => p.name.toLowerCase().includes(formData.patientName.toLowerCase()))
    : [];

  useEffect(() => {
    if (isOpen) {
      if (clinicId) {
        db.patients.list(clinicId)
          .then(setPatients)
          .catch(err => console.error("Error fetching patients list:", err));
      }
    } else {
      setSelectedPatient(null);
      setShowSuggestions(false);
      setFormData({
        patientName: "",
        doctor: doctorsList[0].name,
        date: "",
        timeSlot: "",
        type: "Consultation",
        notes: "",
      });
      setErrors({});
    }
  }, [isOpen, clinicId]);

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

  const handleSlotSelect = (slot: string) => {
    setFormData((prev) => ({ ...prev, timeSlot: slot }));
    if (errors.timeSlot) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.timeSlot;
        return copy;
      });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.patientName.trim()) newErrors.patientName = "Patient name is required";
    if (!formData.date) newErrors.date = "Date is required";
    if (!formData.timeSlot) newErrors.timeSlot = "Please select a time slot";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    if (submittingRef.current) return;
    if (!validate()) return;

    submittingRef.current = true;
    setLoading(true);
    try {
      let finalPatient = selectedPatient;
      if (!finalPatient) {
        const match = patients.find(p => p.name.toLowerCase() === formData.patientName.trim().toLowerCase());
        if (match) {
          finalPatient = match;
        } else {
          // Register a placeholder patient record first
          const newPtId = `PT-${Math.floor(1000 + Math.random() * 9000)}`;
          const payload = {
            patient_id: newPtId,
            name: formData.patientName.trim(),
            phone: "",
            age: "30 Yrs",
            gender: "Male",
            referred_by: "Appt Booking",
            condition: formData.notes.trim() || "Consultation",
            vitals: { bp: "--/--", spo2: "--%", temp: "--.- °F", pulse: "-- bpm" },
            history: `Registered automatically via appointment booking.`
          };
          finalPatient = await db.patients.create(clinicId, payload);
        }
      }

      // Fetch current appointments to calculate token number
      const appts = await db.appointments.list(clinicId);
      const tokenNo = `#0${appts.length + 1}`;

      const apptPayload = {
        patient_id: finalPatient.patient_id || finalPatient.id,
        patient_name: finalPatient.name,
        patient_phone: finalPatient.phone || "",
        patient_code: finalPatient.patient_id || finalPatient.id,
        doctor_name: formData.doctor,
        appointment_date: formData.date,
        time_slot: formData.timeSlot,
        status: "Scheduled",
        type: formData.type,
        token_no: tokenNo
      };

      const newAppt = await db.appointments.create(clinicId, apptPayload);

      // Dispatch sync events to refresh receptionist & doctor UI
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));

      if (onSuccess) {
        onSuccess({
          id: newAppt.id,
          patientName: newAppt.patient_name,
          doctor: newAppt.doctor_name,
          date: newAppt.appointment_date,
          time: newAppt.time_slot,
          type: newAppt.type,
          status: newAppt.status,
        });
      }
      onClose();
    } catch (err) {
      console.error(err);
      alert("Failed to schedule appointment: " + (err instanceof Error ? err.message : String(err)));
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

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative w-full max-w-xl bg-white rounded-[24px] shadow-modal border border-slate-100 p-6 md:p-8 z-10 max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-[18px] font-bold text-text-main">Book Appointment</h3>
                <p className="text-[12px] text-text-muted mt-1">
                  Schedule a clinical visit slot for an existing or new patient.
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
              {/* Patient Name */}
              <div>
                <label className="block text-[13px] font-semibold text-text-sub mb-1.5">
                  Patient Name <span className="text-danger">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input
                    type="text"
                    name="patientName"
                    value={formData.patientName}
                    onChange={(e) => {
                      handleInputChange(e);
                      setShowSuggestions(true);
                      setSelectedPatient(null);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => {
                      setTimeout(() => setShowSuggestions(false), 200);
                    }}
                    placeholder="Search or enter patient's name"
                    disabled={loading}
                    className={`w-full h-12 pl-11 pr-4 bg-white border rounded-[14px] text-[13px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all ${
                      errors.patientName ? "border-danger" : "border-slate-200 hover:border-slate-300"
                    }`}
                  />
                  {showSuggestions && filteredPatients.length > 0 && (
                    <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-100 rounded-[14px] shadow-lg max-h-[180px] overflow-y-auto z-20">
                      {filteredPatients.map((p) => (
                        <button
                          key={p.patient_id || p.id}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({ ...prev, patientName: p.name }));
                            setSelectedPatient(p);
                            setShowSuggestions(false);
                            if (errors.patientName) {
                              setErrors((prev) => {
                                const copy = { ...prev };
                                delete copy.patientName;
                                return copy;
                              });
                            }
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-slate-50 text-[12.5px] text-text-main flex flex-col transition-colors border-b border-slate-50 last:border-b-0"
                        >
                          <span className="font-bold">{p.name}</span>
                          <span className="text-[10px] text-text-muted mt-0.5">
                            ID: {p.patient_id} • Age: {p.age} • Phone: {p.phone}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {errors.patientName && <span className="text-[11px] text-danger font-medium mt-1 block">{errors.patientName}</span>}
              </div>

              {/* Assign Doctor & Appointment Type */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-text-sub mb-1.5">
                    Assign Doctor <span className="text-danger">*</span>
                  </label>
                  <select
                    name="doctor"
                    value={formData.doctor}
                    onChange={handleInputChange}
                    disabled={loading}
                    className="w-full h-12 px-4 bg-white border border-slate-200 rounded-[14px] text-[13px] text-text-main focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all hover:border-slate-300"
                  >
                    {doctorsList.map((doc) => (
                      <option key={doc.name} value={doc.name}>
                        {doc.name} ({doc.specialty})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-text-sub mb-1.5">
                    Visit Type <span className="text-danger">*</span>
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    disabled={loading}
                    className="w-full h-12 px-4 bg-white border border-slate-200 rounded-[14px] text-[13px] text-text-main focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all hover:border-slate-300"
                  >
                    <option value="Consultation">Consultation</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Routine Checkup">Routine Checkup</option>
                    <option value="Emergency">Emergency</option>
                  </select>
                </div>
              </div>

              {/* Date Selection */}
              <div>
                <label className="block text-[13px] font-semibold text-text-sub mb-1.5">
                  Select Date <span className="text-danger">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    disabled={loading}
                    className={`w-full h-12 pl-11 pr-4 bg-white border rounded-[14px] text-[13px] text-text-main focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all ${
                      errors.date ? "border-danger" : "border-slate-200 hover:border-slate-300"
                    }`}
                  />
                </div>
                {errors.date && <span className="text-[11px] text-danger font-medium mt-1 block">{errors.date}</span>}
              </div>

              {/* Time Slots Selector */}
              <div>
                <label className="block text-[13px] font-semibold text-text-sub mb-1.5">
                  Available Time Slots <span className="text-danger">*</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => handleSlotSelect(slot)}
                      disabled={loading}
                      className={`h-9 text-[11px] font-bold rounded-[10px] border transition-all ${
                        formData.timeSlot === slot
                          ? "bg-primary border-primary text-white shadow-sm shadow-primary/10"
                          : "bg-white border-slate-200 text-text-sub hover:border-primary/50 hover:bg-primary/5"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                {errors.timeSlot && <span className="text-[11px] text-danger font-medium mt-1 block">{errors.timeSlot}</span>}
              </div>

              {/* Chief Complaint / Notes */}
              <div>
                <label className="block text-[13px] font-semibold text-text-sub mb-1.5">
                  Chief Complaint / Notes (Optional)
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Describe patient concerns, symptoms, or referral requests..."
                  rows={2}
                  disabled={loading}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-[14px] text-[13px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 focus:ring-2 focus:ring-primary/10 transition-all hover:border-slate-300 resize-none"
                />
              </div>

              </div>

              {/* Footer Buttons */}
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
                      Booking Appointment...
                    </>
                  ) : (
                    "Schedule Visit"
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
