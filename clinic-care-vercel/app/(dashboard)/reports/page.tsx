"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/db";
import { generatePDFFromElement, printElement } from "@/lib/pdfHelper";
import {
  FileText,
  Upload,
  Search,
  Plus,
  Printer,
  Download,
  MessageSquare,
  X,
  CheckCircle,
  Eye,
  AlertCircle,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Trash2
} from "lucide-react";

// Fallback Mock Patients List in case empty or database not fully loaded yet
const initialPatientRegistry = [
  { id: "PT-4829", name: "Aarav Sharma", phone: "+91 98765 43210" },
  { id: "PT-9021", name: "Priyanshi Sen", phone: "+91 99123 45678" },
  { id: "PT-7718", name: "Rajesh Patel", phone: "+91 97890 12345" },
  { id: "PT-1038", name: "Anjali Gupta", phone: "+91 96543 21098" }
];

export default function ReportsPage() {
  const { user } = useAuth();
  const clinicId = user?.clinic_id || "";

  const [documents, setDocuments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const deleteSubmittingRef = useRef(false);
  const uploadSubmittingRef = useRef(false);
  const shareSubmittingRef = useRef(false);
  const reviewSubmittingRef = useRef(false);

  useEffect(() => {
    const firstTimeKey = clinicId ? `aegis_first_time_${clinicId}` : "aegis_first_time";
    const firstTime = localStorage.getItem(firstTimeKey) === "true";
    const logoUploadedKey = clinicId ? `aegis_task_upload_logo_${clinicId}` : "aegis_task_upload_logo";
    const logoUploaded = localStorage.getItem(logoUploadedKey) === "true";
    setIsFirstTime(firstTime);

    const loadData = async () => {
      const reportsList = await db.reports.list(clinicId);
      setDocuments(reportsList);

      const patientsList = await db.patients.list(clinicId);
      setPatients(patientsList);
      if (patientsList.length > 0) {
        setFormPatientId(patientsList[0].patient_id);
      }
    };
    loadData();

    window.addEventListener("aegis_data_synced", loadData);
    return () => {
      window.removeEventListener("aegis_data_synced", loadData);
    };
  }, [user, clinicId]);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Production Hardening states
  const [uploadStatusText, setUploadStatusText] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showDeleteWarning, setShowDeleteWarning] = useState(false);
  const [docToDelete, setDocToDelete] = useState<any | null>(null);

  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState("");
  const [pdfError, setPdfError] = useState<string | null>(null);

  const handleDownloadReportPDF = async (doc: any) => {
    if (!doc) return;
    const formattedPatientName = (doc.patientName || "Patient").replace(/\s+/g, "_");
    const formattedCategory = (doc.category || "Report").replace(/\s+/g, "_");
    const filename = `Report-${formattedCategory}-${formattedPatientName}.pdf`;
    setPdfError(null);

    try {
      await generatePDFFromElement("print-report-area", {
        filename,
        onStart: () => {
          setGeneratingPdf(true);
          setPdfProgress("Preparing layout sandbox...");
          triggerBanner("Generating high-resolution Report PDF...");
        },
        onProgress: (step: string) => {
          setPdfProgress(step);
        },
        onSuccess: () => {
          setGeneratingPdf(false);
          setPdfProgress("");
          triggerBanner("Report PDF downloaded successfully!");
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

  // Modals & Upload details toggles
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<any | null>(null);

  // Upload Form states
  const [formPatientId, setFormPatientId] = useState("");
  const [formCategory, setFormCategory] = useState("Lab Report");
  const [formRename, setFormRename] = useState("");
  const [formTag, setFormTag] = useState("Routine");
  const [formFile, setFormFile] = useState<File | null>(null);

  // Simulated upload progress states
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Zoom control multiplier in previewer
  const [zoomScale, setZoomScale] = useState(1);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 4000);
  };

  // Drag and Drop listeners helper
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropFile = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setFormFile(file);
      setFormRename(file.name);
      triggerBanner(`Staged file ${file.name} for upload.`);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setFormFile(file);
      setFormRename(file.name);
      triggerBanner(`Staged file ${file.name} for upload.`);
    }
  };

  const triggerFilePicker = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Simulated upload animation loop
  const handleStartUpload = () => {
    if (!formRename.trim()) {
      triggerBanner("Please enter a valid report filename.");
      return;
    }

    setUploading(true);
    setUploadError(null);
    setUploadProgress(0);
    setUploadStatusText("Compressing scan file (5.4MB -> 1.8MB)...");

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      if (currentProgress >= 100) {
        clearInterval(interval);
        
        // Check if simulated offline is active
        const isOffline = localStorage.getItem("aegis_offline") === "true";
        if (isOffline) {
          setUploadProgress(80);
          setUploadStatusText("Failed to establish secure socket connection.");
          setUploadError("Network connection offline. Upload staged to buffer but failed to sync.");
          triggerBanner("Upload failed: Offline mode active.");
        } else {
          setUploadProgress(100);
          setUploadStatusText("Encryption verified. Saving to EHR...");
          setTimeout(() => {
            finalizeUpload();
          }, 300);
        }
        return;
      }

      setUploadProgress(currentProgress);
      if (currentProgress < 40) {
        setUploadStatusText("Compressing scan file (5.4MB -> 1.8MB)...");
      } else if (currentProgress < 85) {
        setUploadStatusText("Uploading compressed payload to secure EHR vault...");
      } else {
        setUploadStatusText("Finalizing HIPAA-compliant document attachment...");
      }
    }, 150);
  };

  const handleDeleteDocument = async (docId: string) => {
    if (deleteSubmittingRef.current) return;
    deleteSubmittingRef.current = true;
    try {
      await db.reports.delete(clinicId, docId);
      setDocuments(prev => prev.filter(d => d.docId !== docId));
      setShowDeleteWarning(false);
      setDocToDelete(null);
      triggerBanner("Document deleted successfully from EHR registry.");
      window.dispatchEvent(new Event("aegis_data_synced"));
    } catch (err) {
      console.error(err);
      triggerBanner("Failed to delete document.");
    } finally {
      deleteSubmittingRef.current = false;
    }
  };

  const finalizeUpload = async () => {
    if (uploadSubmittingRef.current) return;
    let patient = patients.find(p => p.patient_id === formPatientId || p.id === formPatientId);
    if (!patient) {
      // Check fallback list
      const fallbackPatient = initialPatientRegistry.find(p => p.id === formPatientId);
      if (!fallbackPatient) {
        triggerBanner("No matching patient found.");
        return;
      }
      patient = { patient_id: fallbackPatient.id, name: fallbackPatient.name };
    }

    uploadSubmittingRef.current = true;

    const newId = `DOC-${Math.floor(1000 + Math.random() * 9000)}`;
    const newDoc = {
      docId: newId,
      patientId: patient.patient_id || patient.id,
      patientName: patient.name,
      date: new Date().toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric"
      }) + " • " + new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit", minute: "2-digit"
      }),
      category: formCategory,
      name: formRename,
      tag: formTag,
      size: formFile ? `${(formFile.size / 1024 / 1024).toFixed(1)} MB` : "1.4 MB",
      uploadedBy: user?.name || "OPD Front Desk",
      reviewStatus: "Pending",
      shareStatus: "Pending",
      whatsappStatus: "pending",
      details: {
        parameter: "Attached Lab Parameter Diagnostic",
        value: "Values loaded in file attachment",
        reference: "Check attachment",
        interpretation: "Pending Clinical Doctor review"
      }
    };

    try {
      await db.reports.create(clinicId, newDoc);
      setDocuments([newDoc, ...documents]);
      setUploading(false);
      setUploadProgress(0);
      setUploadModalOpen(false);
      setFormFile(null);
      setFormRename("");

      triggerBanner(`Successfully uploaded & attached ${newDoc.name} to ${patient.name}'s file.`);
      window.dispatchEvent(new Event("aegis_data_synced"));
    } catch (err) {
      console.error(err);
      triggerBanner("Failed to upload report.");
    } finally {
      uploadSubmittingRef.current = false;
    }
  };

  // WhatsApp reminder Dispatch
  const handleWhatsAppShare = async (doc: any) => {
    if (shareSubmittingRef.current) return;
    shareSubmittingRef.current = true;
    try {
      await db.reports.update(clinicId, doc.docId, { shareStatus: "Sent", whatsappStatus: "sent" });
      setDocuments(prev => prev.map(d => d.docId === doc.docId ? { ...d, shareStatus: "Sent", whatsappStatus: "sent" } : d));
      triggerBanner(`WhatsApp diagnostic report link sent to ${doc.patientName} (+91).`);
      window.dispatchEvent(new Event("aegis_data_synced"));

      setTimeout(async () => {
        try {
          await db.reports.update(clinicId, doc.docId, { shareStatus: "Delivered", whatsappStatus: "delivered" });
          setDocuments(prev => prev.map(d => d.docId === doc.docId ? { ...d, shareStatus: "Delivered", whatsappStatus: "delivered" } : d));
          triggerBanner(`WhatsApp confirmation read (double checks) logged.`);
          window.dispatchEvent(new Event("aegis_data_synced"));
        } catch (e) {}
      }, 2500);
    } catch (err) {
      console.error(err);
      triggerBanner("Failed to share report.");
    } finally {
      shareSubmittingRef.current = false;
    }
  };

  // Mark report Reviewed status
  const handleMarkReviewed = async (docId: string) => {
    if (reviewSubmittingRef.current) return;
    reviewSubmittingRef.current = true;
    try {
      await db.reports.update(clinicId, docId, { reviewStatus: "Reviewed" });
      setDocuments(prev => prev.map(d => d.docId === docId ? { ...d, reviewStatus: "Reviewed" } : d));
      triggerBanner(`Document marked as Reviewed (EHR verified).`);
      window.dispatchEvent(new Event("aegis_data_synced"));
    } catch (err) {
      console.error(err);
      triggerBanner("Failed to update review status.");
    } finally {
      reviewSubmittingRef.current = false;
    }
  };

  // Filter Table
  const filteredDocs = documents.filter((doc) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      doc.name.toLowerCase().includes(q) ||
      doc.patientName.toLowerCase().includes(q) ||
      doc.patientId.toLowerCase().includes(q) ||
      doc.category.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeFilter === "All") return true;
    if (activeFilter === "Today") return doc.date.includes("May 27");
    if (activeFilter === "Pending Review") return doc.reviewStatus === "Pending";
    if (activeFilter === "Shared") return doc.shareStatus === "Delivered" || doc.shareStatus === "Sent";
    if (activeFilter === "Lab Reports") return doc.category === "Lab Report" || doc.category === "Blood Test";
    if (activeFilter === "Scans") return doc.category === "X-Ray" || doc.category === "MRI/CT";
    if (activeFilter === "Prescriptions") return doc.category === "Prescription";
    return true;
  });

  return (
    <div className="space-y-6 pb-16 relative">
      {/* Toast banner notifier */}
      {bannerMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-slate-900 border border-slate-800 text-white text-[12px] font-bold rounded-full shadow-xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-primary" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {/* Hidden file input staging */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        className="hidden"
        accept=".pdf,.png,.jpg,.jpeg"
      />

      {/* PAGE HEADER */}
      <div className="flex items-center justify-between gap-4 bg-white/70 border border-slate-200/50 p-4 rounded-[18px] glass-card no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-primary/10 text-primary flex items-center justify-center">
            <FileText className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-[15px] font-extrabold text-text-main leading-tight">Patient Diagnostics Vault</h2>
            <span className="text-[10px] text-text-muted font-bold block mt-0.5">Access, upload, and review patient diagnostic documents & reports</span>
          </div>
        </div>
      </div>

      {/* Documents Registry Table Toolbar */}
      <div className="glass-card p-4 rounded-[18px] flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-200/50 shadow-sm no-print">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search report name, patient name, category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-white border border-slate-200 rounded-[12px] text-[12px] text-text-main placeholder-slate-400 focus:outline-none focus:border-primary/80 transition-all shadow-inner"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setUploadModalOpen(true)}
            className="px-4 h-10 bg-primary hover:bg-primary/95 text-white text-[11.5px] font-extrabold rounded-[12px] transition-all flex items-center justify-center gap-1.5 focus:outline-none shadow-md hover:shadow-primary/10"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Attach Document
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-print">
        {["All", "Today", "Pending Review", "Shared", "Lab Reports", "Scans", "Prescriptions"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveFilter(tab)}
            className={`px-3.5 py-1.5 text-[11px] font-extrabold rounded-[10px] border whitespace-nowrap focus:outline-none transition-all ${
              activeFilter === tab
                ? "bg-primary/10 border-primary/20 text-primary"
                : "bg-white border-slate-200 text-text-sub hover:border-slate-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Document table list */}
      {documents.length === 0 ? (
        <div className="glass-card rounded-[20px] p-8 text-center border border-slate-200/50 shadow-sm flex flex-col items-center justify-center min-h-[350px] space-y-4 no-print">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <svg className="w-8 h-8 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <div className="max-w-md space-y-1">
            <h3 className="text-[16px] font-black text-slate-800">Pathology Reports Repository Empty</h3>
            <p className="text-[12px] text-slate-500 leading-relaxed font-semibold">
              Upload and attach diagnostic lab PDFs, pathology reports, or doctor referral slips directly to patient profiles.
            </p>
          </div>
          <button
            onClick={() => setUploadModalOpen(true)}
            className="px-5 h-10 bg-primary hover:bg-primary/95 text-white text-[11.5px] font-extrabold rounded-[12px] transition-all hover:shadow-md hover:shadow-primary/10 flex items-center gap-1.5 focus:outline-none"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Attach New Document
          </button>
          <div className="max-w-md border-t border-slate-150/60 pt-3.5 mt-2">
            <span className="text-[10px] text-primary font-bold bg-primary/5 px-2.5 py-1 rounded-full border border-primary/10">
              💡 Onboarding Tip: Doctors can view uploaded reports directly inside the consultation desk to make quick prescriptions.
            </span>
          </div>
        </div>
      ) : (
        <div className="glass-card rounded-[20px] overflow-hidden border border-slate-200/50 shadow-sm no-print">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[9.5px] font-black uppercase tracking-widest text-text-muted">
                  <th className="px-6 py-4">Upload Date / ID</th>
                  <th className="px-6 py-4">Attached Patient</th>
                  <th className="px-6 py-4">Report Details</th>
                  <th className="px-6 py-4">Uploaded By</th>
                  <th className="px-6 py-4">Review Status</th>
                  <th className="px-6 py-4">WhatsApp Share</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150/40 text-[11.5px] font-bold text-text-sub">
                {filteredDocs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-text-muted text-[11px]">
                      No files found matching filters or search queries.
                    </td>
                  </tr>
                ) : (
                  filteredDocs.map((doc, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60 transition-colors group">
                      <td className="px-6 py-4">
                        <div>
                          <span className="block text-text-main leading-tight">{doc.date.split(" • ")[0]}</span>
                          <span className="block text-[9.5px] text-text-muted font-bold mt-0.5">{doc.docId}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div>
                          <span className="block text-text-main leading-tight">{doc.patientName}</span>
                          <span className="block text-[9.5px] text-text-muted font-bold mt-0.5">{doc.patientId}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-primary" />
                          <div>
                            <span className="block text-text-main leading-tight truncate max-w-[150px]">{doc.name}</span>
                            <span className="block text-[9px] text-text-muted font-medium mt-0.5">{doc.category} • {doc.size}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-text-muted font-semibold">{doc.uploadedBy}</td>

                      {/* Reviewed Status */}
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider ${
                          doc.reviewStatus === "Reviewed"
                            ? "bg-success/10 text-success border border-success/15"
                            : "bg-warning/10 text-warning border border-warning/15 animate-pulse"
                        }`}>
                          {doc.reviewStatus}
                        </span>
                      </td>

                      {/* WhatsApp share status */}
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider ${
                          doc.shareStatus === "Delivered"
                            ? "bg-success/10 text-success"
                            : doc.shareStatus === "Sent"
                            ? "bg-primary/10 text-primary"
                            : "bg-slate-100 text-text-muted"
                        }`}>
                          {doc.shareStatus === "Pending" ? "Not Shared" : doc.shareStatus}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedDoc(doc);
                              setZoomScale(1);
                              setPreviewOpen(true);
                            }}
                            className="px-2.5 py-1.5 bg-primary/10 hover:bg-primary text-primary hover:text-white rounded-[8px] text-[10.5px] font-black transition-all flex items-center gap-1 focus:outline-none shadow-sm"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </button>
                          
                          {doc.reviewStatus === "Pending" && (
                            <button
                              onClick={() => handleMarkReviewed(doc.docId)}
                              className="px-2 py-1 bg-success text-white rounded-[6px] hover:shadow text-[10px] font-black transition-all focus:outline-none"
                            >
                              Review
                            </button>
                          )}

                          <button
                            onClick={() => handleWhatsAppShare(doc)}
                            className="p-1.5 hover:bg-slate-100 rounded text-text-sub transition-colors focus:outline-none"
                            title="WhatsApp Dispatch"
                          >
                            <MessageSquare className="w-4 h-4 text-success" />
                          </button>

                          <button
                            onClick={() => {
                              setDocToDelete(doc);
                              setShowDeleteWarning(true);
                            }}
                            className="p-1.5 hover:bg-red-50 text-red-550 rounded transition-colors focus:outline-none"
                            title="Delete Document"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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
          DYNAMIC FILE UPLOAD MODAL
         ========================================== */}
      {uploadModalOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-primary" />
                <h3 className="text-[14px] font-extrabold text-text-main">Upload Diagnostic Document</h3>
              </div>
              <button 
                onClick={() => setUploadModalOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drag & Drop uploader sheet */}
            <div className="p-6 space-y-4 text-[11px] font-bold text-text-sub">
              
              {/* Drag Area */}
              <div
                onDragOver={handleDragOver}
                onDrop={handleDropFile}
                onClick={triggerFilePicker}
                className="border-2 border-dashed border-slate-200 hover:border-primary/50 bg-slate-50 hover:bg-primary/5 rounded-[18px] p-6 text-center cursor-pointer transition-all flex flex-col items-center gap-2 group shadow-inner"
              >
                <Upload className="w-8 h-8 text-text-muted group-hover:text-primary transition-colors animate-pulse" />
                <span className="text-[12px] text-text-main block">Drag & Drop report file here</span>
                <span className="text-[10px] text-text-muted font-semibold block">Supports PDF, JPG, PNG up to 10MB</span>
                {formFile && (
                  <span className="mt-2 px-3 py-1 bg-white border border-primary/20 text-primary font-black rounded-full block">
                    Staged: {formFile.name}
                  </span>
                )}
              </div>

              {/* Patient attach selector */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Attach to Patient</label>
                <select
                  value={formPatientId}
                  onChange={(e) => setFormPatientId(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] font-bold text-text-main focus:outline-none focus:bg-white text-text-main"
                >
                  {patients.length > 0 ? (
                    patients.map(p => (
                      <option key={p.patient_id} value={p.patient_id}>{p.name} ({p.patient_id})</option>
                    ))
                  ) : (
                    initialPatientRegistry.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
                    ))
                  )}
                </select>
              </div>

              {/* Grid: type, rename */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] focus:outline-none focus:bg-white text-text-main font-bold"
                  >
                    <option value="Lab Report">Lab Report</option>
                    <option value="Blood Test">Blood Test</option>
                    <option value="Prescription">Prescription</option>
                    <option value="X-Ray">X-Ray</option>
                    <option value="MRI/CT">MRI/CT Scan</option>
                    <option value="Invoice">Invoice</option>
                    <option value="Referral">Referral Slip</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider font-bold">Urgency tag</label>
                  <select
                    value={formTag}
                    onChange={(e) => setFormTag(e.target.value)}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] focus:outline-none focus:bg-white text-text-main font-bold"
                  >
                    <option value="Routine">Routine</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              {/* Rename field */}
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Rename Document</label>
                <input
                  type="text"
                  placeholder="e.g. HbA1c Report"
                  value={formRename}
                  onChange={(e) => setFormRename(e.target.value)}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] text-[12px] text-text-main focus:outline-none focus:bg-white"
                />
              </div>

              {/* Uploading progress bar indicator */}
              {(uploading || uploadError) && (
                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <div className="flex justify-between items-center text-[10.5px] font-bold">
                    <span className={uploadError ? "text-danger" : "text-text-muted"}>
                      {uploadError ? "Upload Interrupted" : uploadStatusText}
                    </span>
                    <span className={uploadError ? "text-danger" : "text-text-muted"}>
                      {uploadProgress}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-105 h-2 rounded-full overflow-hidden flex border border-slate-200/50">
                    <div 
                      className={`h-full transition-all duration-300 ${uploadError ? "bg-danger" : "bg-primary"}`} 
                      style={{ width: `${uploadProgress}%` }} 
                    />
                  </div>
                  {uploadError && (
                    <div className="p-2.5 bg-red-50 border border-red-100 text-danger rounded-lg flex items-start gap-1.5 text-[10px] leading-relaxed font-semibold">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{uploadError}</span>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Footer actions */}
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => {
                  setUploadModalOpen(false);
                  setUploadError(null);
                  setUploading(false);
                }}
                className="px-3.5 h-10 border border-slate-200 hover:bg-slate-100 text-text-sub text-[11px] font-bold rounded-[10px] transition-colors focus:outline-none"
              >
                Cancel
              </button>
              {uploadError ? (
                <button
                  onClick={handleStartUpload}
                  className="px-4 h-10 bg-warning text-white text-[11.5px] font-extrabold rounded-[10px] hover:shadow-md hover:shadow-warning/10 transition-all focus:outline-none flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retry Upload
                </button>
              ) : (
                <button
                  onClick={handleStartUpload}
                  disabled={uploading}
                  className="px-4 h-10 bg-primary text-white text-[11.5px] font-extrabold rounded-[10px] hover:shadow-md hover:shadow-primary/10 transition-all focus:outline-none disabled:opacity-50"
                >
                  {uploading ? "Uploading..." : "Upload & Attach"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          BUILT-IN REPORT PREVIEW SYSTEM MODAL
         ========================================== */}
      {previewOpen && selectedDoc && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Header controls bar */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                <h3 className="text-[13px] font-extrabold text-text-main uppercase tracking-wider truncate max-w-[200px]">
                  {selectedDoc.name}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {/* Zoom tools */}
                <button
                  onClick={() => setZoomScale(prev => Math.min(prev + 0.1, 1.5))}
                  className="p-1 hover:bg-slate-200 rounded text-text-sub focus:outline-none"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoomScale(prev => Math.max(prev - 0.1, 0.7))}
                  className="p-1 hover:bg-slate-200 rounded text-text-sub focus:outline-none"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDownloadReportPDF(selectedDoc)}
                  disabled={generatingPdf}
                  className="p-1 hover:bg-slate-250 rounded text-text-sub focus:outline-none disabled:opacity-50"
                  title="Download File"
                >
                  {generatingPdf ? (
                    <span className="animate-spin text-[10px]">⌛</span>
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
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
                    onClick={() => handleDownloadReportPDF(selectedDoc)}
                    className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-black uppercase focus:outline-none transition-colors"
                  >
                    Retry Download
                  </button>
                  <button 
                    onClick={() => {
                      printElement("print-report-area");
                      setPdfError(null);
                    }}
                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-text-sub rounded text-[10px] font-black uppercase focus:outline-none transition-colors"
                  >
                    Use Alternative Print Path
                  </button>
                </div>
              </div>
            )}

            {/* Document PDF simulated viewing body */}
            <div className="p-8 bg-slate-50/50 flex justify-center items-center min-h-[300px] max-h-[400px] overflow-auto">
              <div 
                id="print-report-area"
                className="bg-white border border-slate-200 p-6 rounded-[16px] shadow-sm max-w-sm w-full transition-transform duration-200 text-[11px] font-bold text-text-sub space-y-4"
                style={{ transform: `scale(${zoomScale})` }}
              >
                
                {/* Simulated Diagnostic report output details */}
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-150">
                  <div>
                    <h4 className="text-[12.5px] font-extrabold text-text-main">Diagnostic Laboratory</h4>
                    <span className="text-[8px] text-text-muted uppercase font-semibold">Apollo Pathology Lab</span>
                  </div>
                  <span className="px-2 py-0.5 bg-danger/10 text-danger text-[9px] rounded font-black font-sans">
                    {selectedDoc.tag} Priority
                  </span>
                </div>

                <div className="space-y-1.5 leading-normal">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Patient Name:</span>
                    <span className="text-text-main">{selectedDoc.patientName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Physician:</span>
                    <span className="text-text-main">{selectedDoc.uploadedBy}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Staged Date:</span>
                    <span className="text-text-main">{selectedDoc.date.split(" • ")[0]}</span>
                  </div>
                </div>

                <div className="border-t border-slate-150 pt-3 space-y-2">
                  <span className="text-[10px] text-text-muted font-black uppercase tracking-wider block">Observed Parameter values</span>
                  
                  <div className="bg-slate-50 p-3 rounded-[12px] border border-slate-100 space-y-1">
                    <div className="flex justify-between text-text-main">
                      <span>{selectedDoc.details.parameter}:</span>
                      <span className="text-primary font-extrabold">{selectedDoc.details.value}</span>
                    </div>
                    <div className="flex justify-between text-[9px] text-text-muted font-medium">
                      <span>Standard Reference range:</span>
                      <span>{selectedDoc.details.reference}</span>
                    </div>
                    <div className="flex justify-between text-[9.5px] text-danger font-extrabold pt-1">
                      <span>Diagnostic check:</span>
                      <span>{selectedDoc.details.interpretation}</span>
                    </div>
                  </div>
                </div>

                <div className="text-center text-[8.5px] text-text-muted font-medium border-t border-slate-200/50 pt-2.5">
                  Secure Syncing Digital Laboratory Signatory Certified
                </div>
              </div>
            </div>

            {/* Modal footer print actions */}
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2 text-[11px] font-bold">
              <button
                onClick={() => {
                  setPreviewOpen(false);
                  setPdfError(null);
                }}
                className="px-3.5 h-9 border border-slate-200 hover:bg-slate-100 text-text-sub text-[10.5px] font-bold rounded-[8px] transition-colors focus:outline-none"
              >
                Close View
              </button>
              
              <button
                onClick={() => handleWhatsAppShare(selectedDoc)}
                className="px-3.5 h-9 bg-white border border-slate-200 text-text-sub text-[10.5px] font-extrabold rounded-[8px] hover:bg-slate-50 transition-colors flex items-center gap-1.5 focus:outline-none shadow-sm"
              >
                <MessageSquare className="w-4 h-4 text-success" />
                WhatsApp Share
              </button>

              <button
                onClick={() => {
                  printElement("print-report-area");
                }}
                className="px-4 h-9 bg-primary text-white text-[10.5px] font-extrabold rounded-[8px] hover:shadow-md hover:shadow-primary/10 transition-all focus:outline-none"
              >
                Print Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Secure Delete Confirmation Dialog Modal */}
      {showDeleteWarning && docToDelete && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4 no-print animate-in fade-in duration-200">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-red-50/50">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-650" />
                <h3 className="text-[14px] font-extrabold text-red-700">Secure Deletion Warning</h3>
              </div>
              <button 
                onClick={() => {
                  setShowDeleteWarning(false);
                  setDocToDelete(null);
                }}
                className="p-1 hover:bg-red-100 rounded-lg text-red-700 focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Warning Details */}
            <div className="p-6 space-y-4 text-[11px] font-bold text-text-sub">
              <div className="p-3 bg-red-50 border border-red-100 text-red-700 rounded-xl space-y-1">
                <p className="text-[12px] font-black">CRITICAL DATA PROTECTION WARNING</p>
                <p className="font-semibold leading-relaxed">
                  You are about to delete <span className="underline font-black">{docToDelete.name}</span> associated with patient <span className="font-black">{docToDelete.patientName}</span>.
                </p>
              </div>

              <p className="text-text-muted leading-relaxed font-semibold">
                To comply with HIPAA guidelines, deletions are permanent and logged in the system audit trail. Make sure this report is no longer required for active medical assessment.
              </p>
            </div>

            {/* Footer actions */}
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2 text-[11px] font-bold">
              <button
                onClick={() => {
                  setShowDeleteWarning(false);
                  setDocToDelete(null);
                }}
                className="px-3.5 h-10 border border-slate-200 hover:bg-slate-100 text-text-sub text-[10.5px] font-bold rounded-[10px] transition-colors focus:outline-none"
              >
                Cancel Deletion
              </button>
              
              <button
                onClick={() => handleDeleteDocument(docToDelete.docId)}
                className="px-4 h-10 bg-red-600 hover:bg-red-700 text-white text-[10.5px] font-extrabold rounded-[10px] hover:shadow-md hover:shadow-red-500/20 transition-all focus:outline-none flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
