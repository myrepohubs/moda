import React, { useState } from "react";
import { Search, Bell, User, Globe, Store } from "lucide-react";
import { TRANSLATIONS } from "../data";

interface HeaderProps {
  language: "ES" | "EN";
  setLanguage: (lang: "ES" | "EN") => void;
  onSearch: (query: string) => void;
  activeBranchId: string;
  setActiveBranchId: (id: string) => void;
  dbStatus: string;
  onOpenSql: () => void;
}

export default function Header({
  language,
  setLanguage,
  onSearch,
  activeBranchId,
  setActiveBranchId,
  dbStatus,
  onOpenSql
}: HeaderProps) {
  const t = TRANSLATIONS[language];
  const [searchVal, setSearchVal] = useState("");
  const [showAlerts, setShowAlerts] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchVal(e.target.value);
    onSearch(e.target.value);
  };

  const testAlerts = [
    { id: 1, text: "Esmoquin TX-B-1042 reportado Atrasado", time: "Hace 5m" },
    { id: 2, text: "Pago cargado con éxito para Julian Davenport", time: "Hace 1hr" },
    { id: 3, text: "Gala de Invierno: Nueva reserva agregada", time: "Hace 3hr" }
  ];

  return (
    <header id="top-nav-bar" className="h-20 w-full px-8 bg-white border-b border-outline-variant/60 flex items-center justify-between flex-shrink-0 z-30 shadow-sm transition-all">
      {/* Brand & Store Selector */}
      <div className="flex items-center gap-6">
        <h1 className="font-sans font-bold text-lg text-on-surface tracking-tight uppercase select-none">
          {t.logo}
        </h1>
        <div className="flex items-center gap-2 bg-slate-50 border border-outline-variant rounded-lg px-2.5 py-1.5 shadow-sm transition-all hover:bg-slate-100">
          <Store className="w-4 h-4 text-primary" />
          <select
            value={activeBranchId}
            onChange={(e) => setActiveBranchId(e.target.value)}
            className="bg-transparent border-none text-xs font-bold text-on-surface focus:outline-none cursor-pointer pr-1"
          >
            <option value="manhattan">
              {language === "ES" ? "Sucursal Manhattan" : "Manhattan Store"}
            </option>
            <option value="miami">
              {language === "ES" ? "Sucursal Miami" : "Miami Boutique"}
            </option>
          </select>
        </div>

        {/* Supabase status badge */}
        <div className="flex items-center gap-1.5">
          {dbStatus === "connected" && (
            <button
              onClick={onOpenSql}
              title={language === "ES" ? "Conectado a la base de datos de Supabase. Haga clic para ver detalles." : "Connected to Supabase. Click to view details."}
              className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 rounded-lg px-2.5 py-1.5 text-[10px] font-bold cursor-pointer transition-colors shadow-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Supabase {language === "ES" ? "Activo" : "Online"}</span>
            </button>
          )}
          {dbStatus === "unconfigured" && (
            <button
              onClick={onOpenSql}
              title={language === "ES" ? "Supabase no está configurado. Haga clic para ver cómo configurar." : "Supabase is not configured. Click to see setup guide."}
              className="flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200/80 rounded-lg px-2.5 py-1.5 text-[10px] font-bold cursor-pointer transition-colors shadow-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>Supabase {language === "ES" ? "Configurar" : "Setup Mode"}</span>
            </button>
          )}
          {dbStatus === "missing_tables" && (
            <button
              onClick={onOpenSql}
              title={language === "ES" ? "Conectado pero faltan las tablas. Haga clic para ver el SQL." : "Connected but tables are missing. Click to view SQL."}
              className="flex items-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold cursor-pointer transition-colors shadow-sm animate-bounce"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              <span>{language === "ES" ? "Faltan Tablas (Ejecutar SQL)" : "Create Tables (Run SQL)"}</span>
            </button>
          )}
          {dbStatus === "checking" && (
            <div className="flex items-center gap-1 bg-slate-50 border border-outline-variant/60 rounded-lg px-2.5 py-1.5 text-[10px] font-medium text-slate-500 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-pulse" />
              <span>{language === "ES" ? "Conectando..." : "Checking..."}</span>
            </div>
          )}
          {dbStatus === "error" && (
            <button
              onClick={onOpenSql}
              title={language === "ES" ? "Error al conectar. Haga clic para diagnóstico." : "Database connection error. Click for diagnosis."}
              className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg px-2.5 py-1.5 text-[10px] font-bold cursor-pointer transition-colors shadow-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span>{language === "ES" ? "Error DB" : "DB Error"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Center Search Input */}
      <div className="relative w-1/3 max-w-md hidden sm:block">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          value={searchVal}
          onChange={handleSearchChange}
          placeholder={t.global_search}
          className="w-full pl-10 pr-4 py-2 bg-background border border-outline-variant rounded-lg focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-xs transition-all text-on-surface"
        />
      </div>

      {/* Right Navigation controls */}
      <div className="flex items-center gap-4 text-on-surface-variant text-xs">
        {/* EN / ES Language Toggle */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-outline-variant/40 shadow-inner">
          <button
            onClick={() => setLanguage("EN")}
            className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
              language === "EN"
                ? "bg-white text-primary font-extrabold shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setLanguage("ES")}
            className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
              language === "ES"
                ? "bg-white text-primary font-extrabold shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            ES
          </button>
        </div>

        {/* Notifications Button */}
        <div className="relative">
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className="p-2 text-on-surface-variant hover:text-primary hover:bg-slate-50 rounded-full transition-all cursor-pointer relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-error rounded-full animate-pulse" />
          </button>

          {showAlerts && (
            <div className="absolute right-0 mt-2 w-72 bg-white border border-outline-variant rounded-lg shadow-xl z-50 p-3 animate-fadeIn">
              <h4 className="font-bold text-on-surface mb-2 border-b pb-1 text-xs uppercase tracking-wider">
                System Alerts
              </h4>
              <ul className="space-y-2 text-[11px]">
                {testAlerts.map((alert) => (
                  <li key={alert.id} className="p-2 bg-slate-50 rounded hover:bg-slate-100 transition-colors">
                    <p className="text-on-surface font-medium">{alert.text}</p>
                    <span className="text-[10px] text-on-surface-variant/70">{alert.time}</span>
                  </li>
                ))}
              </ul>
              <button
                className="w-full text-center text-primary font-bold text-[10px] uppercase mt-2 pt-1 border-t hover:underline"
                onClick={() => setShowAlerts(false)}
              >
                Mark all read
              </button>
            </div>
          )}
        </div>

        {/* User Account / Profile visual container */}
        <button className="p-2 text-on-surface-variant hover:text-primary hover:bg-slate-50 rounded-full transition-all cursor-pointer hidden md:flex items-center gap-1">
          <User className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
