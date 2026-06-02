import { supabase, isConfigured } from "./supabase";

// Interfaces mirroring the database and local structures
export interface DBPatient {
  id?: string;
  clinic_id?: string;
  patient_id: string;
  name: string;
  phone: string;
  age: string;
  gender: string;
  blood_group?: string;
  allergies?: string;
  referred_by?: string;
  address?: string;
  emergency_contact?: string;
  condition?: string;
  vitals?: { bp: string; spo2: string; temp: string; pulse: string };
  history?: string;
  created_at?: string;
}

export interface DBBill {
  id?: string;
  clinic_id?: string;
  invoice_no: string;
  patient_id: string;
  patient_name?: string;
  consultation_fee: number;
  medicine_charge: number;
  lab_charge: number;
  procedure_charge: number;
  discount: number;
  gst_enabled: boolean;
  subtotal?: number;
  cgst?: number;
  sgst?: number;
  grand_total: number;
  paid_amount: number;
  balance_due: number;
  status: string; // Paid, Partial, Overdue, Refunded
  payment_mode: string;
  notes?: string;
  whatsapp_status?: string;
  date?: string;
  created_at?: string;
}

export interface DBPrescription {
  id?: string;
  clinic_id?: string;
  patient_id: string;
  patient_name?: string;
  doctor_id?: string;
  doctor_name?: string;
  symptoms: string[];
  diagnoses: string[];
  advice?: string;
  medicines: any[];
  follow_up_days?: number;
  follow_up_date?: string;
  follow_up_type?: string;
  created_at?: string;
}

export interface DBAppointment {
  id?: string;
  clinic_id?: string;
  patient_id: string; // Patient UUID (or code)
  patient_name?: string;
  patient_phone?: string;
  patient_code?: string;
  doctor_id?: string;
  doctor_name?: string;
  appointment_date: string;
  time_slot: string;
  status: string; // Scheduled, Completed, Absent, Skipped, In Consultation
  type: string; // OPD Visit, Follow-up, Walk-in, Emergency
  token_no: string;
  created_at?: string;
}

export interface DBFollowup {
  id?: string;
  clinic_id?: string;
  patient_id: string;
  patient_name?: string;
  patient_phone?: string;
  patient_code?: string;
  patient_condition?: string;
  date: string;
  status: string; // Scheduled, Completed, Cancelled
  notes?: string;
  created_at?: string;
}

export interface DBWhatsAppLog {
  id?: string;
  clinic_id?: string;
  recipient_phone: string;
  message_type: string; // Welcome, Rx, Bill, Follow-up, Missed, Token
  status: string; // pending, sent, delivered, read
  sent_by?: string; // Track which staff sent it
  payload?: any;
  created_at?: string;
}

// Initial mock datasets for LocalStorage fallback
const todayDateStr = typeof window !== "undefined" ? new Date().toISOString().split("T")[0] : "2026-05-30";

const INITIAL_APPOINTMENTS: DBAppointment[] = [
  {
    id: "local-appt-1",
    patient_id: "PT-4829",
    patient_name: "Aarav Sharma",
    patient_phone: "+91 98765 43210",
    patient_code: "PT-4829",
    doctor_name: "Dr. Sarah Connor",
    appointment_date: todayDateStr,
    time_slot: "10:30 AM",
    status: "In Consultation",
    type: "Emergency",
    token_no: "#01"
  },
  {
    id: "local-appt-2",
    patient_id: "PT-9021",
    patient_name: "Priyanshi Sen",
    patient_phone: "+91 99123 45678",
    patient_code: "PT-9021",
    doctor_name: "Dr. Shaun Murphy",
    appointment_date: todayDateStr,
    time_slot: "11:00 AM",
    status: "Waiting",
    type: "Follow-up",
    token_no: "#02"
  },
  {
    id: "local-appt-3",
    patient_id: "PT-7718",
    patient_name: "Rajesh Patel",
    patient_phone: "+91 97890 12345",
    patient_code: "PT-7718",
    doctor_name: "Dr. Gregory House",
    appointment_date: todayDateStr,
    time_slot: "11:30 AM",
    status: "Waiting",
    type: "OPD Visit",
    token_no: "#03"
  }
];

const INITIAL_FOLLOWUPS: DBFollowup[] = [
  {
    id: "local-follow-1",
    patient_id: "PT-9021",
    patient_name: "Priyanshi Sen",
    patient_phone: "+91 99123 45678",
    patient_code: "PT-9021",
    patient_condition: "Chronic Asthma",
    date: "2026-06-04",
    status: "Scheduled",
    notes: "Review inhaler usage and spirometry logs."
  },
  {
    id: "local-follow-2",
    patient_id: "PT-7718",
    patient_name: "Rajesh Patel",
    patient_phone: "+91 97890 12345",
    patient_code: "PT-7718",
    patient_condition: "Hypertension",
    date: "2026-06-11",
    status: "Scheduled",
    notes: "Follow-up BP readings check."
  }
];

const INITIAL_WHATSAPP_LOGS: DBWhatsAppLog[] = [
  {
    id: "local-wlog-1",
    recipient_phone: "+91 98765 43210",
    message_type: "Token",
    status: "delivered",
    sent_by: "Receptionist Anjali",
    payload: { name: "Aarav Sharma", token: "#01" },
    created_at: new Date().toISOString()
  }
];

