"use client";
import React, { createContext, useContext, useState } from "react";

type ShellContextType = {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  focusMode: boolean;
  setFocusMode: (focus: boolean) => void;
};

const ShellContext = createContext<ShellContextType | undefined>(undefined);

export function ShellProvider({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  return (
    <ShellContext.Provider value={{ sidebarOpen, setSidebarOpen, focusMode, setFocusMode }}>
      {children}
    </ShellContext.Provider>
  );
}

export function useShell() {
  const context = useContext(ShellContext);
  if (!context) {
    throw new Error("useShell must be used within ShellProvider");
  }
  return context;
}
