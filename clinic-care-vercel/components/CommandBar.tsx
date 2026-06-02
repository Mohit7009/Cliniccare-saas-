"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { db, DBPatient, DBBill, DBPrescription, DBAppointment } from "@/lib/db";
import {
  Search,
  X,
  User,
  Calendar,
  CreditCard,
  Stethoscope,
  Upload,
  History,
  UserPlus,
  FileText,
  Clock,
  Sparkles,
  Command,
  ArrowRight,
  TrendingUp,
  Settings,
  ChevronRight,
  AlertCircle
} from "lucide-react";

// Modal Imports
import AddPatientModal from "@/components/modals/AddPatientModal";
import BookAppointmentModal from "@/components/modals/BookAppointmentModal";
import CreateBillModal from "@/components/modals/CreateBillModal";
import StartConsultationModal from "@/components/modals/StartConsultationModal";

interface CommandItem {
  id: string;
  name: string;
  subtitle?: string;
  category: "Actions" | "Patients" | "Invoices" | "Prescriptions" | "Appointments" | "Doctors" | "Recent";
  icon: any;
  action: () => void;
  shortcut?: string;
}

export default function CommandBar() {
  const router = useRouter();
  const { user } = useAuth();
  
  // Visibility States
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  // Data States
  const [patients, setPatients] = useState<DBPatient[]>([]);
  const [bills, setBills] = useState<DBBill[]>([]);
  const [prescriptions, setPrescriptions] = useState<DBPrescription[]>([]);
  const [appointments, setAppointments] = useState<DBAppointment[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [recentItems, setRecentItems] = useState<any[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  
  // Modals Visibility
  const [addPatientOpen, setAddPatientOpen] = useState(false);
  const [bookApptOpen, setBookApptOpen] = useState(false);
  const [createBillOpen, setCreateBillOpen] = useState(false);
  const [startConsultOpen, setStartConsultOpen] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load static and db items
  useEffect(() => {
    const loadData = async () => {
      const clinicId = user?.clinic_id || "default";
      try {
        const [pts, bls, rxs, appts, docs] = await Promise.all([
          db.patients.list(clinicId),
          db.bills.list(clinicId),
          db.prescriptions.list(clinicId),
          db.appointments.list(clinicId),
          db.profiles.list(clinicId).then(list => list.filter(p => p.role === "doctor"))
        ]);
        setPatients(pts);
        setBills(bls);
        setPrescriptions(rxs);
        setAppointments(appts);
        setDoctors(docs);
      } catch (e) {
        console.error("Failed to load command bar datasets", e);
      }
    };

    if (isOpen) {
      loadData();
      
      // Load recent items from localStorage
      const savedRecents = localStorage.getItem("aegis_recent_items");
      if (savedRecents) {
        try {
          setRecentItems(JSON.parse(savedRecents));
        } catch {
          setRecentItems([]);
        }
      }

      // Load search query history
      const savedHistory = localStorage.getItem("aegis_search_history");
      if (savedHistory) {
        try {
          setSearchHistory(JSON.parse(savedHistory));
        } catch {
          setSearchHistory([]);
        }
      }
    }
  }, [isOpen, user]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
    } else {
      setSearchQuery("");
    }
  }, [isOpen]);

  // Intercept trigger hotkeys globally
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const isCmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      if (isCmdOrCtrl && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen(prev => !prev);
      } else if (isCmdOrCtrl && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setIsOpen(true);
        // Pre-focus Patient search by typing in a search parameter or just triggering
      } else if (isCmdOrCtrl && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setCreateBillOpen(true);
      } else if (isCmdOrCtrl && e.key.toLowerCase() === "a") {
        e.preventDefault();
        setBookApptOpen(true);
      } else if (e.key === "Escape") {
        if (addPatientOpen || bookApptOpen || createBillOpen || startConsultOpen) {
          // Let submodals handle Esc or close them
        } else {
          setIsOpen(false);
        }
      }
    };

    // Listen to custom trigger events (e.g. from topbar click)
    const handleCustomTrigger = () => setIsOpen(true);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-command-bar", handleCustomTrigger);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-command-bar", handleCustomTrigger);
    };
  }, [addPatientOpen, bookApptOpen, createBillOpen, startConsultOpen]);

  // Save item to recents
  const saveToRecents = (item: { id: string; type: string; name: string; subtitle?: string; path: string }) => {
    let currentRecents = [...recentItems];
    // Remove existing duplicates
    currentRecents = currentRecents.filter(r => !(r.id === item.id && r.type === item.type));
    // Push to front
    currentRecents.unshift(item);
    // Cap at 5
    if (currentRecents.length > 5) currentRecents.pop();
    
    setRecentItems(currentRecents);
    localStorage.setItem("aegis_recent_items", JSON.stringify(currentRecents));
  };

  // Typo-tolerant substring match helper
  const matchesQuery = (target: string, query: string) => {
    if (!target || !query) return false;
    const cleanTarget = target.toLowerCase().replace(/[^a-z0-9]/g, "");
    const cleanQuery = query.toLowerCase().replace(/[^a-z0-9]/g, "");
    return cleanTarget.includes(cleanQuery);
  };

  // Compile matching options
  const filteredItems = useMemo(() => {
    const list: CommandItem[] = [];
    const query = searchQuery.trim();

    // 1. QUICK ACTIONS / COMMANDS (Available when query is empty, or filtered if query matches)
    const actions: CommandItem[] = [
      {
        id: "cmd_add_patient",
        name: "Register New Patient",
        subtitle: "Add walk-in patient file in Front Desk",
        category: "Actions",
        icon: UserPlus,
        action: () => setAddPatientOpen(true),
        shortcut: "Ctrl + P"
      },
      {
        id: "cmd_book_appt",
        name: "Book Appointment Slot",
        subtitle: "Schedule doctor OPD appointment check-up",
        category: "Actions",
        icon: Calendar,
        action: () => setBookApptOpen(true),
        shortcut: "Ctrl + A"
      },
      {
        id: "cmd_create_bill",
        name: "Generate GST Invoice",
        subtitle: "Calculate consultation dues and print bill QR",
        category: "Actions",
        icon: CreditCard,
        action: () => setCreateBillOpen(true),
        shortcut: "Ctrl + B"
      },
      {
        id: "cmd_start_consult",
        name: "Start Consultation Desk",
        subtitle: "Open doctor OPD workspace advice note",
        category: "Actions",
        icon: Stethoscope,
        action: () => setStartConsultOpen(true)
      },
      {
        id: "cmd_upload_report",
        name: "Upload Diagnostic Report",
        subtitle: "Scan or pick lab report PDF to patient vault",
        category: "Actions",
        icon: Upload,
        action: () => {
          router.push("/patients");
          setIsOpen(false);
        }
      },
      {
        id: "cmd_open_queue",
        name: "Open Active OPD Queue",
        subtitle: "View list of patients waiting in room",
        category: "Actions",
        icon: Clock,
        action: () => {
          router.push("/patients");
          setIsOpen(false);
        }
      }
    ];

    const matchedActions = actions.filter(act => 
      !query || matchesQuery(act.name, query) || matchesQuery(act.subtitle || "", query)
    );
    list.push(...matchedActions);

    if (!query) {
      // 2. RECENT ITEMS (Only shown when query is empty)
      const mappedRecents = recentItems.map((r, idx) => ({
        id: `recent_${r.type}_${r.id}`,
        name: r.name,
        subtitle: `Recent ${r.type.charAt(0).toUpperCase() + r.type.slice(1)} • ${r.subtitle || ""}`,
        category: "Recent" as const,
        icon: History,
        action: () => {
          if (r.type === "patient") {
            sessionStorage.setItem("aegis_select_patient", r.id);
            router.push("/patients");
          } else if (r.type === "invoice") {
            sessionStorage.setItem("aegis_select_invoice", r.id);
            router.push("/billing");
          } else if (r.type === "prescription") {
            sessionStorage.setItem("aegis_select_prescription", r.id);
            router.push("/prescription");
          }
          setIsOpen(false);
        }
      }));
      list.push(...mappedRecents);
      return list;
    }

    // 3. SMART SEARCH PATIENTS
    patients.forEach(p => {
      if (matchesQuery(p.name, query) || matchesQuery(p.phone, query) || matchesQuery(p.patient_id, query)) {
        list.push({
          id: `pt_${p.patient_id}`,
          name: p.name,
          subtitle: `Patient ID: ${p.patient_id} • Phone: ${p.phone}`,
          category: "Patients",
          icon: User,
          action: () => {
            saveToRecents({ id: p.patient_id, type: "patient", name: p.name, subtitle: p.patient_id, path: "/patients" });
            sessionStorage.setItem("aegis_select_patient", p.patient_id);
            router.push("/patients");
            setIsOpen(false);
          }
        });
      }
    });

    // 4. SMART SEARCH INVOICES / BILLS
    bills.forEach(b => {
      if (matchesQuery(b.invoice_no, query) || matchesQuery(b.patient_name || "", query)) {
        list.push({
          id: `bill_${b.invoice_no}`,
          name: `Invoice: ${b.invoice_no}`,
          subtitle: `Billed to: ${b.patient_name} • Total: ₹${b.grand_total} (${b.status})`,
          category: "Invoices",
          icon: CreditCard,
          action: () => {
            saveToRecents({ id: b.invoice_no, type: "invoice", name: `Invoice: ${b.invoice_no}`, subtitle: b.patient_name, path: "/billing" });
            sessionStorage.setItem("aegis_select_invoice", b.invoice_no);
            router.push("/billing");
            setIsOpen(false);
          }
        });
      }
    });

    // 5. SMART SEARCH PRESCRIPTIONS
    prescriptions.forEach(p => {
      const conditionStr = p.diagnoses?.join(", ") || "";
      if (matchesQuery(p.patient_name || "", query) || matchesQuery(conditionStr, query)) {
        list.push({
          id: `rx_${p.id}`,
          name: `Prescription: ${p.patient_name}`,
          subtitle: `Diagnoses: ${conditionStr} • Doctor: ${p.doctor_name || "Dr. Connor"}`,
          category: "Prescriptions",
          icon: FileText,
          action: () => {
            saveToRecents({ id: p.id || "Rx", type: "prescription", name: `Rx: ${p.patient_name}`, subtitle: conditionStr, path: "/prescription" });
            sessionStorage.setItem("aegis_select_prescription", p.id || "");
            router.push("/prescription");
            setIsOpen(false);
          }
        });
      }
    });

    // 6. SMART SEARCH DOCTORS / STAFF
    doctors.forEach(d => {
      if (matchesQuery(d.name, query) || matchesQuery(d.specialty || "", query)) {
        list.push({
          id: `doc_${d.id}`,
          name: d.name,
          subtitle: `${d.specialty || "General Medicine"} • OPD Room Timings`,
          category: "Doctors",
          icon: User,
          action: () => {
            router.push("/settings?tab=staff");
            setIsOpen(false);
          }
        });
      }
    });

    return list;
  }, [searchQuery, patients, bills, prescriptions, doctors, recentItems]);

  // Handle Keyboard Arrows Navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
        
        // Add query to search history
        if (searchQuery.trim().length > 1) {
          let updatedHistory = [searchQuery.trim(), ...searchHistory.filter(h => h !== searchQuery.trim())];
          if (updatedHistory.length > 5) updatedHistory.pop();
          setSearchHistory(updatedHistory);
          localStorage.setItem("aegis_search_history", JSON.stringify(updatedHistory));
        }
      }
    }
  };

  // Group items by category to display nicely
  const groupedItems = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    filteredItems.forEach(item => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return groups;
  }, [filteredItems]);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] p-4">
            {/* Dark Blurred Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-950/25 backdrop-blur-[3px]"
            />

            {/* Premium Search Container Panel */}
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: -15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: -15 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-full max-w-2xl bg-white border border-slate-200 shadow-2xl rounded-[24px] overflow-hidden flex flex-col z-10 max-h-[70vh]"
              onKeyDown={handleKeyDown}
            >
              {/* Top Search bar Input row */}
              <div className="relative h-[64px] border-b border-slate-150 flex items-center px-5 shrink-0 bg-slate-50/50">
                <Search className="w-5 h-5 text-text-muted mr-3" />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search patients, actions, invoices... (Esc to close)"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  className="flex-1 bg-transparent border-none text-[13.5px] font-semibold text-text-main placeholder-slate-400 focus:outline-none h-full"
                />
                
                {/* CMD Key Badge Indicator */}
                <div className="flex items-center gap-1.5 mr-2">
                  <span className="px-2 py-1 bg-white border border-slate-200 rounded-[8px] text-[10px] font-black text-text-muted shadow-sm flex items-center gap-0.5 select-none uppercase tracking-wider">
                    <Command className="w-3 h-3" /> K
                  </span>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-text-muted transition-colors focus:outline-none"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Suggestions / Results Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[calc(70vh-100px)] scrollbar-none select-none">
                
                {filteredItems.length === 0 && (
                  <div className="text-center py-12 space-y-3">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-text-muted">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-[12.5px] font-black text-text-main">No Matches Found</h4>
                      <p className="text-[11px] text-text-muted max-w-xs mx-auto leading-relaxed">
                        Double-check patient ID codes, GST numbers, or mobile formats.
                      </p>
                    </div>
                  </div>
                )}

                {/* Categories Map */}
                {Object.entries(groupedItems).map(([category, items]) => (
                  <div key={category} className="space-y-1.5">
                    <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest px-2.5">
                      {category}
                    </span>
                    
                    <div className="space-y-0.5">
                      {items.map(item => {
                        // Calculate absolute index in flat array
                        const absoluteIndex = filteredItems.findIndex(f => f.id === item.id);
                        const isSelected = absoluteIndex === selectedIndex;

                        return (
                          <div
                            key={item.id}
                            onClick={() => {
                              item.action();
                              
                              // Save query to search history if applicable
                              if (searchQuery.trim().length > 1) {
                                let updatedHistory = [searchQuery.trim(), ...searchHistory.filter(h => h !== searchQuery.trim())];
                                if (updatedHistory.length > 5) updatedHistory.pop();
                                setSearchHistory(updatedHistory);
                                localStorage.setItem("aegis_search_history", JSON.stringify(updatedHistory));
                              }
                            }}
                            onMouseEnter={() => setSelectedIndex(absoluteIndex)}
                            className={`flex items-center justify-between px-3.5 py-2.5 rounded-[14px] cursor-pointer transition-all duration-150 ${
                              isSelected
                                ? "bg-primary/5 text-primary shadow-[inset_0_1px_1.5px_rgba(20,184,166,0.06)]"
                                : "text-text-sub hover:bg-slate-50/50"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              {/* Icon Wrapper */}
                              <div className={`w-8 h-8 rounded-[10px] flex items-center justify-center border transition-colors ${
                                isSelected
                                  ? "bg-white border-primary/20 text-primary shadow-sm"
                                  : "bg-slate-50 border-slate-200 text-text-muted"
                              }`}>
                                <item.icon className="w-4 h-4" />
                              </div>
                              <div>
                                <span className={`block text-[12px] font-bold ${
                                  isSelected ? "text-primary" : "text-text-main"
                                }`}>
                                  {item.name}
                                </span>
                                {item.subtitle && (
                                  <span className="text-[9.5px] text-text-muted font-medium block mt-0.5 leading-none">
                                    {item.subtitle}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            {/* Actions Chevron / Shortcut Indicators */}
                            {isSelected && (
                              <div className="flex items-center gap-2 animate-in slide-in-from-left-2 duration-150">
                                {item.shortcut ? (
                                  <span className="px-2 py-0.5 bg-slate-100 rounded text-[9px] font-semibold text-text-muted tracking-wide border border-slate-200">
                                    {item.shortcut}
                                  </span>
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-primary" />
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Hotkeys Helper Guide footer */}
              <div className="h-[44px] border-t border-slate-150 shrink-0 bg-slate-50/75 flex items-center justify-between px-5 text-[10px] font-bold text-text-muted uppercase tracking-wider">
                <div className="flex items-center gap-3">
                  <span>↑↓ Navigate</span>
                  <span>Enter Select</span>
                  <span>Esc Close</span>
                </div>
                <div className="flex items-center gap-1.5 text-text-muted">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span>Aegis Fast Actions</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QUICK WORKFLOW MODALS MOUNT */}
      <AddPatientModal
        isOpen={addPatientOpen}
        onClose={() => setAddPatientOpen(false)}
        onSuccess={(pt) => {
          sessionStorage.setItem("aegis_select_patient", pt.id);
          router.push("/patients");
          setIsOpen(false);
        }}
      />

      <BookAppointmentModal
        isOpen={bookApptOpen}
        onClose={() => setBookApptOpen(false)}
        onSuccess={() => {
          router.push("/appointments");
          setIsOpen(false);
        }}
      />

      <CreateBillModal
        isOpen={createBillOpen}
        onClose={() => setCreateBillOpen(false)}
        onSuccess={(bill) => {
          sessionStorage.setItem("aegis_select_invoice", bill.invoiceNo);
          router.push("/billing");
          setIsOpen(false);
        }}
      />

      <StartConsultationModal
        isOpen={startConsultOpen}
        onClose={() => setStartConsultOpen(false)}
        onSuccess={(consult) => {
          router.push(`/consultation?patientId=${consult.patientId}`);
          setIsOpen(false);
        }}
      />
    </>
  );
}
