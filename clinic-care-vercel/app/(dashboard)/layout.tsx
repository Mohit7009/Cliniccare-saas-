"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import CommandBar from "@/components/CommandBar";
import { ShellProvider, useShell } from "@/context/ShellContext";
import { useAuth } from "@/context/AuthContext";
import { db, getIsolatedKey } from "@/lib/db";
import { supabase, isConfigured } from "@/lib/supabase";
import { 
  CheckCircle2, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Award, 
  Plus, 
  FileText, 
  CreditCard, 
  Image, 
  ShieldCheck, 
  AlertCircle,
  Zap,
  ArrowRight,
  Lock,
  HelpCircle,
  X,
  MessageSquare,
  Trash2
} from "lucide-react";

interface ChecklistItem {
  id: string;
  label: string;
  desc: string;
  completed: boolean;
  actionPath: string;
  icon: any;
}

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, isSessionLocked, setSessionLocked, verifyCredentials } = useAuth();
  const { focusMode } = useShell();

  const [isOffline, setIsOffline] = useState(false);
  const [syncQueueCount, setSyncQueueCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [helpHubOpen, setHelpHubOpen] = useState(false);

  const seedDemoData = async () => {
    const clinicId = user?.clinic_id || "";
    await db.demo.seed(clinicId);
    alert("Sample clinic dataset successfully loaded! Clinic OS dashboard is now fully populated.");
    window.location.reload();
  };

  const clearDemoData = async () => {
    const clinicId = user?.clinic_id || "";
    await db.demo.clear(clinicId);
    alert("Demo dataset cleared. Clinic OS reverted to fresh empty state.");
    window.location.reload();
  };

  // Access Control Guard logic
  const checkPageAccess = () => {
    if (!user) return true;
    const role = user.role;
    
    // Doctor/Admin has full access to all pages
    if (role === "doctor" || role === "admin") {
      return true;
    }
    
    // Receptionist has access to dashboard, appointments, billing, patients, prescription history, and communication
    if (role === "receptionist") {
      const allowedPages = ["/dashboard", "/appointments", "/billing", "/patients", "/communication", "/prescription"];
      if (allowedPages.includes(pathname)) {
        return true;
      }
      return false;
    }
    
    // Fallback block
    return false;
  };

  const hasAccess = checkPageAccess();

  // Onboarding Demo Mode states
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(true);
  const [checklistProgress, setChecklistProgress] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  // Core checklist parameters
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { id: "add_patient", label: "Add First Patient", desc: "Register a walk-in patient profile", completed: false, actionPath: "/patients", icon: Plus },
    { id: "create_prescription", label: "Create First Prescription", desc: "Draft a drug Rx consultation sheet", completed: false, actionPath: "/consultation", icon: FileText },
    { id: "generate_bill", label: "Generate First Bill", desc: "Generate a CGST/SGST invoice QR", completed: false, actionPath: "/billing", icon: CreditCard },
    { id: "upload_logo", label: "Upload Clinic Logo", desc: "Customize prescription letterhead logo", completed: false, actionPath: "/settings", icon: Image },
    { id: "configure_gst", label: "Configure GST Details", desc: "Add GSTIN parameters to billing", completed: false, actionPath: "/settings", icon: ShieldCheck }
  ]);

  // Dynamic Theme Color Override Hook
  useEffect(() => {
    const applyThemeAccent = () => {
      const accent = localStorage.getItem("aegis_accent_color") || "Teal";
      const root = document.documentElement;
      if (accent === "Emerald") {
        root.style.setProperty("--color-primary", "#10B981");
        root.style.setProperty("--color-secondary", "#14B8A6");
      } else if (accent === "Blue") {
        root.style.setProperty("--color-primary", "#3B82F6");
        root.style.setProperty("--color-secondary", "#0EA5E9");
      } else if (accent === "Violet") {
        root.style.setProperty("--color-primary", "#8B5CF6");
        root.style.setProperty("--color-secondary", "#EC4899");
      } else {
        // Teal (default)
        root.style.setProperty("--color-primary", "#14B8A6");
        root.style.setProperty("--color-secondary", "#0EA5E9");
      }
    };

    applyThemeAccent();
    window.addEventListener("aegis_theme_changed", applyThemeAccent);
    window.addEventListener("aegis_data_synced", applyThemeAccent);

    return () => {
      window.removeEventListener("aegis_theme_changed", applyThemeAccent);
      window.removeEventListener("aegis_data_synced", applyThemeAccent);
    };
  }, []);

  // Hook to activate demo mode via query params or localStorage
  useEffect(() => {
    const clinicId = user?.clinic_id || "";
    const firstTimeKey = clinicId ? `aegis_first_time_${clinicId}` : "aegis_first_time";
    const isFirstTimeQuery = searchParams?.get("first_time") === "true";
    const isFirstTimeLocal = localStorage.getItem(firstTimeKey) === "true";

    if (isFirstTimeQuery || isFirstTimeLocal) {
      setIsDemoMode(true);
      if (isFirstTimeQuery) {
        localStorage.setItem(firstTimeKey, "true");
      }
    }
  }, [searchParams, user]);

  // Auth Protection Guard
  useEffect(() => {
    if (!loading && !user && !isDemoMode) {
      router.push("/login");
    }
  }, [user, loading, isDemoMode, router]);

  // Sync checklist state from localStorage
  const syncChecklist = () => {
    if (typeof window === "undefined") return;
    const clinicId = user?.clinic_id || "";
    
    setChecklist(prev => {
      const updated = prev.map(item => {
        const taskKey = clinicId ? `aegis_task_${item.id}_${clinicId}` : `aegis_task_${item.id}`;
        const isCompleted = localStorage.getItem(taskKey) === "true";
        return { ...item, completed: isCompleted };
      });

      // Calculate progress percentage
      const completedCount = updated.filter(i => i.completed).length;
      const percent = Math.round((completedCount / updated.length) * 100);
      setChecklistProgress(percent);

      if (percent === 100 && completedCount > 0) {
        // Trigger completion animation if newly completed
        const celebratedKey = clinicId ? `aegis_celebrated_${clinicId}` : "aegis_celebrated";
        const wasCelebrated = localStorage.getItem(celebratedKey) === "true";
        if (!wasCelebrated) {
          setShowCelebration(true);
          localStorage.setItem(celebratedKey, "true");
        }
      }

      return updated;
    });
  };

  useEffect(() => {
    syncChecklist();

    // Listen to custom window events for real-time updates
    window.addEventListener("checklist_update", syncChecklist);
    return () => {
      window.removeEventListener("checklist_update", syncChecklist);
    };
  }, [user]);

  // Cross-Tab Broadcast Channel Sync
  useEffect(() => {
    if (typeof window === "undefined") return;
    const channel = new BroadcastChannel("aegis_clinic_sync");
    
    const handleBroadcast = (event: MessageEvent) => {
      if (event.data === "aegis_data_synced" || event.data === "sync_queue_updated") {
        window.dispatchEvent(new Event(event.data));
      }
    };
    
    channel.addEventListener("message", handleBroadcast);
    
    const handleLocalSync = () => {
      channel.postMessage("aegis_data_synced");
    };
    const handleLocalQueue = () => {
      channel.postMessage("sync_queue_updated");
    };
    
    window.addEventListener("aegis_data_synced", handleLocalSync);
    window.addEventListener("sync_queue_updated", handleLocalQueue);
    
    return () => {
      channel.removeEventListener("message", handleBroadcast);
      channel.close();
      window.removeEventListener("aegis_data_synced", handleLocalSync);
      window.removeEventListener("sync_queue_updated", handleLocalQueue);
    };
  }, []);

  // Supabase Realtime PG Channel sync
  useEffect(() => {
    if (isConfigured && supabase) {
      const channel = supabase
        .channel("clinic-db-changes")
        .on("postgres_changes", { event: "*", schema: "public" }, (payload) => {
          console.log("Supabase Realtime Change received:", payload);
          window.dispatchEvent(new Event("aegis_data_synced"));
        })
        .subscribe();
      
      return () => {
        if (supabase) {
          supabase.removeChannel(channel);
        }
      };
    }
  }, []);

  // Inactivity session timer hook
  useEffect(() => {
    if (isSessionLocked) return;

    let timeoutId: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      // Timeout threshold: 15 mins by default, 2 mins in demo mode or for testing
      const threshold = isDemoMode ? 120000 : 900000;
      timeoutId = setTimeout(() => {
        setSessionLocked(true);
      }, threshold);
    };

    // User activity listeners
    const events = ["mousemove", "keydown", "mousedown", "touchstart", "scroll"];
    events.forEach(e => window.addEventListener(e, resetTimer));

    resetTimer(); // Start timer

    const handleSimulateLock = () => {
      setSessionLocked(true);
    };
    window.addEventListener("simulate_lock", handleSimulateLock);

    return () => {
      clearTimeout(timeoutId);
      events.forEach(e => window.removeEventListener(e, resetTimer));
      window.removeEventListener("simulate_lock", handleSimulateLock);
    };
  }, [isSessionLocked, setSessionLocked, isDemoMode]);

  // Offline status hook
  useEffect(() => {
    const updateOnlineStatus = () => {
      const isSimulatedOffline = localStorage.getItem("aegis_offline") === "true";
      setIsOffline(!navigator.onLine || isSimulatedOffline);
    };

    updateOnlineStatus();

    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);
    window.addEventListener("aegis_network_change", updateOnlineStatus);

    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
      window.removeEventListener("aegis_network_change", updateOnlineStatus);
    };
  }, []);

  // Offline sync queue checker hook
  useEffect(() => {
    const checkQueue = () => {
      try {
        const clinicId = user?.clinic_id || "";
        const queueKey = clinicId ? `aegis_sync_queue_${clinicId}` : "aegis_sync_queue";
        const queue = JSON.parse(localStorage.getItem(queueKey) || "[]");
        setSyncQueueCount(queue.length);
      } catch {
        setSyncQueueCount(0);
      }
    };

    checkQueue();
    window.addEventListener("sync_queue_updated", checkQueue);
    
    // Periodically poll queue
    const interval = setInterval(checkQueue, 2000);

    return () => {
      window.removeEventListener("sync_queue_updated", checkQueue);
      clearInterval(interval);
    };
  }, [user]);

  // Sync Queue Replayer
  const handleSyncQueue = async () => {
    const clinicId = user?.clinic_id || "";
    setIsSyncing(true);
    // Simulated delay for UX
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const queueKey = clinicId ? `aegis_sync_queue_${clinicId}` : "aegis_sync_queue";
      const queue = JSON.parse(localStorage.getItem(queueKey) || "[]");
      if (queue.length > 0) {
        // Replay all items
        for (const item of queue) {
          if (item.type === "add_patient") {
            const patientsKey = getIsolatedKey("aegis_patients", clinicId);
            const currentPatients = JSON.parse(localStorage.getItem(patientsKey) || "[]");
            const exists = currentPatients.some((p: any) => p.phone === item.data.phone);
            if (!exists) {
              currentPatients.unshift(item.data);
              localStorage.setItem(patientsKey, JSON.stringify(currentPatients));
            }
          } else if (item.type === "create_bill") {
            const billsKey = getIsolatedKey("aegis_bills", clinicId);
            const currentBills = JSON.parse(localStorage.getItem(billsKey) || "[]");
            const exists = currentBills.some((b: any) => 
              b.invoice_no === item.data.invoice_no || 
              b.invoiceNo === item.data.invoice_no || 
              (item.data.id && b.id === item.data.id)
            );
            if (!exists) {
              currentBills.unshift(item.data);
              localStorage.setItem(billsKey, JSON.stringify(currentBills));
            }
          }
        }
        localStorage.setItem(queueKey, "[]");
        window.dispatchEvent(new Event("sync_queue_updated"));
        window.dispatchEvent(new Event("aegis_data_synced"));
      }
    } catch (err) {
      console.error("Offline sync replay failed:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  // Exit demo mode
  const handleExitDemo = () => {
    const clinicId = user?.clinic_id || "";
    setIsDemoMode(false);
    
    const firstTimeKey = clinicId ? `aegis_first_time_${clinicId}` : "aegis_first_time";
    const celebratedKey = clinicId ? `aegis_celebrated_${clinicId}` : "aegis_celebrated";
    localStorage.removeItem(firstTimeKey);
    localStorage.removeItem(celebratedKey);

    // Clear checklist tokens
    checklist.forEach(item => {
      const taskKey = clinicId ? `aegis_task_${item.id}_${clinicId}` : `aegis_task_${item.id}`;
      localStorage.removeItem(taskKey);
    });
    router.push("/dashboard");
  };

  if (loading) {
    return (
      <div className="flex flex-row overflow-hidden h-screen w-screen bg-medical-bg justify-center items-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-[11px] font-bold text-slate-500">Checking auth session...</p>
        </div>
      </div>
    );
  }

  if (!user && !isDemoMode) {
    return null;
  }

  return (
    <div className="flex flex-row overflow-hidden h-screen w-screen bg-medical-bg text-text-main relative">
      <CommandBar />
      {!focusMode && <Sidebar />}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {!focusMode && <Topbar />}
        

        {/* Offline Sync Banner */}
        {(isOffline || syncQueueCount > 0) && (
          <div className={`py-2 px-6 flex items-center justify-between text-[11px] font-bold select-none shrink-0 transition-all duration-200 ${
            isOffline 
              ? "bg-amber-50 text-amber-800 border-b border-amber-200/60" 
              : "bg-emerald-50 text-emerald-800 border-b border-emerald-250/60"
          }`}>
            <div className="flex items-center gap-2">
              <AlertCircle className={`w-4 h-4 ${isOffline ? "text-amber-500 animate-pulse" : "text-emerald-500"}`} />
              <span>
                {isOffline 
                  ? `You are working offline. Write operations will queue. (${syncQueueCount} pending)`
                  : `Online. Ready to sync ${syncQueueCount} pending offline action(s).`
                }
              </span>
            </div>
            <div className="flex items-center gap-3">
              {syncQueueCount > 0 && (
                <button
                  onClick={handleSyncQueue}
                  disabled={isSyncing || isOffline}
                  className={`px-3 py-1 text-[10px] font-extrabold rounded-[8px] shadow-sm transition-all focus:outline-none ${
                    isOffline 
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200" 
                      : "bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-md"
                  }`}
                >
                  {isSyncing ? "Syncing..." : "Sync Now"}
                </button>
              )}
            </div>
          </div>
        )}

        <main className={`flex-1 overflow-y-auto ${focusMode ? "p-4 md:p-6" : "p-6 md:p-8"}`}>
          <div className={`${focusMode ? "max-w-4xl" : "max-w-[1600px]"} mx-auto w-full`}>
            {hasAccess ? children : (
              <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-5 p-6 bg-white border border-slate-200/60 rounded-[24px] glass-card max-w-md mx-auto my-12 animate-in zoom-in-95 duration-200">
                <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 border border-red-100 flex items-center justify-center animate-bounce shadow-sm">
                  <Lock className="w-6.5 h-6.5 stroke-[2.5]" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-[14px] font-black text-slate-800 uppercase tracking-wider">Access Restricted</h3>
                  <p className="text-[12px] text-slate-500 leading-relaxed font-semibold">
                    Your profile role (<span className="capitalize text-primary font-black">{user?.role?.replace("_", " ")}</span>) does not have authorization to access the <b>{pathname.replace("/", "").toUpperCase()}</b> workspace.
                  </p>
                </div>
                <button 
                  onClick={() => router.push("/dashboard")}
                  className="px-5 py-2.5 bg-primary text-white text-[11px] font-bold rounded-[10px] hover:shadow-md hover:bg-primary/95 transition-all focus:outline-none"
                >
                  Return to Dashboard
                </button>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Secure Lock Screen Overlay */}
      {isSessionLocked && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-md w-full p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-primary/10 text-primary border border-primary/20 rounded-full flex items-center justify-center mx-auto shadow-sm animate-pulse">
              <Lock className="w-6.5 h-6.5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-[18px] font-black text-slate-900 leading-none">Session Locked</h3>
              <p className="text-[12px] text-slate-500 mt-2 font-semibold">
                For your clinic's data security, the session was locked due to inactivity.
              </p>
            </div>
            
            {/* Profile info */}
            <div className="bg-slate-50 border border-slate-100 rounded-[16px] p-4 flex items-center gap-3 justify-center">
              <div className="w-10 h-10 rounded-[12px] bg-gradient-to-tr from-primary/15 to-secondary/15 border border-primary/20 flex items-center justify-center font-bold text-primary text-[14px]">
                {user?.name ? user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "SC"}
              </div>
              <div className="text-left">
                <span className="block text-[13px] font-black text-slate-800 leading-tight">
                  {user?.name || "Dr. Connor"}
                </span>
                <span className="block text-[10px] text-slate-400 mt-0.5 font-bold uppercase tracking-wider">
                  {user?.role ? user.role.replace("_", " ") : "Doctor"} • {user?.clinic_name || "Apollo Clinic"}
                </span>
              </div>
            </div>

            {/* Password/PIN Form */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const password = (form.elements.namedItem("password") as HTMLInputElement).value;
                const success = await verifyCredentials(password);
                if (success) {
                  setSessionLocked(false);
                } else {
                  const errEl = document.getElementById("lock-error");
                  if (errEl) {
                    let hint = "doctor123";
                    if (user?.role === "receptionist") hint = "receptionist123";
                    errEl.innerText = `Incorrect PIN or Password. Try '${hint}'.`;
                    errEl.classList.remove("hidden");
                  }
                }
              }}
              className="space-y-4"
            >
              <div className="relative">
                <input
                  name="password"
                  type="password"
                  placeholder="Enter password or PIN..."
                  required
                  className="w-full h-11 px-4 border border-slate-200 rounded-[14px] text-[12px] text-center font-bold tracking-widest placeholder-slate-400 placeholder:tracking-normal focus:outline-none focus:border-primary transition-all text-slate-850"
                  autoFocus
                />
              </div>
              <p id="lock-error" className="text-[10px] text-red-500 font-extrabold hidden"></p>
              <button
                type="submit"
                className="w-full h-11 bg-primary hover:bg-primary/95 text-white text-[12px] font-bold rounded-[14px] shadow-md hover:shadow-lg transition-all focus:outline-none flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Unlock Workspace</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ShellProvider>
      <Suspense fallback={
        <div className="flex flex-row overflow-hidden h-screen w-screen bg-medical-bg justify-center items-center">
          <div className="text-center space-y-4">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
            <p className="text-[11px] font-bold text-slate-500">Loading Clinical Suite Layout...</p>
          </div>
        </div>
      }>
        <DashboardLayoutContent>{children}</DashboardLayoutContent>
      </Suspense>
    </ShellProvider>
  );
}
