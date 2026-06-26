import React, { useState } from "react";
import {
  TrendingUp,
  ShoppingBag,
  Clock,
  LineChart,
  Filter,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Share2,
  Download,
  Printer,
  CheckCircle
} from "lucide-react";
import { TRANSLATIONS } from "../data";
import { AssetPerformanceData } from "../types";

interface FinancesViewProps {
  language: "ES" | "EN";
  performances: AssetPerformanceData[];
}

export default function FinancesView({ language, performances }: FinancesViewProps) {
  const t = TRANSLATIONS[language];
  const [activeRange, setActiveRange] = useState<"7D" | "30D" | "90D">("30D");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);

  // Compute dynamic financial stats
  const totalRevenue = performances.reduce((acc, curr) => acc + curr.totalIncome, 0);
  const totalRentals = performances.reduce((acc, curr) => acc + curr.rentCount, 0);
  const avgOrderValue = totalRentals > 0 ? Math.round(totalRevenue / totalRentals) : 0;
  const pendingPayments = Math.round(totalRevenue * 0.15);
  
  // Dynamic ranges data for SVG area chart lines
  const rangeDatasets = {
    "7D": {
      labels: ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"],
      points: "M0,200 C150,150 300,180 450,110 C600,60 750,120 900,80 L1000,30 L1000,250 L0,250 Z",
      stroke: "M0,200 C150,150 300,180 450,110 C600,60 750,120 900,80 L1000,30",
      circles: [
        { cx: 450, cy: 110, val: "S/ 4,200" },
        { cx: 750, cy: 120, val: "S/ 5,100" },
        { cx: 1000, cy: 30, val: "S/ 9,300" }
      ]
    },
    "30D": {
      labels: ["1 OCT", "10 OCT", "20 OCT", "30 OCT"],
      points: "M0,180 C100,160 200,200 300,140 C400,80 500,120 600,100 C700,80 800,40 900,60 L1000,20 L1000,250 L0,250 Z",
      stroke: "M0,180 C100,160 200,200 300,140 C400,80 500,120 600,100 C700,80 800,40 900,60 L1000,20",
      circles: [
        { cx: 300, cy: 140, val: "S/ 12,400" },
        { cx: 600, cy: 100, val: "S/ 18,200" },
        { cx: 1000, cy: 20, val: "S/ 42,850" }
      ]
    },
    "90D": {
      labels: ["Ago", "Sep", "Oct"],
      points: "M0,150 C150,120 300,190 450,150 C600,120 750,70 900,90 L1000,10 L1000,250 L0,250 Z",
      stroke: "M0,150 C150,120 300,190 450,150 C600,120 750,70 900,90 L1000,10",
      circles: [
        { cx: 450, cy: 150, val: "S/ 34,500" },
        { cx: 750, cy: 70, val: "S/ 82,000" },
        { cx: 1000, cy: 10, val: "S/ 126,100" }
      ]
    }
  };

  const activeDataset = rangeDatasets[activeRange];

  // Filters catalog performances dynamically
  const filteredList = performances.filter((item) => {
    if (filterCategory === "all") return true;
    return item.category.toLowerCase().includes(filterCategory.toLowerCase());
  });

  const triggerExport = () => {
    setIsExporting(true);
    setExportComplete(false);
    setTimeout(() => {
      setExportComplete(true);
      setTimeout(() => {
        setIsExporting(false);
        setExportComplete(false);
      }, 2000);
    }, 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-background animate-fadeIn custom-scrollbar">
      {/* Export Dialog overlay */}
      {isExporting && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl p-6 max-w-sm w-full text-center space-y-4 border border-outline">
            {exportComplete ? (
              <>
                <div className="w-12 h-12 rounded-full bg-success-bg text-success mx-auto flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 animate-pulse" />
                </div>
                <h3 className="font-bold text-on-surface">
                  {language === "ES" ? "¡Descarga de Reporte Lista!" : "Report Export Ready!"}
                </h3>
                <p className="text-xs text-on-surface-variant">
                  {language === "ES"
                    ? "El archivo PDF/CSV se ha descargado de forma satisfactoria en su terminal local."
                    : "Finance ledger summary and utilization spreadsheets formatted. Check downloads folder."}
                </p>
              </>
            ) : (
              <>
                <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
                <h3 className="font-bold text-on-surface">
                  {language === "ES" ? "Generando Reporte..." : "Compiling Data Ledger (API)..."}
                </h3>
                <p className="text-xs text-on-surface-variant">
                  {language === "ES"
                    ? "Espera mientras calculamos márgenes tributarios de Tienda Manhattan..."
                    : "Processing terminal sales logs and historical reservation indexes..."}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Summary Cards Section row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Revenue */}
        <div className="bg-white p-6 rounded-lg border border-outline-variant/60 shadow-sm transition-transform hover:-translate-y-0.5 duration-300">
          <div className="flex justify-between items-start mb-4">
            <span className="text-primary bg-primary/5 p-2.5 rounded-lg">
              <TrendingUp className="w-5 h-5 text-primary" />
            </span>
            <span className="text-[11px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <span>+12%</span>
            </span>
          </div>
          <h3 className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">
            {t.metric_revenue}
          </h3>
          <p className="text-2xl font-bold text-on-surface mt-1">S/ {totalRevenue.toLocaleString("en-US")}</p>
          <p className="text-[10px] text-on-surface-variant/70 italic mt-2">
            {t.metric_revenue_projection}
          </p>
        </div>

        {/* Rental Volume */}
        <div className="bg-white p-6 rounded-lg border border-outline-variant/60 shadow-sm transition-transform hover:-translate-y-0.5 duration-300">
          <div className="flex justify-between items-start mb-4">
            <span className="text-primary bg-primary/5 p-2.5 rounded-lg">
              <ShoppingBag className="w-5 h-5 text-primary" />
            </span>
          </div>
          <h3 className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">
            {t.metric_volume}
          </h3>
          <p className="text-2xl font-bold text-on-surface mt-1">{totalRentals}</p>
          <p className="text-[10px] text-on-surface-variant/70 mt-2">
            {t.metric_volume_desc}
          </p>
        </div>

        {/* Pending Payments */}
        <div className="bg-white p-6 rounded-lg border border-outline-variant/60 shadow-sm transition-transform hover:-translate-y-0.5 duration-300">
          <div className="flex justify-between items-start mb-4">
            <span className="text-amber-600 bg-amber-50 p-2.5 rounded-lg">
              <Clock className="w-5 h-5 text-amber-600" />
            </span>
          </div>
          <h3 className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">
            {t.metric_pending}
          </h3>
          <p className="text-2xl font-bold text-on-surface mt-1">S/ {pendingPayments.toLocaleString("en-US")}</p>
          <p className="text-[10px] text-on-surface-variant/70 mt-2">
            {t.metric_pending_desc}
          </p>
        </div>

        {/* Average Order Value */}
        <div className="bg-white p-6 rounded-lg border border-outline-variant/60 shadow-sm transition-transform hover:-translate-y-0.5 duration-300">
          <div className="flex justify-between items-start mb-4">
            <span className="text-primary bg-primary/5 p-2.5 rounded-lg">
              <LineChart className="w-5 h-5 text-primary" />
            </span>
          </div>
          <h3 className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">
            {t.metric_avg_order}
          </h3>
          <p className="text-2xl font-bold text-on-surface mt-1">S/ {avgOrderValue.toLocaleString("en-US")}</p>
          <p className="text-[10px] text-on-surface-variant/70 mt-2">
            {t.metric_avg_order_desc}
          </p>
        </div>
      </section>

      {/* Middle Grid: Dynamic SVG Area Chart & SVG categories donut */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Trends dynamic chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-lg border border-outline-variant/60 shadow-sm">
          <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
            <div>
              <h3 className="font-sans font-bold text-sm text-on-surface uppercase tracking-wide">
                {t.revenue_trends}
              </h3>
              <p className="text-xs text-on-surface-variant font-medium">
                {language === "ES" ? `Vista de ingresos para rango ${activeRange}` : `Earned margins for ${activeRange} interval`}
              </p>
            </div>
            <div className="flex bg-slate-100 p-1 rounded-full border shadow-inner">
              {(["7D", "30D", "90D"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setActiveRange(r)}
                  className={`px-3-5 py-1 rounded-full text-[10px] font-bold uppercase transition-all whitespace-nowrap cursor-pointer ${
                    activeRange === r
                      ? "bg-primary text-white shadow"
                      : "text-on-surface hover:bg-slate-200"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Clean pure responsive interactive SVG Area representation */}
          <div className="relative h-64 w-full">
            <svg className="w-full h-full" viewBox="0 0 1000 250" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#1D4ED8" stopOpacity="0.12" />
                  <stop offset="95%" stopColor="#1D4ED8" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Help lines */}
              <line x1="0" y1="50" x2="1000" y2="50" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="4" />
              <line x1="0" y1="100" x2="1000" y2="100" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="4" />
              <line x1="0" y1="150" x2="1000" y2="150" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="4" />
              <line x1="0" y1="200" x2="1000" y2="200" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="4" />

              {/* Gradient block path */}
              <path d={activeDataset.points} fill="url(#chartGradient)" className="transition-all duration-700" />

              {/* Stroke path */}
              <path
                d={activeDataset.stroke}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="3.5"
                strokeLinecap="round"
                className="transition-all duration-700"
              />

              {/* Data circles */}
              {activeDataset.circles.map((circle, index) => (
                <g key={index} className="transition-all duration-500 hover:scale-110">
                  <circle
                    cx={circle.cx}
                    cy={circle.cy}
                    r={7}
                    fill="#FFFFFF"
                    stroke="#1D4ED8"
                    strokeWidth="3.5"
                  />
                  <text
                    x={circle.cx}
                    y={circle.cy - 12}
                    textAnchor="middle"
                    fill="#1E293B"
                    fontSize="11"
                    fontWeight="bold"
                    className="select-none pointer-events-none"
                  >
                    {circle.val}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="flex justify-between mt-4 text-[10px] font-bold text-on-surface-variant tracking-wider uppercase px-2 select-none">
            {activeDataset.labels.map((lbl, idx) => (
              <span key={idx}>{lbl}</span>
            ))}
          </div>
        </div>

        {/* Revenue by category donut circular representation */}
        <div className="bg-white p-8 rounded-lg border border-outline-variant/60 shadow-sm flex flex-col justify-between">
          <h3 className="font-sans font-bold text-sm text-on-surface uppercase tracking-wide mb-6">
            {t.category_revenue}
          </h3>

          <div className="relative w-44 h-44 mx-auto mb-6">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              {/* Neutral back circle */}
              <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#F1F5F9" strokeWidth="3" />
              {/* Tuxes - 60% */}
              <circle
                cx="18"
                cy="18"
                r="15.915"
                fill="transparent"
                stroke="#1D4ED8"
                strokeWidth="3.5"
                strokeDasharray="60 40"
                strokeDashoffset="0"
                className="hover:stroke-[4.5] transition-all duration-200"
              />
              {/* Gowns - 30% */}
              <circle
                cx="18"
                cy="18"
                r="15.915"
                fill="transparent"
                stroke="#3B82F6"
                strokeWidth="3.5"
                strokeDasharray="30 70"
                strokeDashoffset="-60"
                className="hover:stroke-[4.5] transition-all duration-200"
              />
              {/* Accessories - 10% */}
              <circle
                cx="18"
                cy="18"
                r="15.915"
                fill="transparent"
                stroke="#93C5FD"
                strokeWidth="3.5"
                strokeDasharray="10 90"
                strokeDashoffset="-90"
                className="hover:stroke-[4.5] transition-all duration-200"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center select-none">
              <span className="text-[9px] font-bold tracking-widest text-on-surface-variant">TOTAL</span>
              <span className="text-xl font-bold text-on-surface mt-0.5">S/ 42,850</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#1D4ED8]" />
                <span className="text-on-surface-variant">
                  {language === "ES" ? "Esmóquines" : "Formal Suits & Tuxedos"}
                </span>
              </div>
              <span className="font-bold text-on-surface">60%</span>
            </div>
            <div className="flex items-center justify-between text-xs font-medium">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#3B82F6]" />
                <span className="text-on-surface-variant">
                  {language === "ES" ? "Vestidos" : "Evening Gouns"}
                </span>
              </div>
              <span className="font-bold text-on-surface">30%</span>
            </div>
            <div className="flex items-center justify-between text-xs font-medium">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#93C5FD]" />
                <span className="text-on-surface-variant">
                  {language === "ES" ? "Accesorios" : "Accessories"}
                </span>
              </div>
              <span className="font-bold text-on-surface">10%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Report Table lists */}
      <section className="bg-white border border-outline-variant/60 rounded-lg shadow-sm overflow-hidden mb-8">
        <div className="p-6 border-b border-outline-variant/60 flex flex-wrap justify-between items-center gap-4">
          <div>
            <h3 className="font-sans font-bold text-sm text-on-surface uppercase tracking-wide">
              {t.asset_performance}
            </h3>
            <p className="text-xs text-on-surface-variant/80 font-medium">
              {t.utilization_desc}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Filter buttons selector */}
            <div className="flex items-center bg-slate-50 border p-1 rounded-lg">
              <button
                onClick={() => setFilterCategory("all")}
                className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition-all ${
                  filterCategory === "all" ? "bg-white shadow text-primary font-bold" : "text-on-surface-variant"
                }`}
              >
                {language === "ES" ? "Todos Assets" : "All"}
              </button>
              <button
                onClick={() => setFilterCategory("esmoquin")}
                className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition-all ${
                  filterCategory === "esmoquin" ? "bg-white shadow text-primary font-bold" : "text-on-surface-variant"
                }`}
              >
                {language === "ES" ? "Sacos" : "Tuxedos"}
              </button>
            </div>

            <button
              onClick={triggerExport}
              className="flex items-center gap-1.5 px-3 py-2 bg-primary hover:bg-primary-hover text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="uppercase tracking-wider">{t.export_report}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[700px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-outline-variant/60">
                <th className="px-8 py-4 font-sans text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                  {t.col_asset}
                </th>
                <th className="px-8 py-4 font-sans text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                  {t.col_category}
                </th>
                <th className="px-8 py-4 font-sans text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                  {t.col_rentals}
                </th>
                <th className="px-8 py-4 font-sans text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                  {t.col_total}
                </th>
                <th className="px-8 py-4 font-sans text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                  {t.col_utilization}
                </th>
                <th className="px-8 py-4 font-sans text-[10px] font-bold text-on-surface-variant uppercase tracking-wider text-right">
                  {t.col_actions}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60 text-xs">
              {filteredList.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded bg-slate-100 border overflow-hidden flex-shrink-0">
                        <img
                          alt={row.name}
                          className="w-full h-full object-cover"
                          src={row.image}
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="font-sans font-bold text-on-surface line-clamp-1">{row.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <span className="px-2 py-0.5 bg-primary/5 text-primary text-[10px] font-bold rounded">
                      {row.category}
                    </span>
                  </td>
                  <td className="px-8 py-4 font-sans font-bold text-on-surface">{row.rentCount}</td>
                  <td className="px-8 py-4 font-sans font-bold text-on-surface">S/ {row.totalIncome.toLocaleString("en-US")}</td>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="bg-primary h-full rounded-full transition-all duration-1000"
                          style={{ width: `${row.utilizationRate}%` }}
                        />
                      </div>
                      <span className="font-bold text-on-surface">{row.utilizationRate}%</span>
                    </div>
                  </td>
                  <td className="px-8 py-4 text-right">
                    <button className="text-on-surface-variant/60 hover:text-primary transition-colors cursor-pointer">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Table footer Pagination controls */}
        <div className="p-4 bg-slate-50/50 border-t border-outline-variant/60 flex justify-between items-center text-xs select-none">
          <span className="text-on-surface-variant/80 font-medium">
            {language === "ES" ? `Mostrando 1-${filteredList.length} de ${performances.length} activos` : `Showing 1-${filteredList.length} of ${performances.length} assets`}
          </span>

          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(1)}
              className="p-1 px-2.5 border border-outline-variant rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-40"
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button className="p-1 px-3 bg-primary text-white border border-primary rounded-lg font-bold">
              1
            </button>
            <button
              onClick={() => setCurrentPage(1)}
              className="p-1 px-2.5 border border-outline-variant rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-40"
              disabled
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