const INITIAL_AVAILABILITY = [
  {
    doctorId: "Sarah Connor",
    doctorName: "Dr. Sarah Connor",
    opdTimings: "10:00 AM - 01:00 PM, 04:00 PM - 08:00 PM",
    lunchBreak: "01:00 PM - 02:00 PM",
    vacationMode: false,
    emergencyBlock: false,
    blockedSlots: ["12:00 PM"]
  },
  {
    doctorId: "Shaun Murphy",
    doctorName: "Dr. Shaun Murphy",
    opdTimings: "09:00 AM - 12:30 PM, 03:00 PM - 06:00 PM",
    lunchBreak: "12:30 PM - 01:30 PM",
    vacationMode: false,
    emergencyBlock: false,
    blockedSlots: []
  },
  {
    doctorId: "Gregory House",
    doctorName: "Dr. Gregory House",
    opdTimings: "10:00 AM - 01:00 PM, 04:00 PM - 08:00 PM",
    lunchBreak: "01:00 PM - 02:00 PM",
    vacationMode: false,
    emergencyBlock: false,
    blockedSlots: []
  },
  {
    doctorId: "Meredith Grey",
    doctorName: "Dr. Meredith Grey",
    opdTimings: "09:00 AM - 01:00 PM, 03:00 PM - 06:00 PM",
    lunchBreak: "01:00 PM - 02:00 PM",
    vacationMode: false,
    emergencyBlock: false,
    blockedSlots: []
  }
];

const INITIAL_PATIENTS = [
  {
    patient_id: "PT-4829",
    name: "Aarav Sharma",
    age: "42 Yrs",
    gender: "Male",
    phone: "+91 98765 43210",
    blood_group: "O+",
    allergies: "Penicillin",
    condition: "Type-2 Diabetes",
    vitals: { bp: "120/80 mmHg", spo2: "98%", temp: "98.6 °F", pulse: "76 bpm" },
    history: "Patient presents with mild fatigue. Blood sugar logs check stable. Advised diet checks.",
    referred_by: "Dr. Alok Sen",
    address: "Koramangala 4th Block, Bengaluru",
    emergency_contact: "Amit Sharma (+91 98765 43211)"
  },
  {
    patient_id: "PT-9021",
    name: "Priyanshi Sen",
    age: "29 Yrs",
    gender: "Female",
    phone: "+91 99123 45678",
    blood_group: "B-",
    allergies: "Sulfa Drugs",
    condition: "Chronic Asthma",
    vitals: { bp: "115/75 mmHg", spo2: "95%", temp: "99.1 °F", pulse: "84 bpm" },
    history: "Previous asthma bronchospasm. Advised inhaler twice daily. Reports spirometry values.",
    referred_by: "Walk-in",
    address: "Indiranagar, Bengaluru",
    emergency_contact: "Rohan Sen (+91 99123 45670)"
  }
];

const INITIAL_BILLS = [
  {
    invoice_no: "INV-2026-902",
    patient_id: "PT-4829",
    patient_name: "Aarav Sharma",
    date: "May 27, 2026 • 10:30 AM",
    consultation_fee: 300,
    medicine_charge: 150,
    lab_charge: 0,
    procedure_charge: 0,
    discount: 0,
    gst_enabled: true,
    subtotal: 450,
    cgst: 40.5,
    sgst: 40.5,
    grand_total: 531,
    paid_amount: 531,
    balance_due: 0,
    status: "Paid",
    payment_mode: "UPI",
    whatsapp_status: "delivered",
    notes: "Standard consultation fee and pharmacy charges."
  },
  {
    invoice_no: "INV-2026-891",
    patient_id: "PT-9021",
    patient_name: "Priyanshi Sen",
    date: "May 25, 2026 • 11:00 AM",
    consultation_fee: 300,
    medicine_charge: 50,
    lab_charge: 200,
    procedure_charge: 0,
    discount: 50,
    gst_enabled: true,
    subtotal: 500,
    cgst: 45,
    sgst: 45,
    grand_total: 590,
    paid_amount: 200,
    balance_due: 390,
    status: "Partial",
    payment_mode: "Mixed",
    whatsapp_status: "sent",
    notes: "Partial payment via UPI, balance pending next consult."
  }
];

const INITIAL_PRESCRIPTIONS = [
  {
    patient_id: "PT-4829",
    patient_name: "Aarav Sharma",
    symptoms: [],
    diagnoses: ["Type-2 Diabetes"],
    advice: "Drink plenty of warm fluids. Check blood sugar level weekly.",
    medicines: [
      { name: "Tab. Glycomet GP 1mg", dose: "1-0-1", timing: "After Meal", duration: "30 Days", qty: 60 },
      { name: "Tab. Telma 40mg", dose: "1-0-0", timing: "Before Meal", duration: "30 Days", qty: 30 }
    ],
    follow_up_days: 7,
    follow_up_date: "Jun 02, 2026",
    follow_up_type: "OPD Visit",
  },
  {
    patient_id: "PT-9021",
    patient_name: "Priyanshi Sen",
    symptoms: [],
    diagnoses: ["Chronic Asthma"],
    advice: "Calibrate inhaler doses. Complete spirometry lung review next week.",
    medicines: [
      { name: "Syr. Ascoril LS (10ml)", dose: "1-1-1", timing: "After Meal", duration: "5 Days", qty: 15 },
      { name: "Budecort Inhaler 200mcg", dose: "1-0-1", timing: "Before Meal", duration: "15 Days", qty: 30 }
    ],
    follow_up_days: 7,
    follow_up_date: "Jun 02, 2026",
    follow_up_type: "OPD Visit",
  }
];

