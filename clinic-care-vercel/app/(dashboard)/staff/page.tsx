"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/db";
import {
  UserCheck,
  Plus,
  Search,
  CheckCircle,
  X,
  ShieldCheck,
  ShieldAlert,
  Edit2,
  Trash2,
  Activity,
  Mail,
  Phone,
  Building,
  RefreshCw,
  Clock,
  Eye,
  AlertTriangle
} from "lucide-react";

export default function StaffPage() {
  const { user } = useAuth();
  
  // Data States
  const [staffList, setStaffList] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);

  // Modal States
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Add/Edit Form States
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formRole, setFormRole] = useState("doctor");
  const [formDept, setFormDept] = useState("Nursing");
  const [formSpecialty, setFormSpecialty] = useState("");
  const [formRegNo, setFormRegNo] = useState("");
  const [formStatus, setFormStatus] = useState("Active");
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);

  const triggerBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 4000);
  };

  const loadData = async () => {
    setIsLoading(true);
    const clinicId = user?.clinic_id || "";
    try {
      const list = await db.profiles.list(clinicId);
      const acts = await db.activities.list(clinicId);
      setStaffList(list);
      setActivities(acts);
      if (list.length > 0) {
        setSelectedStaffId(list[0].id);
      }
    } catch (err) {
      console.error(err);
      triggerBanner("Error retrieving staff directory.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Add staff profile
  const handleAddStaff = async () => {
    if (!formName.trim() || !formEmail.trim()) {
      triggerBanner("Please fill in Name and Email fields.");
      return;
    }
    const clinicId = user?.clinic_id || "";
    const newStaff = {
      name: formName,
      phone: formPhone || "+91 ",
      email: formEmail,
      role: formRole,
      department: formDept,
      specialty: formRole === "doctor" ? formSpecialty || "General Medicine" : undefined,
      registration_no: formRole === "doctor" ? formRegNo || "REG-9921" : undefined,
      status: formStatus
    };

    try {
      await db.profiles.create(clinicId, newStaff);
      triggerBanner(`Successfully added staff member ${formName}.`);
      setAddModalOpen(false);
      
      // Log activity
      await db.activities.create(clinicId, {
        staff_name: user?.name || "Clinic Admin",
        action_type: "Staff Added",
        detail: `Added ${formName} as ${formRole}`
      });

      // Clear Form
      setFormName("");
      setFormPhone("");
      setFormEmail("");
      setFormRole("staff");
      setFormDept("Nursing");
      setFormSpecialty("");
      setFormRegNo("");
      setFormStatus("Active");

      await loadData();
    } catch (err) {
      console.error(err);
      triggerBanner("Error adding staff profile.");
    }
  };

  // Open Edit Dialog
  const openEditModal = (staff: any) => {
    setEditingStaffId(staff.id);
    setFormName(staff.name);
    setFormPhone(staff.phone || "");
    setFormEmail(staff.email || "");
    setFormRole(staff.role);
    setFormDept(staff.department || "Nursing");
    setFormSpecialty(staff.specialty || "");
    setFormRegNo(staff.registration_no || "");
    setFormStatus(staff.status || "Active");
    setEditModalOpen(true);
  };

  // Save edits
  const handleEditStaff = async () => {
    if (!editingStaffId) return;
    const clinicId = user?.clinic_id || "";
    
    const updated = {
      name: formName,
      phone: formPhone,
      email: formEmail,
      role: formRole,
      department: formDept,
      specialty: formRole === "doctor" ? formSpecialty : undefined,
      registration_no: formRole === "doctor" ? formRegNo : undefined,
      status: formStatus
    };

    try {
      await db.profiles.update(clinicId, editingStaffId, updated);
      triggerBanner(`Updated configurations for ${formName}.`);
      setEditModalOpen(false);
      
      // Log activity
      await db.activities.create(clinicId, {
        staff_name: user?.name || "Clinic Admin",
        action_type: "Staff Updated",
        detail: `Updated configurations for ${formName}`
      });

      await loadData();
    } catch (err) {
      console.error(err);
      triggerBanner("Failed to save staff updates.");
    }
  };

  // Toggle active/deactive status directly
  const handleToggleStatus = async (staffId: string, name: string, currentStatus: string) => {
    const nextStatus = currentStatus === "Active" ? "Inactive" : "Active";
    const clinicId = user?.clinic_id || "";
    try {
      await db.profiles.update(clinicId, staffId, { status: nextStatus });
      triggerBanner(`Toggled ${name} status to ${nextStatus}.`);
      
      // Log activity
      await db.activities.create(clinicId, {
        staff_name: user?.name || "Clinic Admin",
        action_type: "Staff Updated",
        detail: `Changed status of ${name} to ${nextStatus}`
      });

      await loadData();
    } catch (err) {
      console.error(err);
      triggerBanner("Toggle status failed.");
    }
  };

  // Precompute selected staff object details
  const selectedStaffObj = useMemo(() => {
    return staffList.find(s => s.id === selectedStaffId) || staffList[0] || null;
  }, [staffList, selectedStaffId]);

  // Filtering staff list
  const filteredStaff = useMemo(() => {
    return staffList.filter(s => {
      const q = searchQuery.toLowerCase().trim();
      return (
        s.name.toLowerCase().includes(q) ||
        (s.email && s.email.toLowerCase().includes(q)) ||
        (s.department && s.department.toLowerCase().includes(q)) ||
        s.role.toLowerCase().includes(q)
      );
    });
  }, [staffList, searchQuery]);

  // Precomputed privileges mapping for visual displays
  const selectedPrivileges = useMemo(() => {
    if (!selectedStaffObj) return [];
    const role = selectedStaffObj.role;

    if (role === "doctor") {
      return [
        { label: "Clinic Billing & GST IN", allowed: true, desc: "Create, view, and refund tax invoices" },
        { label: "Prescription EHR Builder", allowed: true, desc: "Add medicines, symptoms and diagnoses logs" },
        { label: "Configure Core Settings", allowed: true, desc: "Edit logo branding and clinic settings" },
        { label: "Manage Staff Registry", allowed: true, desc: "Add, edit or deactivate clinical profiles" },
        { label: "Delete Patient dossiers", allowed: true, desc: "Remove patient history files permanently" }
      ];
    } else { // receptionist
      return [
        { label: "Clinic Billing & GST IN", allowed: true, desc: "Collect payments, print lobby tickets" },
        { label: "Prescription EHR Builder", allowed: false, desc: "Cannot view/edit doctor diagnostic sheets" },
        { label: "Configure Core Settings", allowed: false, desc: "Settings are completely restricted" },
        { label: "Manage Staff Registry", allowed: false, desc: " Roster editing is disabled" },
        { label: "Delete Patient dossiers", allowed: false, desc: "Cannot delete patient records history" }
      ];
    }
  }, [selectedStaffObj]);

  return (
    <div className="space-y-6 pb-16 relative">
      
      {/* Toast banner notification */}
      {bannerMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-slate-900 border border-slate-800 text-white text-[12.5px] font-bold rounded-full shadow-xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4.5 h-4.5 text-primary" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {/* HEADER ACTION BANNER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/70 border border-slate-200/50 p-5 rounded-[20px] glass-card">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-[14px] bg-primary/10 text-primary flex items-center justify-center">
            <UserCheck className="w-5.5 h-5.5 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-[15.5px] font-extrabold text-text-main leading-tight">Clinic Staff & Roles Registry</h2>
            <span className="text-[10px] text-text-muted font-bold block mt-0.5">Control role privileges, add staff members, and audit actions</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAddModalOpen(true)}
            className="h-9 px-4 bg-primary hover:bg-primary/95 text-white text-[11.5px] font-black rounded-[10px] flex items-center gap-1.5 focus:outline-none shadow-md shadow-primary/10 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Staff Member</span>
          </button>
          <button
            onClick={loadData}
            className="h-9 w-9 bg-white border border-slate-200 hover:bg-slate-50 text-text-sub rounded-[10px] flex items-center justify-center focus:outline-none shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-20 text-center space-y-4 bg-white rounded-[24px] border border-slate-200/50">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-[11.5px] font-bold text-text-muted">Loading staff configurations database...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          
          {/* LEFT 2-COLUMNS: STAFF GRID & ACTIVITY FEED */}
          <div className="xl:col-span-2 space-y-6">
            
            {/* Staff listing grid card */}
            <div className="glass-card p-5 rounded-[24px] bg-white space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <span className="block text-[12.5px] font-black text-text-main uppercase tracking-wider">Active Employees Directory</span>
                <div className="relative w-64">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input
                    type="text"
                    placeholder="Search staff name or role..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-8.5 pl-8.5 pr-3.5 bg-slate-50 border border-slate-200 rounded-[10px] text-[11px] font-bold text-text-main placeholder-slate-400 focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              {/* Staff Table */}
              <div className="overflow-x-auto border border-slate-100 rounded-[16px]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50 text-[9.5px] font-black uppercase tracking-widest text-text-muted">
                      <th className="px-4 py-3">Staff Profile</th>
                      <th className="px-4 py-3">Role Badge</th>
                      <th className="px-4 py-3">Contact Email/Mobile</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150/40 text-[11px] font-bold text-text-sub">
                    {filteredStaff.map((staff) => (
                      <tr 
                        key={staff.id} 
                        onClick={() => setSelectedStaffId(staff.id)}
                        className={`hover:bg-slate-50/60 transition-colors cursor-pointer ${
                          selectedStaffId === staff.id ? "bg-primary/5/10 border-l-[3px] border-primary" : ""
                        }`}
                      >
                        {/* Name and avatar */}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-black text-[11px] border border-primary/20">
                              {staff.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <span className="block text-text-main leading-tight">{staff.name}</span>
                              <span className="block text-[8.5px] text-text-muted mt-0.5">{staff.department || "OPD Triage"}</span>
                            </div>
                          </div>
                        </td>

                        {/* Role Badge */}
                        <td className="px-4 py-3.5">
                          <span className={`px-2.5 py-0.5 rounded text-[9.5px] font-black uppercase tracking-wider ${
                            staff.role === "doctor"
                              ? "bg-primary/10 text-primary border border-primary/15"
                              : "bg-secondary/10 text-secondary border border-secondary/15"
                          }`}>
                            {staff.role === "doctor" ? "Doctor / Admin" : "Receptionist"}
                          </span>
                        </td>

                        {/* Contacts */}
                        <td className="px-4 py-3.5 font-medium text-text-muted">
                          <div className="space-y-0.5 leading-none">
                            <span className="flex items-center gap-1 text-[10px]">
                              <Mail className="w-3.5 h-3.5 text-text-muted" /> {staff.email || "N/A"}
                            </span>
                            <span className="flex items-center gap-1 text-[10px] mt-0.5">
                              <Phone className="w-3.5 h-3.5 text-text-muted" /> {staff.phone || "N/A"}
                            </span>
                          </div>
                        </td>

                        {/* Status Toggle */}
                        <td className="px-4 py-3.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleStatus(staff.id, staff.name, staff.status || "Active");
                            }}
                            className={`px-2 py-0.5 rounded text-[9.5px] font-black uppercase border tracking-wider transition-colors ${
                              staff.status === "Active"
                                ? "bg-success/10 text-success border-success/15 hover:bg-success hover:text-white"
                                : "bg-slate-100 text-text-muted border-slate-200 hover:bg-slate-200"
                            }`}
                          >
                            {staff.status || "Active"}
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => openEditModal(staff)}
                              className="p-1 hover:bg-slate-100 rounded text-text-sub"
                              title="Edit Staff Configurations"
                            >
                              <Edit2 className="w-4 h-4 text-text-muted" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SECTION 6: STAFF ACTIVITY TIMELINE */}
            <div className="glass-card p-5 rounded-[24px] bg-white space-y-4">
              <span className="block text-[12.5px] font-black text-text-main uppercase tracking-wider">Clinical Audit Activity Log</span>
              
              <div className="space-y-4">
                {activities.map((act) => (
                  <div key={act.id} className="flex items-start gap-3.5 text-[11px] font-bold text-text-sub pb-3 border-b border-slate-50 last:border-0 last:pb-0">
                    <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-text-muted flex-shrink-0">
                      <Activity className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-text-main font-black">{act.staff_name}</span>
                        <span className="text-[9px] text-text-muted font-bold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(act.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <p className="font-semibold text-text-sub">
                        <span className="text-primary uppercase text-[9.5px] font-black mr-1.5 px-1.5 py-0.5 bg-primary/5 rounded border border-primary/10">
                          {act.action_type}
                        </span>
                        {act.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: DETAILED PERMISSIONS DETAILS */}
          <div className="xl:col-span-1 space-y-6">
            
            {/* selected profile details */}
            {selectedStaffObj && (
              <div className="glass-card p-5 rounded-[24px] bg-white border border-slate-200/50 space-y-4">
                <span className="block text-[9.5px] text-text-muted font-black uppercase tracking-widest">Active Access Triage Preview</span>
                
                <div className="text-center space-y-2 pb-4 border-b border-slate-150/60">
                  <div className="w-14 h-14 rounded-full bg-primary/10 text-primary border border-primary/25 flex items-center justify-center font-black text-lg mx-auto shadow-inner">
                    {selectedStaffObj.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-[13.5px] font-black text-text-main leading-tight">{selectedStaffObj.name}</h4>
                    <span className="text-[9.5px] text-text-muted font-black uppercase tracking-wider block mt-0.5">{selectedStaffObj.role?.replace("_", " ")}</span>
                  </div>
                </div>

                {/* Privileges cards */}
                <div className="space-y-3">
                  <span className="block text-[9px] text-text-muted font-black uppercase tracking-widest">Role Clearance Status</span>
                  
                  <div className="space-y-2.5">
                    {selectedPrivileges.map((p, idx) => (
                      <div key={idx} className="p-3 bg-slate-50/60 border border-slate-100 rounded-xl flex items-start gap-2.5 text-[10.5px]">
                        {p.allowed ? (
                          <ShieldCheck className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                        ) : (
                          <ShieldAlert className="w-5 h-5 text-danger flex-shrink-0 mt-0.5" />
                        )}
                        <div>
                          <span className="block font-black text-text-main leading-none">{p.label}</span>
                          <span className="block text-[9px] text-text-muted mt-1 leading-tight font-medium">{p.desc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

      {/* ==========================================
          ADD STAFF MODAL
         ========================================== */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-[13px] font-black uppercase text-text-main tracking-wider">Add Clinic Staff Profile</h3>
              <button onClick={() => setAddModalOpen(false)} className="p-1 hover:bg-slate-200 rounded text-text-muted">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4 text-[11px] font-bold text-text-sub">
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted uppercase">Employee Full Name</label>
                <input 
                  type="text" 
                  value={formName} 
                  onChange={(e) => setFormName(e.target.value)} 
                  placeholder="e.g. Nurse Priya, Assistant Rohan"
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted uppercase">Official Email Address</label>
                  <input 
                    type="email" 
                    value={formEmail} 
                    onChange={(e) => setFormEmail(e.target.value)} 
                    placeholder="name@apollo.in"
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted uppercase">Mobile Phone Number</label>
                  <input 
                    type="text" 
                    value={formPhone} 
                    onChange={(e) => setFormPhone(e.target.value)} 
                    placeholder="+91 "
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted uppercase">Access Role Permission</label>
                  <select 
                    value={formRole} 
                    onChange={(e) => setFormRole(e.target.value)} 
                    className="w-full h-10 px-2 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none cursor-pointer"
                  >
                    <option value="doctor">Doctor / Admin</option>
                    <option value="receptionist">Receptionist</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted uppercase">Registry Department</label>
                  <select 
                    value={formDept} 
                    onChange={(e) => setFormDept(e.target.value)} 
                    className="w-full h-10 px-2 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none cursor-pointer"
                  >
                    <option value="OPD">OPD Consultation</option>
                    <option value="Front Desk">Front Desk Triage</option>
                    <option value="Nursing">Nursing Ward</option>
                    <option value="Billing">Billing Accounts</option>
                  </select>
                </div>
              </div>

              {formRole === "doctor" && (
                <div className="grid grid-cols-2 gap-4 pt-1 border-t border-slate-100">
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Medical Specialty</label>
                    <input 
                      type="text" 
                      value={formSpecialty} 
                      onChange={(e) => setFormSpecialty(e.target.value)} 
                      placeholder="e.g. Pediatrics"
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">KMC Reg Number</label>
                    <input 
                      type="text" 
                      value={formRegNo} 
                      onChange={(e) => setFormRegNo(e.target.value)} 
                      placeholder="e.g. REG-8910"
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2">
              <button 
                onClick={() => setAddModalOpen(false)}
                className="px-3.5 h-9 border border-slate-200 text-text-sub rounded-[10px] text-[11px] font-black focus:outline-none"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddStaff}
                className="px-4.5 h-9 bg-primary text-white rounded-[10px] text-[11px] font-black focus:outline-none"
              >
                Save Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          EDIT STAFF MODAL
         ========================================== */}
      {editModalOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-[13px] font-black uppercase text-text-main tracking-wider">Configure Staff Profile</h3>
              <button onClick={() => setEditModalOpen(false)} className="p-1 hover:bg-slate-200 rounded text-text-muted">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4 text-[11px] font-bold text-text-sub">
              <div className="space-y-1">
                <label className="text-[10px] text-text-muted uppercase">Employee Full Name</label>
                <input 
                  type="text" 
                  value={formName} 
                  onChange={(e) => setFormName(e.target.value)} 
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted uppercase">Email Address</label>
                  <input 
                    type="email" 
                    value={formEmail} 
                    onChange={(e) => setFormEmail(e.target.value)} 
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted uppercase">Mobile Number</label>
                  <input 
                    type="text" 
                    value={formPhone} 
                    onChange={(e) => setFormPhone(e.target.value)} 
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted uppercase">Role Permission</label>
                  <select 
                    value={formRole} 
                    onChange={(e) => setFormRole(e.target.value)} 
                    className="w-full h-10 px-2 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none cursor-pointer"
                  >
                    <option value="doctor">Doctor / Admin</option>
                    <option value="receptionist">Receptionist</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-text-muted uppercase">Department</label>
                  <select 
                    value={formDept} 
                    onChange={(e) => setFormDept(e.target.value)} 
                    className="w-full h-10 px-2 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none cursor-pointer"
                  >
                    <option value="OPD">OPD Consultation</option>
                    <option value="Front Desk">Front Desk Triage</option>
                    <option value="Nursing">Nursing Ward</option>
                    <option value="Billing">Billing Accounts</option>
                  </select>
                </div>
              </div>

              {formRole === "doctor" && (
                <div className="grid grid-cols-2 gap-4 pt-1 border-t border-slate-100">
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Specialty</label>
                    <input 
                      type="text" 
                      value={formSpecialty} 
                      onChange={(e) => setFormSpecialty(e.target.value)} 
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Reg Number</label>
                    <input 
                      type="text" 
                      value={formRegNo} 
                      onChange={(e) => setFormRegNo(e.target.value)} 
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[12px] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-2">
              <button 
                onClick={() => setEditModalOpen(false)}
                className="px-3.5 h-9 border border-slate-200 text-text-sub rounded-[10px] text-[11px] font-black focus:outline-none"
              >
                Cancel
              </button>
              <button 
                onClick={handleEditStaff}
                className="px-4.5 h-9 bg-primary text-white rounded-[10px] text-[11px] font-black focus:outline-none"
              >
                Save Updates
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
