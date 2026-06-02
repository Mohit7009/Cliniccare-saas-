"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Check,
  Zap,
  Building,
  Calendar,
  Sparkles,
  Download,
  AlertCircle,
  QrCode,
  ShieldCheck,
  CheckCircle,
  X,
  Plus
} from "lucide-react";

// Mock Invoices
const initialInvoices = [
  { id: "INV-2026-001", date: "May 01, 2026", plan: "Pro Clinic - Monthly", amount: 3538.82, tax: 539.82, status: "Paid" },
  { id: "INV-2026-002", date: "Apr 01, 2026", plan: "Pro Clinic - Monthly", amount: 3538.82, tax: 539.82, status: "Paid" },
  { id: "INV-2026-003", date: "Mar 01, 2026", plan: "Pro Clinic - Monthly", amount: 3538.82, tax: 539.82, status: "Paid" },
];

export default function SubscriptionPage() {
  const [isYearly, setIsYearly] = useState(false);
  const [currentPlan, setCurrentPlan] = useState("Trial"); // Trial, Starter, Pro, Enterprise
  const [trialDaysLeft, setTrialDaysLeft] = useState(6);
  
  // Checkout states
  const [checkoutPlan, setCheckoutPlan] = useState<string | null>(null);
  const [checkoutPrice, setCheckoutPrice] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card">("upi");
  
  // Credit Card Form
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  
  // Animation states
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Invoices List
  const [invoices, setInvoices] = useState(initialInvoices);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleOpenCheckout = (planName: string, price: number) => {
    setCheckoutPlan(planName);
    setCheckoutPrice(price);
    setPaymentSuccess(false);
  };

  const handleSimulatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    setTimeout(() => {
      setIsProcessing(false);
      setPaymentSuccess(true);
      
      setTimeout(() => {
        // Upgrade plan
        setCurrentPlan(checkoutPlan || "Pro");
        setCheckoutPlan(null);
        
        // Add new mock invoice
        const newInv = {
          id: `INV-2026-0${invoices.length + 1}`,
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
          plan: `${checkoutPlan} Clinic - ${isYearly ? "Annual" : "Monthly"}`,
          amount: checkoutPrice,
          tax: Number((checkoutPrice * 0.18).toFixed(2)),
          status: "Paid"
        };
        setInvoices([newInv, ...invoices]);
        
        triggerToast(`Subscription successfully upgraded to ${checkoutPlan} Clinic! Invoice receipts sync log created.`);
      }, 1500);

    }, 2000);
  };

  const handleCancelSubscription = () => {
    if (confirm("Are you sure you want to cancel your Aegis OS clinic subscription? This will suspend automated WhatsApp reminders.")) {
      setCurrentPlan("Trial");
      setTrialDaysLeft(0);
      triggerToast("Subscription set to inactive. Account placed in Trial mode.");
    }
  };

  return (
    <div className="space-y-6 pb-16 relative">
      {/* Toast Notifier */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-4 py-2.5 bg-slate-900 border border-slate-800 text-white text-[12px] font-bold rounded-full shadow-xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-primary" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP CONFIGURATION HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/70 border border-slate-200/50 p-4 rounded-[18px] glass-card">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[14px] bg-slate-100 text-text-sub flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[15px] font-extrabold text-text-main leading-tight font-sans">Subscription & Clinic Billing</h2>
            <span className="text-[10px] text-text-muted font-bold block mt-0.5">Manage subscription plans, checkouts, and download past GST invoices</span>
          </div>
        </div>

        <Link
          href="/dashboard"
          className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-extrabold rounded-[12px] transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>

      {/* ACTIVE SUBSCRIPTION DETAILS */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div>
          <span className="text-[10px] text-text-muted uppercase font-bold tracking-wider block">Current Account Plan</span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[20px] font-black text-slate-900">
              {currentPlan === "Trial" ? "14-Day Free Trial" : `${currentPlan} Clinic Plan`}
            </span>
            <span className={`px-2 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-full ${
              currentPlan === "Trial" ? "bg-amber-100 text-amber-700" : "bg-primary-emerald/10 text-primary-emerald"
            }`}>
              {currentPlan === "Trial" ? "Active Trial" : "Subscribed"}
            </span>
          </div>
        </div>

        <div>
          <span className="text-[10px] text-text-muted uppercase font-bold tracking-wider block">Billing Offset / Status</span>
          <p className="text-[12px] font-bold text-slate-700 mt-1">
            {currentPlan === "Trial" ? (
              trialDaysLeft > 0 ? (
                `Your trial will expire in ${trialDaysLeft} days.`
              ) : (
                "Your free trial has expired. Please choose a plan."
              )
            ) : (
              `Next billing invoice scheduled for ${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })}.`
            )}
          </p>
        </div>

        <div className="flex justify-end gap-2">
          {currentPlan !== "Trial" && (
            <button
              onClick={handleCancelSubscription}
              className="px-4 py-2 border border-red-200 text-red-650 hover:bg-red-50 text-[11px] font-bold rounded-[12px] transition-colors focus:outline-none"
            >
              Cancel Subscription
            </button>
          )}
          <a
            href="#plans-section"
            className="px-4 py-2 bg-primary hover:bg-primary/95 text-white text-[11px] font-bold rounded-[12px] transition-all hover:shadow-md focus:outline-none"
          >
            Upgrade Plan
          </a>
        </div>
      </div>

      {/* SUBSCRIPTION PLAN RESOURCE CONSUMPTION METERS */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-[24px] p-6 space-y-4">
        <h3 className="text-[13px] font-extrabold text-slate-900 uppercase tracking-wider font-sans">Active Resource Consumption Meters</h3>
        <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
          Monitor your active clinical quotas in real-time. Upgrade to unlock larger storage vaults, multi-physician rosters, and unlimited WhatsApp outreach.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {/* Doctor Slots Meter */}
          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-text-main">Physician Roster Slots</span>
              <span className="text-primary">{currentPlan === "Starter" ? "1 / 1 Slot" : `2 / ${currentPlan === "Multi-Doctor" ? "10" : "3"} Slots`}</span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
              <div 
                className="h-full bg-primary transition-all duration-500" 
                style={{ width: currentPlan === "Starter" ? "100%" : `${(2 / (currentPlan === "Multi-Doctor" ? 10 : 3)) * 100}%` }}
              />
            </div>
            <p className="text-[9.5px] text-text-muted font-medium">Add/remove doctor credentials in Settings.</p>
          </div>

          {/* Storage Meter */}
          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-text-main">EHR Document Storage Vault</span>
              <span className="text-primary">
                1.8 GB / {currentPlan === "Starter" ? "2" : currentPlan === "Multi-Doctor" ? "100" : "10"} GB ({currentPlan === "Starter" ? "90%" : currentPlan === "Multi-Doctor" ? "1.8%" : "18%"})
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
              <div 
                className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500" 
                style={{ width: currentPlan === "Starter" ? "90%" : currentPlan === "Multi-Doctor" ? "1.8%" : "18%" }}
              />
            </div>
            <p className="text-[9.5px] text-text-muted font-medium">Includes medical PDFs, diagnostic scans, and digital prescriptions.</p>
          </div>

          {/* WhatsApp SMS volumes */}
          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-text-main">WhatsApp API Dispatch Volume</span>
              <span className="text-primary">
                42 / {currentPlan === "Starter" ? "100" : currentPlan === "Multi-Doctor" ? "5000" : "500"} messages ({currentPlan === "Starter" ? "42%" : currentPlan === "Multi-Doctor" ? "0.8%" : "8.4%"})
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
              <div 
                className="h-full bg-primary transition-all duration-500" 
                style={{ width: currentPlan === "Starter" ? "42%" : currentPlan === "Multi-Doctor" ? "0.8%" : "8.4%" }}
              />
            </div>
            <p className="text-[9.5px] text-text-muted font-medium">Monthly dispatches of token ready alerts & GST payment links.</p>
          </div>
        </div>
      </div>

      {/* PLANS & CARDS SECTION */}
      <div id="plans-section" className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-[9px] text-primary font-black uppercase tracking-widest bg-primary/5 px-2.5 py-1 rounded-full">
            Plan Specifications
          </span>
          <h3 className="text-[18px] font-extrabold text-slate-900 leading-tight">Flexible SaaS Plans Built for Indian Clinics</h3>
          
          {/* Monthly / Yearly Toggle */}
          <div className="flex items-center justify-center gap-2 pt-2">
            <span className={`text-[11px] font-bold ${!isYearly ? "text-slate-900" : "text-slate-400"}`}>Monthly</span>
            <button
              onClick={() => setIsYearly(!isYearly)}
              className="w-10 h-5.5 rounded-full bg-slate-200 border border-slate-300 relative focus:outline-none transition-colors"
            >
              <span className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-primary transition-transform ${
                isYearly ? "left-5" : "left-0.5"
              }`} />
            </button>
            <span className={`text-[11px] font-bold flex items-center gap-1.5 ${isYearly ? "text-slate-900" : "text-slate-400"}`}>
              Yearly <span className="bg-primary-emerald/10 text-primary-emerald text-[9px] px-1.5 py-0.5 rounded-full font-black">Save 20%</span>
            </span>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          
          {/* Starter Plan */}
          <div className="bg-white border border-slate-200 rounded-[24px] p-6 flex flex-col justify-between shadow-sm relative">
            <div>
              <h4 className="text-[13px] font-black text-slate-400 uppercase tracking-wider">Starter Clinic</h4>
              <p className="text-[11px] text-slate-500 mt-1">For single practitioner consulting clinics.</p>

              <div className="my-5">
                <span className="text-[28px] font-black text-slate-900">₹{isYearly ? "1,199" : "1,499"}</span>
                <span className="text-[10.5px] text-text-muted font-bold">/ Month</span>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-5 text-[11px] font-bold text-slate-700">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>1 Doctor Account slot</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Unlimited Demographics Registry</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Appointments scheduling slot</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>CGST/SGST tax invoicing calculator</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400 line-through">
                  <span>Lobby Token Queue Mode</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400 line-through">
                  <span>Auto WhatsApp Rx Dispatch</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleOpenCheckout("Starter", isYearly ? 14388 : 1499)}
              className="mt-6 w-full py-2.5 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 text-[11.5px] font-bold rounded-lg transition-colors focus:outline-none"
            >
              Subscribe Starter
            </button>
          </div>

          {/* Pro Plan */}
          <div className="bg-white border-2 border-primary rounded-[24px] p-6 flex flex-col justify-between shadow-md relative transform md:-translate-y-1">
            <span className="absolute top-3 right-3 bg-primary text-white text-[8px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full">
              Recommended
            </span>
            <div>
              <h4 className="text-[13px] font-black text-primary uppercase tracking-wider">Pro Clinic</h4>
              <p className="text-[11px] text-slate-500 mt-1">For busy OPD clinics, labs, and specialized centers.</p>

              <div className="my-5">
                <span className="text-[28px] font-black text-slate-900">₹{isYearly ? "2,399" : "2,999"}</span>
                <span className="text-[10.5px] text-text-muted font-bold">/ Month</span>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-5 text-[11px] font-bold text-slate-700">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Up to 3 Doctor Roster Slots</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Unlimited Patients Registry</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Live Token Queue lobby displays</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>GST Billing & dynamic UPI QR codes</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>WhatsApp Prescriptions & Invoices</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Automated follow-up reminders</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleOpenCheckout("Pro", isYearly ? 28788 : 2999)}
              className="mt-6 w-full py-2.5 bg-gradient-to-r from-primary to-secondary text-white text-[11.5px] font-bold rounded-lg shadow-md hover:shadow-lg transition-all focus:outline-none"
            >
              Subscribe Pro Clinic
            </button>
          </div>

          {/* Multi-Doctor Enterprise Plan */}
          <div className="bg-white border border-slate-200 rounded-[24px] p-6 flex flex-col justify-between shadow-sm relative">
            <div>
              <h4 className="text-[13px] font-black text-slate-400 uppercase tracking-wider">Multi-Doctor Setup</h4>
              <p className="text-[11px] text-slate-500 mt-1">For hospital networks and diagnostic chains.</p>

              <div className="my-5">
                <span className="text-[28px] font-black text-slate-900">₹{isYearly ? "4,799" : "5,999"}</span>
                <span className="text-[10.5px] text-text-muted font-bold">/ Month</span>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-5 text-[11px] font-bold text-slate-700">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Unlimited Doctor Accounts slots</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Unlimited Lobby Token Queues</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Advanced roles & permissions matrix</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Custom WhatsApp dispatch templates</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span>Dedicated support manager & SLAs</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleOpenCheckout("Multi-Doctor", isYearly ? 57588 : 5999)}
              className="mt-6 w-full py-2.5 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 text-[11.5px] font-bold rounded-lg transition-colors focus:outline-none"
            >
              Subscribe Setup
            </button>
          </div>

        </div>
      </div>

      {/* BILLING HISTORY & INVOICES */}
      <div className="glass-card p-5 rounded-[20px] space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <CreditCard className="w-5 h-5 text-primary" />
          <h3 className="text-[13px] font-extrabold text-slate-900 uppercase tracking-wider">Billing History & GST Invoices</h3>
        </div>

        <div className="overflow-x-auto border border-slate-100 rounded-[16px] bg-white">
          <table className="w-full text-left border-collapse text-[11px] font-bold text-text-sub">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[9.5px] font-black uppercase tracking-wider text-text-muted">
                <th className="px-4 py-3">Invoice ID</th>
                <th className="px-4 py-3">Transaction Date</th>
                <th className="px-4 py-3">Subscription plan</th>
                <th className="px-4 py-3">GST Component (18%)</th>
                <th className="px-4 py-3">Total Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/50">
                  <td className="px-4 py-3 text-slate-900 font-extrabold">{inv.id}</td>
                  <td className="px-4 py-3">{inv.date}</td>
                  <td className="px-4 py-3">{inv.plan}</td>
                  <td className="px-4 py-3">₹{inv.tax.toFixed(2)}</td>
                  <td className="px-4 py-3 text-slate-900 font-black">₹{inv.amount.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 bg-primary-emerald/10 text-primary-emerald text-[9px] rounded-full uppercase">
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => triggerToast(`Downloading PDF slip for ${inv.id}.`)}
                      className="p-1 hover:bg-slate-100 rounded transition-colors focus:outline-none inline-flex items-center justify-center"
                      title="Download PDF Invoice Receipt"
                    >
                      <Download className="w-4 h-4 text-text-sub" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CHECKOUT POPUP / DIALOG CONTAINER */}
      {checkoutPlan && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                <h3 className="text-[14px] font-extrabold text-slate-900">Secure Subscription checkout</h3>
              </div>
              <button 
                onClick={() => setCheckoutPlan(null)}
                className="p-1 hover:bg-slate-200 rounded-lg text-text-muted hover:text-text-sub focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-[11px] font-bold text-text-sub">
              
              {/* Plan Summary */}
              <div className="bg-slate-50 border border-slate-200 rounded-[16px] p-4 flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-text-muted uppercase">Plan selected</span>
                  <h4 className="text-[14px] font-black text-slate-800 leading-tight mt-0.5">{checkoutPlan} Clinic Plan</h4>
                  <span className="text-[9.5px] text-slate-400 font-bold block mt-1">{isYearly ? "Annual Billing cycle" : "Monthly Billing cycle"}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-text-muted uppercase">Grand Total</span>
                  <h3 className="text-[18px] font-black text-primary-emerald leading-tight mt-0.5">₹{checkoutPrice}</h3>
                  <span className="text-[8.5px] text-text-muted font-bold block mt-1">Includes 18% GST (CGST/SGST)</span>
                </div>
              </div>

              {/* Payment methods toggler */}
              <div className="flex bg-slate-100 p-1 border border-slate-200 rounded-[12px] text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("upi")}
                  className={`flex-1 py-2 rounded-[8px] transition-all flex items-center justify-center gap-1.5 focus:outline-none ${
                    paymentMethod === "upi" ? "bg-white text-slate-850 shadow-sm" : "text-slate-500"
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  UPI / GPay / PhonePe
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`flex-1 py-2 rounded-[8px] transition-all flex items-center justify-center gap-1.5 focus:outline-none ${
                    paymentMethod === "card" ? "bg-white text-slate-850 shadow-sm" : "text-slate-500"
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  Credit / Debit Card
                </button>
              </div>

              {/* Payment UI forms */}
              {paymentSuccess ? (
                // Success State Animation replica
                <div className="text-center py-6 space-y-3 animate-in zoom-in-95 duration-200">
                  <div className="w-14 h-14 bg-emerald-50 text-emerald-500 border border-emerald-150 rounded-full flex items-center justify-center mx-auto shadow-inner animate-bounce">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <h4 className="text-[14px] font-black text-slate-800 leading-none">Payment Complete!</h4>
                  <p className="text-[11px] text-slate-450 max-w-[250px] mx-auto leading-relaxed">Your subscription has been updated. Accessing your Aegis OS clinic tools...</p>
                </div>
              ) : paymentMethod === "upi" ? (
                // UPI scan QR mockup
                <div className="space-y-4 text-center py-2 animate-in fade-in duration-200">
                  <div className="w-36 h-36 bg-slate-900 rounded-[20px] mx-auto p-3 flex flex-wrap gap-1 items-center justify-center border border-slate-800 shadow-md">
                    {/* Dummy QR block representation */}
                    <div className="w-10 h-10 bg-white rounded-sm" />
                    <div className="w-10 h-10 bg-white rounded-sm" />
                    <div className="w-10 h-10 bg-white rounded-sm" />
                    <div className="w-10 h-10 bg-white rounded-sm" />
                  </div>
                  <div>
                    <span className="text-[9.5px] text-text-muted uppercase">Scan BHIM UPI QR Code</span>
                    <p className="text-[11.5px] text-slate-700 leading-snug mt-1 max-w-[280px] mx-auto">Open GPay, PhonePe, BHIM or any banking app to scan the generated invoice QR.</p>
                  </div>
                  <button
                    onClick={handleSimulatePayment}
                    disabled={isProcessing}
                    className="w-full h-11 bg-primary hover:bg-primary/95 text-white font-bold text-[12.5px] rounded-[12px] transition-all flex items-center justify-center gap-1.5 focus:outline-none"
                  >
                    {isProcessing ? "Validating transaction..." : "Simulate BHIM UPI Success Payment"}
                  </button>
                </div>
              ) : (
                // Credit Card Input Form
                <form onSubmit={handleSimulatePayment} className="space-y-3 text-left animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <label className="text-[10px] text-text-muted uppercase">Card Number</label>
                    <input
                      type="text"
                      required
                      placeholder="4111 2222 3333 4444"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim())}
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[10px] text-[12px] font-bold focus:outline-none focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">Expiry Date</label>
                      <input
                        type="text"
                        required
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value.replace(/\D/g, "").replace(/(.{2})/, "$1/").slice(0, 5))}
                        className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[10px] text-[12px] font-bold focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-text-muted uppercase">CVV Code</label>
                      <input
                        type="password"
                        required
                        maxLength={3}
                        placeholder="•••"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                        className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-[10px] text-[12px] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="p-2.5 bg-slate-50 border border-slate-150 rounded-[12px] flex items-center gap-2 text-[9.5px] text-slate-500 font-medium">
                    <ShieldCheck className="w-4.5 h-4.5 text-primary flex-shrink-0" />
                    <span>Secure PCI-DSS compliant checkout window. Payments processed by Razorpay.</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full h-11 bg-primary hover:bg-primary/95 text-white font-bold text-[12.5px] rounded-[12px] transition-all flex items-center justify-center gap-1.5 focus:outline-none"
                  >
                    {isProcessing ? "Processing checkouts..." : `Pay ₹${checkoutPrice}.00 Securely`}
                  </button>
                </form>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