const INITIAL_REPORTS = [
  {
    docId: "DOC-9081",
    patientId: "PT-4829",
    patientName: "Aarav Sharma",
    date: "May 27, 2026 • 10:30 AM",
    category: "Lab Report",
    name: "HbA1c Blood Glucose Report.pdf",
    tag: "Critical",
    size: "1.2 MB",
    uploadedBy: "Nurse Priya",
    reviewStatus: "Pending",
    shareStatus: "Delivered",
    whatsappStatus: "delivered",
    details: {
      parameter: "HbA1c Glycated Hemoglobin",
      value: "7.2 %",
      reference: "4.0 - 5.6 %",
      interpretation: "High (Diabetic Zone)"
    }
  },
  {
    docId: "DOC-7721",
    patientId: "PT-9021",
    patientName: "Priyanshi Sen",
    date: "May 25, 2026 • 11:00 AM",
    category: "Blood Test",
    name: "Complete Blood Count CBC.pdf",
    tag: "Routine",
    size: "2.4 MB",
    uploadedBy: "Lab Assistant Sunil",
    reviewStatus: "Reviewed",
    shareStatus: "Delivered",
    whatsappStatus: "delivered",
    details: {
      parameter: "Haemoglobin Hb count",
      value: "12.8 g/dL",
      reference: "12.0 - 15.0 g/dL",
      interpretation: "Normal Range"
    }
  },
  {
    docId: "DOC-6604",
    patientId: "PT-7718",
    patientName: "Rajesh Patel",
    date: "May 20, 2026 • 02:30 PM",
    category: "X-Ray",
    name: "Chest X-Ray Posteroanterior.jpg",
    tag: "Routine",
    size: "4.8 MB",
    uploadedBy: "Radiologist Ravi",
    reviewStatus: "Pending",
    shareStatus: "Pending",
    whatsappStatus: "pending",
    details: {
      parameter: "Chest PA View Lung fields",
      value: "Infiltration negative",
      reference: "Clear fields",
      interpretation: "No active chest lesions detected"
    }
  },
  {
    docId: "DOC-5188",
    patientId: "PT-1038",
    patientName: "Anjali Gupta",
    date: "May 15, 2026 • 09:00 AM",
    category: "Prescription",
    name: "Digital Rx Prescription Folic Acid.pdf",
    tag: "Routine",
    size: "0.8 MB",
    uploadedBy: "Dr. Grey Desk",
    reviewStatus: "Reviewed",
    shareStatus: "Delivered",
    whatsappStatus: "delivered",
    details: {
      parameter: "Prescription Check List",
      value: "Folvite 5mg OD",
      reference: "Prenatal daily",
      interpretation: "Dosing ongoing"
    }
  }
];

const INITIAL_ACTIVITIES = [
  { id: "act-1", staff_name: "Dr. Sarah Connor", action_type: "Prescription Created", detail: "Rx generated for Aarav Sharma", timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString() },
  { id: "act-2", staff_name: "Receptionist Anjali", action_type: "Patient Added", detail: "Priyanshi Sen checked-in", timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString() },
  { id: "act-3", staff_name: "Receptionist Anjali", action_type: "Bill Generated", detail: "Invoice INV-2026-902 generated", timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString() },
  { id: "act-4", staff_name: "Dr. Shaun Murphy", action_type: "Appointment Updated", detail: "Token #02 served", timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString() }
];

export const getIsolatedKey = (baseKey: string, clinicId?: string): string => {
  return clinicId ? `${baseKey}_${clinicId}` : baseKey;
};

export const isDemoEnabled = (clinicId?: string): boolean => {
  if (typeof window === "undefined") return false;
  const isolatedDemoKey = clinicId ? `aegis_demo_mode_${clinicId}` : "aegis_demo_mode";
  return localStorage.getItem(isolatedDemoKey) === "true" || localStorage.getItem("aegis_demo_mode") === "true";
};

// Helper: safe LocalStorage initializer
const getLocalData = (key: string, initial: any) => {
  if (typeof window === "undefined") return initial;
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(data);
  } catch {
    return initial;
  }
};

const saveLocalData = (key: string, data: any) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(data));
};

