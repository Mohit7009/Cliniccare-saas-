"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase, isConfigured } from "@/lib/supabase";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'doctor' | 'receptionist';
  clinic_id: string;
  clinic_name: string;
  specialty?: string;
  registration_no?: string;
  signature_url?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  login: (email: string, password: string, method?: "email" | "phone", phoneNum?: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, name: string, clinicName: string, role: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  switchRole?: (role: 'admin' | 'doctor' | 'receptionist') => void;
  isSessionLocked: boolean;
  setSessionLocked: (locked: boolean) => void;
  verifyCredentials: (password: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USER: UserProfile = {
  id: "00000000-0000-0000-0000-000000000000",
  email: "doctor@apollo.in",
  name: "Dr. Sarah Connor",
  role: "doctor",
  clinic_id: "11111111-1111-1111-1111-111111111111",
  clinic_name: "Apollo Clinic",
  specialty: "MD, Chief Cardiologist",
  registration_no: "KMC Reg No: 89201-B",
  signature_url: "/signature.png"
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSessionLocked, setSessionLocked] = useState(false);

  const verifyCredentials = async (password: string): Promise<boolean> => {
    if (isConfigured && supabase && user) {
      try {
        const { error } = await supabase.auth.signInWithPassword({
          email: user.email,
          password: password
        });
        return !error;
      } catch {
        return false;
      }
    }
    // Fallback for mock mode: enforce role-specific passwords
    if (user) {
      if (user.role === "doctor" || user.role === "admin") {
        return password === "doctor123" || password === "admin123" || password === "1234";
      }
      if (user.role === "receptionist") {
        return password === "receptionist123" || password === "1234";
      }
    }
    return password === "doctor123" || password === "admin123" || password === "receptionist123" || password === "1234";
  };

  // Sync state from Supabase auth or fallback to mock
  useEffect(() => {
    const client = supabase;
    if (!isConfigured || !client) {
      // LocalStorage simulated session check
      const localSession = localStorage.getItem("aegis_session");
      if (localSession) {
        try {
          setUser(JSON.parse(localSession));
        } catch {
          setUser(MOCK_USER);
        }
      } else if (localStorage.getItem("aegis_first_time") === "true") {
        // Auto sign-in mock user during demo onboarding checklist
        setUser(MOCK_USER);
      }
      setLoading(false);
      return;
    }

    // Real Supabase session management
    const checkSession = async () => {
      try {
        const { data: { session } } = await client.auth.getSession();
        if (session?.user) {
          await fetchProfile(session.user.id, session.user.email || "");
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Supabase session fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    const { data: { subscription } } = client.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await fetchProfile(session.user.id, session.user.email || "");
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchProfile = async (uid: string, email: string) => {
    const client = supabase;
    if (!client) return;
    try {
      const { data: profile, error } = await client
        .from("profiles")
        .select(`
          id, 
          name, 
          role, 
          specialty, 
          registration_no, 
          signature_url,
          clinic_id,
          clinics (name)
        `)
        .eq("id", uid)
        .single();

      if (error) throw error;

      if (profile) {
        setUser({
          id: profile.id,
          email,
          name: profile.name,
          role: profile.role as any,
          clinic_id: profile.clinic_id || "",
          clinic_name: (profile as any).clinics?.name || "Apollo Clinic",
          specialty: profile.specialty || undefined,
          registration_no: profile.registration_no || undefined,
          signature_url: profile.signature_url || undefined
        });
      }
    } catch (err) {
      console.error("Error fetching user profile:", err);
    }
  };

  const login = async (email: string, password: string, method: "email" | "phone" = "email", phoneNum?: string) => {
    const client = supabase;
    if (!isConfigured || !client) {
      // Verify mock credentials first
      const isCorrect = await verifyCredentials(password);
      if (method === "email" && !isCorrect) {
        return { success: false, error: "Invalid email or password." };
      }

      // Mock Login Implementation
      const targetUser = { ...MOCK_USER };
      if (method === "phone" && phoneNum) {
        targetUser.email = `phone_${phoneNum.replace(/\D/g, "")}@apollo.in`;
        targetUser.name = "Priya (Receptionist)";
        targetUser.role = "receptionist";
      } else if (email) {
        targetUser.email = email;
        const prefix = email.split("@")[0].toLowerCase();
        if (prefix.includes("admin")) {
          targetUser.name = "Aegis Admin";
          targetUser.role = "admin";
        } else if (prefix.includes("receptionist")) {
          targetUser.name = "Priya (Receptionist)";
          targetUser.role = "receptionist";
        } else {
          targetUser.name = "Dr. Sarah Connor";
          targetUser.role = "doctor";
        }
      }
      setUser(targetUser);
      localStorage.setItem("aegis_session", JSON.stringify(targetUser));
      localStorage.setItem("aegis_first_time", "false");
      return { success: true };
    }

    try {
      if (method === "phone" && phoneNum) {
        // Real OTP logins are prepped, standard is email fallback
        // For standard Supabase setups:
        const { error } = await client.auth.signInWithOtp({
          phone: `+91${phoneNum}`
        });
        if (error) throw error;
        return { success: true };
      }

      const { data, error } = await client.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;
      if (data.user) {
        await fetchProfile(data.user.id, data.user.email || "");
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "Invalid credentials." };
    }
  };

  const signup = async (email: string, password: string, name: string, clinicName: string, role: string) => {
    const client = supabase;
    if (!isConfigured || !client) {
      // Mock Sign up Integration
      const clinicId = "clinic-" + Math.floor(1000 + Math.random() * 9000);
      const newUser: UserProfile = {
        id: "uid-" + Math.floor(1000 + Math.random() * 9000),
        email,
        name,
        role: role as any,
        clinic_id: clinicId,
        clinic_name: clinicName,
        specialty: role === "doctor" ? "General Medicine" : undefined,
        registration_no: role === "doctor" ? "REG-12345" : undefined
      };
      setUser(newUser);
      localStorage.setItem("aegis_session", JSON.stringify(newUser));
      localStorage.setItem("aegis_first_time", "true");
      return { success: true };
    }

    try {
      // 1. Create Clinic Record
      const { data: clinic, error: clinicErr } = await client
        .from("clinics")
        .insert({ name: clinicName })
        .select()
        .single();

      if (clinicErr) throw clinicErr;

      // 2. Sign Up User passing raw metadata for the profile trigger function
      const { data: authData, error: signupErr } = await client.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role,
            clinic_id: clinic.id
          }
        }
      });

      if (signupErr) throw signupErr;

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "An error occurred during signup." };
    }
  };

  const logout = async () => {
    const client = supabase;
    if (isConfigured && client) {
      await client.auth.signOut();
    }
    setUser(null);
    localStorage.removeItem("aegis_session");
    localStorage.removeItem("aegis_first_time");
    localStorage.removeItem("aegis_celebrated");
  };

  const switchRole = (newRole: 'admin' | 'doctor' | 'receptionist') => {
    if (user) {
      const updated = { ...user, role: newRole };
      setUser(updated);
      localStorage.setItem("aegis_session", JSON.stringify(updated));
    } else {
      const updated = { ...MOCK_USER, role: newRole };
      setUser(updated);
      localStorage.setItem("aegis_session", JSON.stringify(updated));
    }
    window.dispatchEvent(new Event("role_changed"));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isConfigured,
        login,
        signup,
        logout,
        switchRole,
        isSessionLocked,
        setSessionLocked,
        verifyCredentials
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
