import React, { useState } from "react";
import { Search, Edit2, ShieldAlert, Award, AlignLeft, Calendar, History, Save, Check, Plus, X } from "lucide-react";
import { TRANSLATIONS } from "../data";
import { Customer } from "../types";

interface ButtonProps {
  variant?: "primary" | "secondary";
  icon?: "plus" | string;
  children?: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

function Button({ variant = "primary", icon, children, className, onClick, disabled, type = "button" }: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`font-sans text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-sm select-none cursor-pointer ${
        variant === "primary"
          ? "bg-primary hover:bg-primary-hover text-white"
          : "bg-white hover:bg-slate-50 text-on-surface border border-outline-variant/60"
      } ${className || ""}`}
    >
      {icon === "plus" && <Plus className="w-3.5 h-3.5 stroke-[2.5]" />}
      {children}
    </button>
  );
}

interface CustomersViewProps {
  language: "ES" | "EN";
  customers: Customer[];
  selectedCustomerId: string;
  setSelectedCustomerId: (id: string) => void;
  onUpdateCustomerSizes: (id: string, chest: string, waist: string, inseam: string, neck: string, preferences: string) => void;
  onStartNewRentalForCustomer: (customer: Customer) => void;
  onAddCustomer: (newCust: {
    name: string;
    email: string;
    phone: string;
    chest: string;
    waist: string;
    inseam: string;
    neck: string;
    preferences: string;
  }) => Promise<{ success: boolean; error?: string }>;
}