export const db = {
  patients: {
    list: async (clinicId: string): Promise<DBPatient[]> => {
      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from("patients")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) {
          console.error("Supabase Patient list error, falling back:", error);
        } else {
          return data || [];
        }
      }
      const key = getIsolatedKey("aegis_patients", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      return getLocalData(key, isDemo ? INITIAL_PATIENTS : []);
    },

    create: async (clinicId: string, patient: DBPatient): Promise<DBPatient> => {
      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from("patients")
          .insert({ ...patient, clinic_id: clinicId })
          .select()
          .single();
        if (!error && data) return data;
        console.error("Supabase Patient create error, falling back:", error);
      }
      const key = getIsolatedKey("aegis_patients", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(key, isDemo ? INITIAL_PATIENTS : []);
      const newPatient = { ...patient, id: "local-" + Date.now(), clinic_id: clinicId, created_at: new Date().toISOString() };
      local.unshift(newPatient);
      saveLocalData(key, local);
      return newPatient;
    },

    update: async (clinicId: string, idOrPatientId: string, patient: Partial<DBPatient>): Promise<boolean> => {
      if (isConfigured && supabase) {
        const field = idOrPatientId.startsWith("PT-") ? "patient_id" : "id";
        const { error } = await supabase
          .from("patients")
          .update(patient)
          .eq(field, idOrPatientId);
        if (!error) return true;
        console.error("Supabase Patient update error, falling back:", error);
      }
      const key = getIsolatedKey("aegis_patients", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(key, isDemo ? INITIAL_PATIENTS : []);
      let updated = false;
      const index = local.findIndex((p: any) => p.patient_id === idOrPatientId || p.id === idOrPatientId);
      if (index !== -1) {
        local[index] = { ...local[index], ...patient };
        saveLocalData(key, local);
        updated = true;
      }
      return updated;
    },

    delete: async (clinicId: string, idOrPatientId: string): Promise<boolean> => {
      if (isConfigured && supabase) {
        const field = idOrPatientId.startsWith("PT-") ? "patient_id" : "id";
        const { error } = await supabase
          .from("patients")
          .delete()
          .eq(field, idOrPatientId);
        if (!error) return true;
        console.error("Supabase Patient delete error, falling back:", error);
      }
      const key = getIsolatedKey("aegis_patients", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(key, isDemo ? INITIAL_PATIENTS : []);
      const filtered = local.filter((p: any) => p.patient_id !== idOrPatientId && p.id !== idOrPatientId);
      saveLocalData(key, filtered);
      return true;
    }
  },

  bills: {
    list: async (clinicId: string): Promise<DBBill[]> => {
      let patientsList: any[] = [];
      try {
        if (isConfigured && supabase) {
          const { data } = await supabase.from("patients").select("id, name, patient_id");
          patientsList = data || [];
        } else {
          const pKey = getIsolatedKey("aegis_patients", clinicId);
          const isDemo = isDemoEnabled(clinicId);
          patientsList = getLocalData(pKey, isDemo ? INITIAL_PATIENTS : []);
        }
      } catch (err) {
        console.error("Error fetching patient names for billing list:", err);
      }

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from("bills")
          .select(`
            *,
            patients (name)
          `)
          .order("created_at", { ascending: false });
        if (error) {
          console.error("Supabase Bills list error, falling back:", error);
        } else {
          return (data || []).map(b => {
            const matchedPt = patientsList.find((p: any) => p.id === b.patient_id || p.patient_id === b.patient_id);
            return {
              ...b,
              patient_name: (b as any).patients?.name || matchedPt?.name || "Patient",
              date: new Date(b.created_at).toLocaleDateString("en-IN", {
                day: "numeric", month: "short", year: "numeric"
              }) + " • " + new Date(b.created_at).toLocaleTimeString("en-IN", {
                hour: "2-digit", minute: "2-digit"
              })
            };
          });
        }
      }
      const bKey = getIsolatedKey("aegis_bills", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(bKey, isDemo ? INITIAL_BILLS : []);
      return local.map((b: any) => {
        const matchedPt = patientsList.find((p: any) => p.id === b.patient_id || p.patient_id === b.patient_id);
        return {
          ...b,
          patient_name: b.patient_name || matchedPt?.name || "Patient"
        };
      });
    },

    create: async (clinicId: string, bill: DBBill): Promise<DBBill> => {
      if (isConfigured && supabase) {
        let patientUid = bill.patient_id;
        if (bill.patient_id.startsWith("PT-")) {
          const { data: p } = await supabase.from("patients").select("id").eq("patient_id", bill.patient_id).single();
          if (p) patientUid = p.id;
        }

        const payload = {
          clinic_id: clinicId,
          invoice_no: bill.invoice_no,
          patient_id: patientUid,
          consultation_fee: bill.consultation_fee,
          medicine_charge: bill.medicine_charge,
          lab_charge: bill.lab_charge,
          procedure_charge: bill.procedure_charge,
          discount: bill.discount,
          gst_enabled: bill.gst_enabled,
          grand_total: bill.grand_total,
          paid_amount: bill.paid_amount,
          balance_due: bill.balance_due,
          status: bill.status,
          payment_mode: bill.payment_mode,
          notes: bill.notes,
          whatsapp_status: bill.whatsapp_status
        };

        const { data, error } = await supabase
          .from("bills")
          .insert(payload)
          .select()
          .single();
        if (!error && data) return data;
        console.error("Supabase Bill create error, falling back:", error);
      }
      const bKey = getIsolatedKey("aegis_bills", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(bKey, isDemo ? INITIAL_BILLS : []);
      const todayStr = new Date().toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric"
      });
      const newBill = { 
        ...bill, 
        id: "local-" + Date.now(), 
        clinic_id: clinicId, 
        date: `${todayStr} • Just Now`,
        created_at: new Date().toISOString()
      };
      local.unshift(newBill);
      saveLocalData(bKey, local);
      return newBill;
    },

    updateStatus: async (clinicId: string, invoiceNo: string, status: string, paidAmount: number, balanceDue: number): Promise<boolean> => {
      if (isConfigured && supabase) {
        const { error } = await supabase
          .from("bills")
          .update({ status, paid_amount: paidAmount, balance_due: balanceDue })
          .eq("invoice_no", invoiceNo);
        if (!error) return true;
        console.error("Supabase Bill status update error, falling back:", error);
      }
      const bKey = getIsolatedKey("aegis_bills", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(bKey, isDemo ? INITIAL_BILLS : []);
      const index = local.findIndex((b: any) => b.invoice_no === invoiceNo);
      if (index !== -1) {
        local[index].status = status;
        local[index].paid_amount = paidAmount;
        local[index].balance_due = balanceDue;
        saveLocalData(bKey, local);
        return true;
      }
      return false;
    },

    update: async (clinicId: string, invoiceNo: string, bill: Partial<DBBill>): Promise<boolean> => {
      if (isConfigured && supabase) {
        const { error } = await supabase
          .from("bills")
          .update(bill)
          .eq("invoice_no", invoiceNo);
        if (!error) return true;
        console.error("Supabase Bill update error, falling back:", error);
      }
      const bKey = getIsolatedKey("aegis_bills", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(bKey, isDemo ? INITIAL_BILLS : []);
      const index = local.findIndex((b: any) => b.invoice_no === invoiceNo);
      if (index !== -1) {
        local[index] = { ...local[index], ...bill };
        saveLocalData(bKey, local);
        return true;
      }
      return false;
    }
  },

  prescriptions: {
    list: async (clinicId: string): Promise<DBPrescription[]> => {
      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from("prescriptions")
          .select(`
            *,
            patients (name),
            profiles (name)
          `)
          .order("created_at", { ascending: false });
        if (error) {
          console.error("Supabase Prescription list error, falling back:", error);
        } else {
          return (data || []).map(p => ({
            ...p,
            patient_name: (p as any).patients?.name || "Aarav Sharma",
            doctor_name: (p as any).profiles?.name || "Dr. Sarah Connor"
          }));
        }
      }
      const rxKey = getIsolatedKey("aegis_prescriptions", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      return getLocalData(rxKey, isDemo ? INITIAL_PRESCRIPTIONS : []);
    },

    create: async (clinicId: string, rx: DBPrescription): Promise<DBPrescription> => {
      if (isConfigured && supabase) {
        let patientUid = rx.patient_id;
        if (rx.patient_id.startsWith("PT-")) {
          const { data: p } = await supabase.from("patients").select("id").eq("patient_id", rx.patient_id).single();
          if (p) patientUid = p.id;
        }

        const payload = {
          clinic_id: clinicId,
          patient_id: patientUid,
          doctor_id: supabase.auth.getUser().then(({ data }) => data.user?.id) || "mock-doctor-uid",
          symptoms: rx.symptoms,
          diagnoses: rx.diagnoses,
          advice: rx.advice,
          medicines: rx.medicines,
          follow_up_days: rx.follow_up_days,
          follow_up_date: rx.follow_up_date,
          follow_up_type: rx.follow_up_type
        };

        const { data, error } = await supabase
          .from("prescriptions")
          .insert(payload)
          .select()
          .single();
        if (!error && data) return data;
        console.error("Supabase Rx create error, falling back:", error);
      }
      const rxKey = getIsolatedKey("aegis_prescriptions", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(rxKey, isDemo ? INITIAL_PRESCRIPTIONS : []);
      const newRx = { ...rx, id: "local-" + Date.now(), clinic_id: clinicId, created_at: new Date().toISOString() };
      local.unshift(newRx);
      saveLocalData(rxKey, local);
      return newRx;
    },

    update: async (clinicId: string, id: string, rx: Partial<DBPrescription>): Promise<boolean> => {
      if (isConfigured && supabase) {
        const { error } = await supabase
          .from("prescriptions")
          .update(rx)
          .eq("id", id);
        if (!error) return true;
        console.error("Supabase Rx update error, falling back:", error);
      }
      const rxKey = getIsolatedKey("aegis_prescriptions", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(rxKey, isDemo ? INITIAL_PRESCRIPTIONS : []);
      let updated = false;
      const index = local.findIndex((p: any) => p.id === id);
      if (index !== -1) {
        local[index] = { ...local[index], ...rx };
        saveLocalData(rxKey, local);
        updated = true;
      }
      return updated;
    }
  },

  appointments: {
    list: async (clinicId: string): Promise<DBAppointment[]> => {
      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from("appointments")
          .select(`
            *,
            patients (name, phone, patient_id),
            profiles (name)
          `)
          .order("created_at", { ascending: true });
        if (error) {
          console.error("Supabase appointments list error, falling back:", error);
        } else {
          return (data || []).map((a: any) => ({
            ...a,
            patient_name: a.patients?.name || "Unknown Patient",
            patient_phone: a.patients?.phone || "",
            patient_code: a.patients?.patient_id || "",
            doctor_name: a.profiles?.name || "Dr. Sarah Connor"
          }));
        }
      }
      const apptKey = getIsolatedKey("aegis_appointments", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      return getLocalData(apptKey, isDemo ? INITIAL_APPOINTMENTS : []);
    },

    create: async (clinicId: string, appt: DBAppointment): Promise<DBAppointment> => {
      if (isConfigured && supabase) {
        let patientUid = appt.patient_id;
        if (appt.patient_id.startsWith("PT-")) {
          const { data: p } = await supabase.from("patients").select("id").eq("patient_id", appt.patient_id).single();
          if (p) patientUid = p.id;
        }

        let doctorUid = appt.doctor_id;
        if (!doctorUid && appt.doctor_name) {
          const { data: doc } = await supabase.from("profiles").select("id").eq("name", appt.doctor_name).single();
          if (doc) doctorUid = doc.id;
        }

        const payload = {
          clinic_id: clinicId,
          patient_id: patientUid,
          doctor_id: doctorUid || null,
          appointment_date: appt.appointment_date,
          time_slot: appt.time_slot,
          status: appt.status || "Scheduled",
          type: appt.type || "OPD Visit",
          token_no: appt.token_no
        };

        const { data, error } = await supabase
          .from("appointments")
          .insert(payload)
          .select(`
            *,
            patients (name, phone, patient_id),
            profiles (name)
          `)
          .single();

        if (!error && data) {
          return {
            ...data,
            patient_name: (data as any).patients?.name || appt.patient_name,
            patient_phone: (data as any).patients?.phone || appt.patient_phone,
            patient_code: (data as any).patients?.patient_id || appt.patient_code,
            doctor_name: (data as any).profiles?.name || appt.doctor_name
          };
        }
        console.error("Supabase appt create error, falling back:", error);
      }
      const apptKey = getIsolatedKey("aegis_appointments", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(apptKey, isDemo ? INITIAL_APPOINTMENTS : []);
      const newAppt = { ...appt, id: "local-appt-" + Date.now(), clinic_id: clinicId, created_at: new Date().toISOString() };
      local.push(newAppt);
      saveLocalData(apptKey, local);
      return newAppt;
    },

    update: async (clinicId: string, id: string, appt: Partial<DBAppointment>): Promise<boolean> => {
      if (isConfigured && supabase) {
        const { error } = await supabase
          .from("appointments")
          .update(appt)
          .eq("id", id);
        if (!error) return true;
        console.error("Supabase appt update error, falling back:", error);
      }
      const apptKey = getIsolatedKey("aegis_appointments", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(apptKey, isDemo ? INITIAL_APPOINTMENTS : []);
      const index = local.findIndex((a: any) => a.id === id);
      if (index !== -1) {
        local[index] = { ...local[index], ...appt };
        saveLocalData(apptKey, local);
        return true;
      }
      return false;
    },

    delete: async (clinicId: string, id: string): Promise<boolean> => {
      if (isConfigured && supabase) {
        const { error } = await supabase
          .from("appointments")
          .delete()
          .eq("id", id);
        if (!error) return true;
        console.error("Supabase appt delete error, falling back:", error);
      }
      const apptKey = getIsolatedKey("aegis_appointments", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(apptKey, isDemo ? INITIAL_APPOINTMENTS : []);
      const filtered = local.filter((a: any) => a.id !== id);
      saveLocalData(apptKey, filtered);
      return true;
    }
  },

  followups: {
    list: async (clinicId: string): Promise<DBFollowup[]> => {
      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from("followups")
          .select(`
            *,
            patients (name, phone, patient_id, condition)
          `)
          .order("date", { ascending: true });
        if (error) {
          console.error("Supabase followups list error, falling back:", error);
        } else {
          return (data || []).map((f: any) => ({
            ...f,
            patient_name: f.patients?.name || "Unknown Patient",
            patient_phone: f.patients?.phone || "",
            patient_code: f.patients?.patient_id || "",
            patient_condition: f.patients?.condition || "None"
          }));
        }
      }
      const fKey = getIsolatedKey("aegis_followups", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      return getLocalData(fKey, isDemo ? INITIAL_FOLLOWUPS : []);
    },

    create: async (clinicId: string, followup: DBFollowup): Promise<DBFollowup> => {
      if (isConfigured && supabase) {
        let patientUid = followup.patient_id;
        if (followup.patient_id.startsWith("PT-")) {
          const { data: p } = await supabase.from("patients").select("id").eq("patient_id", followup.patient_id).single();
          if (p) patientUid = p.id;
        }

        const payload = {
          clinic_id: clinicId,
          patient_id: patientUid,
          date: followup.date,
          status: followup.status || "Scheduled",
          notes: followup.notes
        };

        const { data, error } = await supabase
          .from("followups")
          .insert(payload)
          .select(`
            *,
            patients (name, phone, patient_id, condition)
          `)
          .single();

        if (!error && data) {
          return {
            ...data,
            patient_name: (data as any).patients?.name || followup.patient_name,
            patient_phone: (data as any).patients?.phone || followup.patient_phone,
            patient_code: (data as any).patients?.patient_id || followup.patient_code,
            patient_condition: (data as any).patients?.condition || followup.patient_condition
          };
        }
        console.error("Supabase followup create error, falling back:", error);
      }
      const fKey = getIsolatedKey("aegis_followups", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(fKey, isDemo ? INITIAL_FOLLOWUPS : []);
      const newFollowup = { ...followup, id: "local-follow-" + Date.now(), clinic_id: clinicId, created_at: new Date().toISOString() };
      local.push(newFollowup);
      saveLocalData(fKey, local);
      return newFollowup;
    },

    update: async (clinicId: string, id: string, followup: Partial<DBFollowup>): Promise<boolean> => {
      if (isConfigured && supabase) {
        const { error } = await supabase
          .from("followups")
          .update(followup)
          .eq("id", id);
        if (!error) return true;
        console.error("Supabase followup update error, falling back:", error);
      }
      const fKey = getIsolatedKey("aegis_followups", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(fKey, isDemo ? INITIAL_FOLLOWUPS : []);
      const index = local.findIndex((f: any) => f.id === id);
      if (index !== -1) {
        local[index] = { ...local[index], ...followup };
        saveLocalData(fKey, local);
        return true;
      }
      return false;
    }
  },

  whatsappLogs: {
    list: async (clinicId: string): Promise<DBWhatsAppLog[]> => {
      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from("whatsapp_logs")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) {
          console.error("Supabase whatsapp_logs list error, falling back:", error);
        } else {
          return data || [];
        }
      }
      const wKey = getIsolatedKey("aegis_whatsapp_logs", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      return getLocalData(wKey, isDemo ? INITIAL_WHATSAPP_LOGS : []);
    },

    create: async (clinicId: string, log: DBWhatsAppLog): Promise<DBWhatsAppLog> => {
      if (isConfigured && supabase) {
        const payload = {
          clinic_id: clinicId,
          recipient_phone: log.recipient_phone,
          message_type: log.message_type,
          status: log.status || "pending",
          sent_by: log.sent_by || "System",
          payload: log.payload || {}
        };
        const { data, error } = await supabase
          .from("whatsapp_logs")
          .insert(payload)
          .select()
          .single();
        if (!error && data) return data;
        console.error("Supabase whatsapp_logs create error, falling back:", error);
      }
      const wKey = getIsolatedKey("aegis_whatsapp_logs", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(wKey, isDemo ? INITIAL_WHATSAPP_LOGS : []);
      const newLog = { ...log, id: "local-wlog-" + Date.now(), clinic_id: clinicId, created_at: new Date().toISOString() };
      local.unshift(newLog);
      saveLocalData(wKey, local);
      return newLog;
    },

    updateStatus: async (clinicId: string, id: string, status: string): Promise<boolean> => {
      if (isConfigured && supabase) {
        const { error } = await supabase
          .from("whatsapp_logs")
          .update({ status })
          .eq("id", id);
        if (!error) return true;
        console.error("Supabase whatsapp_logs status update error, falling back:", error);
      }
      const wKey = getIsolatedKey("aegis_whatsapp_logs", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      const local = getLocalData(wKey, isDemo ? INITIAL_WHATSAPP_LOGS : []);
      const index = local.findIndex((w: any) => w.id === id);
      if (index !== -1) {
        local[index].status = status;
        saveLocalData(wKey, local);
        return true;
      }
      return false;
    }
  },

  doctors: {
    listAvailability: async (clinicId: string): Promise<any[]> => {
      const key = getIsolatedKey("aegis_doctor_availability", clinicId);
      return getLocalData(key, INITIAL_AVAILABILITY);
    },
    updateAvailability: async (clinicId: string, doctorId: string, config: any): Promise<boolean> => {
      const key = getIsolatedKey("aegis_doctor_availability", clinicId);
      const local = getLocalData(key, INITIAL_AVAILABILITY);
      const index = local.findIndex((d: any) => d.doctorId === doctorId);
      if (index !== -1) {
        local[index] = { ...local[index], ...config };
        saveLocalData(key, local);
        return true;
      }
      return false;
    }
  },

  profiles: {
    list: async (clinicId: string): Promise<any[]> => {
      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .order("name", { ascending: true });
        if (error) {
          console.error("Supabase profiles list error, falling back:", error);
        } else {
          return (data || []).map((p: any) => ({
            ...p,
            status: p.status || "Active",
            department: p.department || (p.role === "doctor" ? "OPD" : p.role === "receptionist" ? "Front Desk" : "Nursing")
          }));
        }
      }
      const key = getIsolatedKey("aegis_profiles", clinicId);
      return getLocalData(key, [
        { id: "Sarah Connor", name: "Dr. Sarah Connor", role: "doctor", phone: "+91 98765 43210", specialty: "Cardiology", registration_no: "89201-B", department: "OPD", status: "Active", email: "doctor@apollo.in" },
        { id: "Shaun Murphy", name: "Dr. Shaun Murphy", role: "doctor", phone: "+91 99123 45678", specialty: "Pediatrics", registration_no: "77391-A", department: "OPD", status: "Active", email: "shaun@apollo.in" },
        { id: "Priya", name: "Nurse Priya", role: "receptionist", phone: "+91 98765 43212", specialty: "General Care", registration_no: "NUR-9021", department: "Nursing", status: "Active", email: "priya@apollo.in" },
        { id: "Anjali", name: "Receptionist Anjali", role: "receptionist", phone: "+91 98765 43213", specialty: "Front Desk Operations", registration_no: "REC-1029", department: "Front Desk", status: "Active", email: "anjali@apollo.in" }
      ]);
    },
    create: async (clinicId: string, profile: any): Promise<any> => {
      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from("profiles")
          .insert({
            ...profile,
            clinic_id: clinicId
          })
          .select()
          .single();
        if (!error && data) return data;
        console.error("Supabase profile create error, falling back:", error);
      }
      const key = getIsolatedKey("aegis_profiles", clinicId);
      const local = getLocalData(key, []);
      const newProfile = { ...profile, id: "local-prof-" + Date.now(), clinic_id: clinicId };
      local.push(newProfile);
      saveLocalData(key, local);
      return newProfile;
    },
    update: async (clinicId: string, id: string, profile: Partial<any>): Promise<boolean> => {
      if (isConfigured && supabase) {
        const { error } = await supabase
          .from("profiles")
          .update(profile)
          .eq("id", id);
        if (!error) return true;
        console.error("Supabase profile update error, falling back:", error);
      }
      const key = getIsolatedKey("aegis_profiles", clinicId);
      const local = getLocalData(key, []);
      const index = local.findIndex((p: any) => p.id === id);
      if (index !== -1) {
        local[index] = { ...local[index], ...profile };
        saveLocalData(key, local);
        return true;
      }
      return false;
    }
  },

  activities: {
    list: async (clinicId: string): Promise<any[]> => {
      const key = getIsolatedKey("aegis_activities", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      return getLocalData(key, isDemo ? INITIAL_ACTIVITIES : []);
    },
    create: async (clinicId: string, activity: any): Promise<any> => {
      const key = getIsolatedKey("aegis_activities", clinicId);
      const local = getLocalData(key, []);
      const newAct = { ...activity, id: "act-" + Date.now(), timestamp: new Date().toISOString() };
      local.unshift(newAct);
      if (local.length > 50) local.pop();
      saveLocalData(key, local);
      return newAct;
    }
  },

  reports: {
    list: async (clinicId: string): Promise<any[]> => {
      const key = getIsolatedKey("aegis_reports", clinicId);
      const isDemo = isDemoEnabled(clinicId);
      return getLocalData(key, isDemo ? INITIAL_REPORTS : []);
    },
    create: async (clinicId: string, report: any): Promise<any> => {
      const key = getIsolatedKey("aegis_reports", clinicId);
      const local = getLocalData(key, []);
      const newReport = { ...report, docId: report.docId || "DOC-" + Math.floor(1000 + Math.random() * 9000), date: report.date || new Date().toISOString() };
      local.unshift(newReport);
      saveLocalData(key, local);
      return newReport;
    },
    delete: async (clinicId: string, docId: string): Promise<boolean> => {
      const key = getIsolatedKey("aegis_reports", clinicId);
      const local = getLocalData(key, []);
      const filtered = local.filter((d: any) => d.docId !== docId);
      saveLocalData(key, filtered);
      return true;
    },
    update: async (clinicId: string, docId: string, updates: Partial<any>): Promise<boolean> => {
      const key = getIsolatedKey("aegis_reports", clinicId);
      const local = getLocalData(key, []);
      const index = local.findIndex((d: any) => d.docId === docId);
      if (index !== -1) {
        local[index] = { ...local[index], ...updates };
        saveLocalData(key, local);
        return true;
      }
      return false;
    }
  },

  clinics: {
    get: async (clinicId: string): Promise<any> => {
      if (isConfigured && supabase && clinicId) {
        const { data, error } = await supabase
          .from("clinics")
          .select("*")
          .eq("id", clinicId)
          .single();
        if (!error && data) {
          const localSettings = getLocalData(`aegis_clinic_settings_${clinicId}`, {});
          return {
            name: data.name,
            address: data.address,
            phone: data.phone,
            gstin: data.gstin,
            logo_url: data.logo_url,
            tagline: "EHR SECURE SYSTEM & OPD OPERATIONS",
            email: "support@apolloclinic.in",
            primary_color: "Teal",
            token_start: "01",
            token_prefix: "#",
            auto_reset_token: true,
            slot_duration: "15 Mins",
            revisit_interval: "7 Days",
            invoice_prefix: "INV-",
            invoice_start_no: "1001",
            gst_rate: "18%",
            prescription_header_style: "Split-topbar",
            prescription_footer_signer: "Dr. Sarah Connor",
            auto_send_confirm: true,
            auto_send_token: true,
            auto_send_dues: false,
            session_timeout: "30 Mins",
            ...localSettings
          };
        }
      }
      return getLocalData(`aegis_clinic_${clinicId || "default"}`, {
        name: "APOLLO CLINIC",
        tagline: "EHR SECURE SYSTEM & OPD OPERATIONS",
        address: "14, Outer Ring Road, Indiranagar, Bengaluru",
        gstin: "29AAAAA0000A1Z5",
        phone: "+91 80 4920 1200",
        email: "support@apolloclinic.in",
        logo_url: "/logo-mock.png",
        primary_color: "Teal",
        token_start: "01",
        token_prefix: "#",
        auto_reset_token: true,
        slot_duration: "15 Mins",
        revisit_interval: "7 Days",
        invoice_prefix: "INV-",
        invoice_start_no: "1001",
        gst_rate: "18%",
        prescription_header_style: "Split-topbar",
        prescription_footer_signer: "Dr. Sarah Connor",
        auto_send_confirm: true,
        auto_send_token: true,
        auto_send_dues: false,
        session_timeout: "30 Mins"
      });
    },
    update: async (clinicId: string, updates: any): Promise<boolean> => {
      if (isConfigured && supabase && clinicId) {
        const dbPayload: any = {};
        if (updates.name !== undefined) dbPayload.name = updates.name;
        if (updates.address !== undefined) dbPayload.address = updates.address;
        if (updates.phone !== undefined) dbPayload.phone = updates.phone;
        if (updates.gstin !== undefined) dbPayload.gstin = updates.gstin;
        if (updates.logo_url !== undefined) dbPayload.logo_url = updates.logo_url;
        
        if (Object.keys(dbPayload).length > 0) {
          const { error } = await supabase
            .from("clinics")
            .update(dbPayload)
            .eq("id", clinicId);
          if (error) {
            console.error("Supabase clinics update error:", error);
          }
        }
        const currentLocal = getLocalData(`aegis_clinic_settings_${clinicId}`, {});
        saveLocalData(`aegis_clinic_settings_${clinicId}`, { ...currentLocal, ...updates });
      }
      const current = getLocalData(`aegis_clinic_${clinicId || "default"}`, {});
      saveLocalData(`aegis_clinic_${clinicId || "default"}`, { ...current, ...updates });
      return true;
    }
  },

  demo: {
    seed: async (clinicId: string): Promise<void> => {
      if (typeof window === "undefined") return;
      const isolatedDemoKey = clinicId ? `aegis_demo_mode_${clinicId}` : "aegis_demo_mode";
      localStorage.setItem(isolatedDemoKey, "true");
      localStorage.setItem("aegis_demo_mode", "true");

      saveLocalData(getIsolatedKey("aegis_patients", clinicId), INITIAL_PATIENTS);
      saveLocalData(getIsolatedKey("aegis_bills", clinicId), INITIAL_BILLS);
      saveLocalData(getIsolatedKey("aegis_appointments", clinicId), INITIAL_APPOINTMENTS);
      saveLocalData(getIsolatedKey("aegis_prescriptions", clinicId), INITIAL_PRESCRIPTIONS);
      saveLocalData(getIsolatedKey("aegis_followups", clinicId), INITIAL_FOLLOWUPS);
      saveLocalData(getIsolatedKey("aegis_whatsapp_logs", clinicId), INITIAL_WHATSAPP_LOGS);
      saveLocalData(getIsolatedKey("aegis_activities", clinicId), INITIAL_ACTIVITIES);
      saveLocalData(getIsolatedKey("aegis_reports", clinicId), INITIAL_REPORTS);

      const firstTimeKey = clinicId ? `aegis_first_time_${clinicId}` : "aegis_first_time";
      localStorage.setItem(firstTimeKey, "false");
      localStorage.setItem("aegis_first_time", "false");

      const checklistIds = ["add_patient", "create_prescription", "generate_bill", "upload_logo", "configure_gst"];
      checklistIds.forEach(id => {
        const taskKey = clinicId ? `aegis_task_${id}_${clinicId}` : `aegis_task_${id}`;
        localStorage.setItem(taskKey, "true");
        localStorage.setItem(`aegis_task_${id}`, "true");
      });
      
      window.dispatchEvent(new Event("checklist_update"));
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    },
    clear: async (clinicId: string): Promise<void> => {
      if (typeof window === "undefined") return;
      const isolatedDemoKey = clinicId ? `aegis_demo_mode_${clinicId}` : "aegis_demo_mode";
      localStorage.removeItem(isolatedDemoKey);
      localStorage.removeItem("aegis_demo_mode");

      localStorage.removeItem(getIsolatedKey("aegis_patients", clinicId));
      localStorage.removeItem(getIsolatedKey("aegis_bills", clinicId));
      localStorage.removeItem(getIsolatedKey("aegis_appointments", clinicId));
      localStorage.removeItem(getIsolatedKey("aegis_prescriptions", clinicId));
      localStorage.removeItem(getIsolatedKey("aegis_followups", clinicId));
      localStorage.removeItem(getIsolatedKey("aegis_whatsapp_logs", clinicId));
      localStorage.removeItem(getIsolatedKey("aegis_activities", clinicId));
      localStorage.removeItem(getIsolatedKey("aegis_reports", clinicId));

      const firstTimeKey = clinicId ? `aegis_first_time_${clinicId}` : "aegis_first_time";
      localStorage.setItem(firstTimeKey, "true");
      localStorage.setItem("aegis_first_time", "true");

      const checklistIds = ["add_patient", "create_prescription", "generate_bill", "upload_logo", "configure_gst"];
      checklistIds.forEach(id => {
        const taskKey = clinicId ? `aegis_task_${id}_${clinicId}` : `aegis_task_${id}`;
        localStorage.removeItem(taskKey);
        localStorage.removeItem(`aegis_task_${id}`);
      });
      localStorage.removeItem(clinicId ? `aegis_celebrated_${clinicId}` : "aegis_celebrated");
      localStorage.removeItem("aegis_celebrated");

      window.dispatchEvent(new Event("checklist_update"));
      window.dispatchEvent(new Event("aegis_data_synced"));
      window.dispatchEvent(new Event("sync_queue_updated"));
    },
    isEnabled: (clinicId: string): boolean => {
      return isDemoEnabled(clinicId);
    }
  }
};