export default function CustomersView({
  language,
  customers,
  selectedCustomerId,
  setSelectedCustomerId,
  onUpdateCustomerSizes,
  onStartNewRentalForCustomer,
  onAddCustomer
}: CustomersViewProps) {
  const t = TRANSLATIONS[language];
  const [searchQuery, setSearchQuery] = useState("");
  const [isSavedToast, setIsSavedToast] = useState(false);

  // New Client creation form states
  const [isCreating, setIsCreating] = useState(false);
  const [newNombre, setNewNombre] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newChest, setNewChest] = useState("");
  const [newWaist, setNewWaist] = useState("");
  const [newInseam, setNewInseam] = useState("");
  const [newNeck, setNewNeck] = useState("");
  const [newPrefs, setNewPrefs] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [activeChecklistResults, setActiveChecklistResults] = useState<{
    itemName: string;
    sku: string;
    results: { taskName: string; completed: boolean; timestamp: string; }[];
    notes?: string;
  } | null>(null);

  const activeCustomer = customers.find((c) => c.id === selectedCustomerId) || customers[0];

  // Editable dimensions state
  const [tempChest, setTempChest] = useState(activeCustomer?.chest || "42R");
  const [tempWaist, setTempWaist] = useState(activeCustomer?.waist || "34");
  const [tempInseam, setTempInseam] = useState(activeCustomer?.inseam || "32");
  const [tempNeck, setTempNeck] = useState(activeCustomer?.neck || "16.5");
  const [tempPrefs, setTempPrefs] = useState(activeCustomer?.preferences || "");

  // Update sizes when selected customer changes
  React.useEffect(() => {
    if (activeCustomer) {
      setTempChest(activeCustomer.chest);
      setTempWaist(activeCustomer.waist);
      setTempInseam(activeCustomer.inseam);
      setTempNeck(activeCustomer.neck);
      setTempPrefs(activeCustomer.preferences);
    }
  }, [activeCustomer]);

  // Search filter
  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveSizes = () => {
    if (!activeCustomer) return;
    onUpdateCustomerSizes(activeCustomer.id, tempChest, tempWaist, tempInseam, tempNeck, tempPrefs);
    setIsSavedToast(true);
    setTimeout(() => setIsSavedToast(false), 2000);
  };

  const handleSubmitNewCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNombre.trim()) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await onAddCustomer({
        name: newNombre,
        email: newEmail,
        phone: newPhone,
        chest: newChest || "-",
        waist: newWaist || "-",
        inseam: newInseam || "-",
        neck: newNeck || "-",
        preferences: newPrefs,
      });

      if (res && !res.success) {
        setSubmitError(res.error || "Failed to register customer.");
      } else {
        // Reset states on successful database insertion
        setNewNombre("");
        setNewEmail("");
        setNewPhone("");
        setNewChest("");
        setNewWaist("");
        setNewInseam("");
        setNewNeck("");
        setNewPrefs("");
        setIsCreating(false);
      }
    } catch (err: any) {
      console.error("[Customer Form Error] Submit exception:", err);
      setSubmitError(err.message || String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 p-6 md:p-8 flex gap-6 overflow-hidden h-full animate-fadeIn select-none bg-background">
      {/* Left Column: Customer lists */}
      <section className="w-full md:w-1/3 max-w-[400px] flex flex-col bg-white border border-outline-variant/60 rounded-xl shadow-sm overflow-hidden flex-shrink-0 h-full">
        {/* List Header search block */}
        <div className="p-6 border-b border-outline-variant/60 bg-white z-10 flex-shrink-0">
          <div className="flex justify-between items-center mb-4 gap-2">
            <h1 className="font-sans font-bold text-lg text-on-surface">
              {t.customer_directory}
            </h1>
            <Button variant="primary" icon="plus" onClick={() => setIsCreating(true)}>
              Nuevo Cliente
            </Button>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.search_customers}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-outline-variant rounded-lg font-sans text-xs focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors text-on-surface"
            />
          </div>
        </div>

        {/* List Content scroll */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 flex flex-col gap-2 bg-slate-50/40">
          {filteredCustomers.map((cust) => {
            const isSelected = cust.id === activeCustomer?.id && !isCreating;
            const isGold = cust.tier === "Nivel Oro";
            const isPlatinum = cust.tier === "PLATINO";

            return (
              <button
                key={cust.id}
                onClick={() => {
                  setSelectedCustomerId(cust.id);
                  setIsCreating(false);
                }}
                className={`w-full text-left p-3.5 rounded-xl border flex items-center gap-4 group transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "bg-primary/5 border-primary/50 shadow-sm"
                    : "bg-white hover:bg-slate-50 border-outline-variant/60"
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 border ${
                    isSelected
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-on-surface border-outline-variant/60"
                  }`}
                >
                  {cust.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-sans font-bold text-xs text-on-surface truncate group-hover:text-primary transition-colors">
                      {cust.name}
                    </h3>
                    <span
                      className={`text-[9px] font-bold tracking-wider uppercase ${
                        isGold
                          ? "text-primary"
                          : isPlatinum
                          ? "text-indigo-600"
                          : "text-on-surface-variant"
                      }`}
                    >
                      {cust.tier === "Nivel Oro"
                        ? t.customer_tier_gold
                        : cust.tier === "PLATINO"
                        ? t.customer_tier_platinum
                        : t.customer_tier_member}
                    </span>
                  </div>
                  <p className="font-sans text-[11px] text-on-surface-variant truncate">
                    {cust.phone}
                  </p>
                </div>
              </button>
            );
          })}

          {filteredCustomers.length === 0 && (
            <div className="text-center text-xs text-on-surface-variant/80 py-12">
              {language === "ES" ? "Sin resultados correspondientes" : "No clients match this search query."}
            </div>
          )}
        </div>
      </section>

      {/* Right Column: Customer sizers and past rentals log */}
      <section className="flex-1 hidden md:flex flex-col gap-6 h-full overflow-y-auto custom-scrollbar pr-2">
        {activeCustomer ? (
          <>
            {/* Identity Banner & Loyalty block */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-shrink-0">
              {/* Profile Card */}
              <div className="xl:col-span-2 bg-white border border-outline-variant shadow-sm rounded-xl p-6 flex flex-col justify-between">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg border shadow">
                      {activeCustomer.initials}
                    </div>
                    <div>
                      <h2 className="font-sans text-[15px] font-extrabold text-on-surface leading-tight">
                        {activeCustomer.name}
                      </h2>
                      <p className="font-mono text-[9px] text-on-surface-variant uppercase mt-1 tracking-wider">
                        {t.customer_id}: #{activeCustomer.id}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-auto">
                  <div>
                    <span className="block text-[9px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                      {t.email_label}
                    </span>
                    <span className="font-sans text-xs font-semibold text-on-surface truncate block">
                      {activeCustomer.email}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-on-surface-variant/80 uppercase tracking-wider mb-1.5">
                      {t.phone_label}
                    </span>
                    <span className="font-sans text-xs font-semibold text-on-surface">
                      {activeCustomer.phone}
                    </span>
                  </div>
                </div>
              </div>

              {/* Loyalty Status cards wrapper */}
              <div className="bg-[#1D4ED8] rounded-xl shadow-md p-6 flex flex-col justify-between relative overflow-hidden text-white group">
                <div className="absolute -right-8 -top-8 rotate-12 text-white/5 pointer-events-none group-hover:scale-110 group-hover:rotate-45 transition-transform duration-700">
                  <Award className="w-36 h-36" />
                </div>
                <div className="relative z-10">
                  <span className="text-[10px] uppercase tracking-widest font-extrabold text-indigo-100 block mb-2">
                    {t.loyalty_state}
                  </span>
                  <div className="flex items-baseline gap-1">
                    <h3 className="font-sans text-xl font-extrabold leading-none tracking-tight">
                      {activeCustomer.tier === "Nivel Oro" ? t.customer_tier_gold : activeCustomer.tier}
                    </h3>
                  </div>
                  <p className="text-[11px] mt-2 text-indigo-100/90 font-medium font-sans">
                    {activeCustomer.rentCountToNextTier} {language === "ES" ? "alquileres para Platino" : "rentals to Platinum tier"}
                  </p>
                </div>

                {/* Redirects to Rent Tab setting customer active immediately! */}
                <button
                  onClick={() => onStartNewRentalForCustomer(activeCustomer)}
                  className="mt-6 w-full bg-white hover:bg-slate-100 text-primary font-bold py-3 px-4 rounded-xl shadow-sm text-xs uppercase tracking-wider transition-all cursor-pointer relative z-10"
                >
                  {t.loyalty_cta}
                </button>
              </div>
            </div>

            {/* Sizing measurements profiles & rental history logs */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pb-6 items-start">
              {/* Sizes input profile card (fully live and editable) */}
              <div className="bg-white border border-outline-variant shadow-sm rounded-xl p-6 h-fit">
                <div className="flex justify-between items-center mb-6 border-b border-outline-variant pb-3">
                  <h3 className="font-sans font-bold text-xs text-on-surface uppercase tracking-wider">
                    {t.sizing_profile}
                  </h3>
                  {isSavedToast ? (
                    <span className="text-[10px] text-green-700 font-bold bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-1 animate-fadeIn">
                      <Check className="w-3 h-3 stroke-[3]" /> Saved
                    </span>
                  ) : (
                    <button
                      onClick={handleSaveSizes}
                      className="text-primary hover:text-primary-hover flex items-center gap-1 font-bold text-[10px] uppercase select-none cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Sizes
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                  {/* Chest */}
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                      {t.jacket_label}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={tempChest}
                        onChange={(e) => setTempChest(e.target.value)}
                        className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg shadow-inner py-2 pl-3 pr-8 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-on-surface-variant/70 font-mono">
                        in
                      </span>
                    </div>
                  </div>

                  {/* Waist */}
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                      {t.waist_label}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={tempWaist}
                        onChange={(e) => setTempWaist(e.target.value)}
                        className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg shadow-inner py-2 pl-3 pr-8 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-on-surface-variant/70 font-mono">
                        in
                      </span>
                    </div>
                  </div>

                  {/* Inseam */}
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                      {t.inseam_label}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={tempInseam}
                        onChange={(e) => setTempInseam(e.target.value)}
                        className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg shadow-inner py-2 pl-3 pr-8 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-on-surface-variant/70 font-mono">
                        in
                      </span>
                    </div>
                  </div>

                  {/* Neck */}
                  <div>
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                      {t.neck_label}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={tempNeck}
                        onChange={(e) => setTempNeck(e.target.value)}
                        className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg shadow-inner py-2 pl-3 pr-8 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-on-surface-variant/70 font-mono">
                        in
                      </span>
                    </div>
                  </div>

                  {/* Alterations and fits preferences */}
                  <div className="col-span-2 pt-3 border-t border-outline-variant/50 border-dashed">
                    <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                      {t.fit_preferences}
                    </label>
                    <textarea
                      value={tempPrefs}
                      onChange={(e) => setTempPrefs(e.target.value)}
                      rows={4}
                      className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg shadow-inner p-3 text-xs text-on-surface font-sans focus:border-primary focus:outline-none leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* Past Rentals History logs list wrapper */}
              <div className="bg-white border border-outline-variant shadow-sm rounded-xl flex flex-col h-[400px]">
                <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-slate-50/50 rounded-t-xl flex-shrink-0">
                  <h3 className="font-sans font-bold text-xs text-on-surface uppercase tracking-wide">
                    {t.rental_history}
                  </h3>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                  {activeCustomer.history.length === 0 ? (
                    <div className="p-12 text-center text-xs text-on-surface-variant/80">
                      {language === "ES"
                        ? "Este cliente no registra retornos previos en su historial."
                        : "No historical logged rentals found for this directory profile."}
                    </div>
                  ) : (
                    activeCustomer.history.map((hist) => (
                      <div
                        key={hist.id}
                        className="p-5 border-b border-outline-variant/60 flex gap-4 items-start hover:bg-slate-50/50 transition-colors"
                      >
                        <div className="w-12 h-16 bg-slate-100 rounded-lg border overflow-hidden flex-shrink-0">
                          {hist.image ? (
                            <img
                              alt={hist.itemName}
                              className="w-full h-full object-cover"
                              src={hist.image}
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-full h-full bg-slate-200 flex items-center justify-center text-on-surface-variant">
                              Suit
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1 gap-2">
                            <h4 className="font-sans font-bold text-[12px] text-on-surface truncate">
                              {hist.itemName}
                            </h4>
                            <span className="font-sans text-[8px] tracking-wider bg-slate-100 text-on-surface-variant px-2 py-0.5 rounded-full font-bold flex-shrink-0">
                              {t.status_returned}
                            </span>
                          </div>
                          <p className="font-sans text-[11px] text-on-surface-variant truncate">
                            {language === "ES" ? "Evento" : "Event"}: {hist.event}
                          </p>
                          <div className="flex items-center justify-between mt-1 gap-1">
                            <p className="font-sans text-[10px] text-on-surface-variant/70 font-mono">
                              {hist.dates}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveChecklistResults({
                                  itemName: hist.itemName,
                                  sku: hist.sku,
                                  results: hist.return_checklist_results || [],
                                  notes: hist.return_notes
                                });
                              }}
                              className="text-primary hover:text-primary-hover font-sans text-[10px] font-bold flex items-center gap-1 cursor-pointer hover:underline select-none"
                              title={language === "ES" ? "Ver lista de verificación" : "View return diagnostic checklist"}
                            >
                              <AlignLeft className="w-3.5 h-3.5 shrink-0 text-primary" />
                              <span>{language === "ES" ? "Ver Lista" : "View Checklist"}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-4 border-t border-outline-variant flex justify-center mt-auto flex-shrink-0 bg-white rounded-b-xl">
                  <button className="font-sans text-[10px] font-bold text-primary hover:underline uppercase tracking-wide">
                    {t.view_full_history}
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="mx-auto my-20 text-xs text-on-surface-variant/80">
            {language === "ES" ? "Seleccione un cliente registrado" : "Please select a customer form the directory board."}
          </div>
        )}
      </section>

      {/* Floating Modal Overlay for Registering New Customer */}
      {isCreating && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl border border-outline-variant max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-slate-900 px-6 py-4 text-white flex justify-between items-center flex-shrink-0">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary stroke-[2.5]" />
                <h3 className="font-bold text-xs tracking-wide uppercase font-sans">
                  {language === "ES" ? "Registrar Nuevo Cliente" : "Register New Client"}
                </h3>
              </div>
              <button
                onClick={() => setIsCreating(false)}
                disabled={isSubmitting}
                className="text-white/70 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Scrollable Area */}
            <div className="p-6 overflow-y-auto custom-scrollbar space-y-6 flex-1">
              {submitError && (
                <div id="submit-error-banner" className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg p-3 flex gap-2 items-center">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span className="font-sans font-semibold">{submitError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitNewCustomer} className="space-y-6">
                {/* General Information */}
                <div className="space-y-4">
                  <h3 className="font-sans font-bold text-xs text-primary uppercase tracking-wide">
                    {language === "ES" ? "Información General" : "General Information"}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label id="lbl-fullname" className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                        {language === "ES" ? "Nombre Completo" : "Full Name"} *
                      </label>
                      <input
                        type="text"
                        required
                        disabled={isSubmitting}
                        value={newNombre}
                        onChange={(e) => setNewNombre(e.target.value)}
                        placeholder="e.g. Julian Davenport"
                        className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg py-2 px-3 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label id="lbl-email" className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                        {t.email_label} *
                      </label>
                      <input
                        type="email"
                        required
                        disabled={isSubmitting}
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="e.g. name@example.com"
                        className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg py-2 px-3 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label id="lbl-phone" className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                        {t.phone_label} *
                      </label>
                      <input
                        type="text"
                        required
                        disabled={isSubmitting}
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        placeholder="e.g. +51 987 654 321"
                        className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg py-2 px-3 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>

                {/* Sizing Dimensions Profile */}
                <div className="space-y-4 pt-4 border-t border-outline-variant/50 border-dashed">
                  <h3 className="font-sans font-bold text-xs text-primary uppercase tracking-wide">
                    {t.sizing_profile}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label id="lbl-chest" className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                        {t.jacket_label}
                      </label>
                      <input
                        type="text"
                        disabled={isSubmitting}
                        value={newChest}
                        onChange={(e) => setNewChest(e.target.value)}
                        placeholder="e.g. 42R"
                        className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg py-2 px-3 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label id="lbl-waist" className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                        {t.waist_label}
                      </label>
                      <input
                        type="text"
                        disabled={isSubmitting}
                        value={newWaist}
                        onChange={(e) => setNewWaist(e.target.value)}
                        placeholder="e.g. 34"
                        className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg py-2 px-3 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label id="lbl-inseam" className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                        {t.inseam_label}
                      </label>
                      <input
                        type="text"
                        disabled={isSubmitting}
                        value={newInseam}
                        onChange={(e) => setNewInseam(e.target.value)}
                        placeholder="e.g. 32"
                        className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg py-2 px-3 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label id="lbl-neck" className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                        {t.neck_label}
                      </label>
                      <input
                        type="text"
                        disabled={isSubmitting}
                        value={newNeck}
                        onChange={(e) => setNewNeck(e.target.value)}
                        placeholder="e.g. 16.5"
                        className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg py-2 px-3 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>

                {/* Notes and Preferences */}
                <div className="space-y-4 pt-4 border-t border-outline-variant/50 border-dashed">
                  <label id="lbl-prefs" className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                    {t.fit_preferences}
                  </label>
                  <textarea
                    disabled={isSubmitting}
                    value={newPrefs}
                    onChange={(e) => setNewPrefs(e.target.value)}
                    rows={3}
                    placeholder={language === "ES" ? "Añada cualquier preferencia de alteración, estilo o notas especiales..." : "Add any alteration specifications, style choices, or fitting notes..."}
                    className="w-full bg-slate-50 border border-outline-variant/80 rounded-lg p-3 text-xs text-on-surface font-sans focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary leading-relaxed disabled:opacity-50"
                  />
                </div>

                {/* Footer buttons Inside the Form */}
                <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/60 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsCreating(false)}
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-white hover:bg-slate-50 border border-outline-variant text-[11px] font-bold rounded-lg transition-all text-on-surface cursor-pointer disabled:opacity-50"
                  >
                    {language === "ES" ? "Cancelar" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-[11px] font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed shadow"
                  >
                    {isSubmitting && (
                      <span id="sub-spinner" className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
                    )}
                    <span>{language === "ES" ? "Guardar Cliente" : "Save Client"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Trace Checklist Results Modal Overlay */}
      {activeChecklistResults && (
        <div className="fixed inset-0 bg-slate-950/60 z-[60] flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn" id="checklist-results-modal">
          <div className="bg-white rounded-xl shadow-2xl border border-outline-variant max-w-md w-full overflow-hidden flex flex-col max-h-[80vh]">
            <div className="bg-slate-900 px-5 py-4 text-white flex justify-between items-center flex-shrink-0">
              <div>
                <h3 className="font-bold text-xs tracking-wide uppercase font-sans">
                  {language === "ES" ? "Historial de Lista de Verificación" : "Diagnostic Checkpoint Trace"}
                </h3>
                <p className="font-mono text-[9px] text-slate-300 mt-1 uppercase">
                  SKU: {activeChecklistResults.sku} • {activeChecklistResults.itemName}
                </p>
              </div>
              <button
                onClick={() => setActiveChecklistResults(null)}
                className="text-white/70 hover:text-white hover:bg-white/10 p-1 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar space-y-4">
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                {language === "ES" 
                  ? "Esta es la instantánea capturada en el momento exacto del retorno de la prenda." 
                  : "This is the secure immutable footprint captured during garment diagnostics at return reception."}
              </p>

              <div className="space-y-2.5">
                {activeChecklistResults.results.map((resItem, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-lg flex items-start gap-3 border border-slate-100 font-sans">
                    <div className="mt-0.5 flex-shrink-0">
                      {resItem.completed ? (
                        <span className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                          <Check className="w-3 h-3 text-green-700 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center">
                          <X className="w-3 h-3 text-red-600 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <span className="font-bold text-xs text-slate-800 truncate block">
                          {resItem.taskName}
                        </span>
                        <span className="font-sans text-[9px] text-slate-400 font-semibold whitespace-nowrap">
                          {resItem.completed 
                            ? (language === "ES" ? "LISTO / OK" : "PASSED") 
                            : (language === "ES" ? "FALLÓ / RESTRICCIÓN" : "FAILED")}
                        </span>
                      </div>
                      <p className="font-mono text-[9.5px] text-slate-400 mt-1">
                        {language === "ES" ? "Sincronizado" : "Logged"}: {new Date(resItem.timestamp).toLocaleString(language === "ES" ? "es-ES" : "en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                ))}

                {activeChecklistResults.results.length === 0 && (
                  <div className="p-6 text-center border rounded border-dashed border-slate-200 text-slate-400 text-xs text-on-surface-variant/70 bg-slate-50/50">
                    {language === "ES" 
                      ? "Sin instantánea detallada (Retornado en versión previa)." 
                      : "No snapshot trace found. This item was completed on a legacy version."}
                  </div>
                )}
              </div>

              {/* Return Notes Section */}
              <div className="mt-5 pt-4 border-t border-slate-100">
                <span className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-2 font-sans">
                  {language === "ES" ? "Notas de la Devolución" : "Return Notes"}
                </span>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 font-sans leading-relaxed">
                  {activeChecklistResults.notes && activeChecklistResults.notes.trim() !== "" ? (
                    <p className="whitespace-pre-wrap">{activeChecklistResults.notes}</p>
                  ) : (
                    <span className="text-slate-400 italic font-medium">
                      {language === "ES" ? "Sin observaciones adicionales" : "No additional observations"}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t flex justify-end flex-shrink-0">
              <button
                onClick={() => setActiveChecklistResults(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-sans text-xs font-bold rounded-lg transition-all cursor-pointer shadow-sm"
              >
                {language === "ES" ? "Cerrar Registro" : "Dismiss Trace"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
