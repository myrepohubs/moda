import React, { useState } from "react";
import {
  Search,
  ShoppingCart,
  Calendar,
  Plus,
  Lock,
  Trash2,
  ArrowRight,
  User,
  Tags,
  Check,
  Award,
  Edit2
} from "lucide-react";
import { TRANSLATIONS } from "../data";
import { Customer, InventoryItem } from "../types";

interface RentalsViewProps {
  language: "ES" | "EN";
  customers: Customer[];
  activeCustomer: Customer;
  setActiveCustomer: (customer: Customer) => void;
  inventory: InventoryItem[];
  onConfirmRentalOrder: (items: InventoryItem[], surcharge: number, total: number) => void;
  activeBranchId: string;
}

export default function RentalsView({
  language,
  customers,
  activeCustomer,
  setActiveCustomer,
  inventory,
  onConfirmRentalOrder,
  activeBranchId
}: RentalsViewProps) {
  const t = TRANSLATIONS[language];
  const [activeCategory, setActiveCategory] = useState<"Esmóquines" | "Vestidos de Noche" | "Accesorios" | null>(null);
  const [cart, setCart] = useState<InventoryItem[]>([]);
  const [customSurcharge, setCustomSurcharge] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCustomerSelectorOpen, setIsCustomerSelectorOpen] = useState(false);

  // Date range simulation
  const [dateRange, setDateRange] = useState("12 Oct, 2023 - 15 Oct, 2023");
  const [isChangingDates, setIsChangingDates] = useState(false);

  // Added filter states simulations
  const [sizeFilter, setSizeFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");

  // Performance Optimization: Visible count pagination
  const [visibleCount, setVisibleCount] = useState(50);

  // Reset pagination on filter change
  React.useEffect(() => {
    setVisibleCount(50);
  }, [activeCategory, searchQuery, sizeFilter, colorFilter]);

  // Filter Catalog
  const filteredCatalog = inventory.filter((item) => {
    const matchesCategory = !activeCategory || item.category === activeCategory;
    const matchesQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSize = !sizeFilter || item.size.toLowerCase() === sizeFilter.toLowerCase();
    const matchesColor = !colorFilter || item.name.toLowerCase().includes(colorFilter.toLowerCase());
    return matchesCategory && matchesQuery && matchesSize && matchesColor;
  });

  // Cart operations
  const addToCart = (item: InventoryItem) => {
    if (item.quantity <= 0) return;
    if (cart.find((c) => c.id === item.id)) return;
    setCart([...cart, item]);
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter((c) => c.id !== id));
  };

  const addCustomFee = () => {
    const fee = window.prompt(language === "ES" ? "Añada tarifa por cargo personalizado (S/):" : "Add custom fee amount (S/):", "35.00");
    if (fee) {
      const p = parseFloat(fee);
      if (!isNaN(p)) {
        setCustomSurcharge(p);
      }
    }
  };

  // Dynamic receipt math
  const subtotal = cart.reduce((acc, curr) => acc + curr.price, 0) + customSurcharge;
  const damageWaiver = subtotal > 0 ? parseFloat((subtotal * 0.10).toFixed(2)) : 0; // 10% fee
  const taxes = subtotal > 0 ? parseFloat(((subtotal + damageWaiver) * 0.08).toFixed(2)) : 0; // 8% tax
  const total = parseFloat((subtotal + damageWaiver + taxes).toFixed(2));

  const handleCheckoutSubmit = () => {
    if (cart.length === 0) return;
    onConfirmRentalOrder(cart, customSurcharge, total);
    setCart([]);
    setCustomSurcharge(0);
  };

  return (
    <div className="flex-1 flex overflow-hidden h-full animate-fadeIn select-none bg-background">
      {/* Center Part: Interactive Catalog and categories */}
      <div className="flex-1 flex flex-col min-w-0 p-6 overflow-y-auto custom-scrollbar">
        {/* Banner header and filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 flex-shrink-0">
          <h1 className="font-sans font-bold text-lg text-on-surface">
            {t.new_rental_order}
          </h1>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold mr-2">
              {t.filters_label}
            </span>
            <div className="flex gap-2 flex-wrap">
              {activeCategory && (
                <span className="px-3 py-1 rounded-full border border-primary/20 text-[11px] bg-primary/5 text-primary font-bold flex items-center gap-1.5 shadow-sm">
                  {language === "ES" ? "Categoría" : "Category"}: {
                    activeCategory === "Esmóquines" ? t.category_tuxedos :
                    activeCategory === "Vestidos de Noche" ? t.category_dresses : t.category_accessories
                  }
                  <button onClick={() => setActiveCategory(null)} className="hover:text-red-500 font-bold ml-0.5">×</button>
                </span>
              )}
              {sizeFilter && (
                <span className="px-3 py-1 rounded-full border border-outline-variant text-[11px] bg-white text-on-surface font-semibold flex items-center gap-1.5 shadow-sm">
                  {language === "ES" ? `Talla: ${sizeFilter}` : `Size: ${sizeFilter}`}
                  <button onClick={() => setSizeFilter("")} className="hover:text-red-500 font-bold">×</button>
                </span>
              )}
              {colorFilter && (
                <span className="px-3 py-1 rounded-full border border-outline-variant text-[11px] bg-white text-on-surface font-semibold flex items-center gap-1.5 shadow-sm">
                  {language === "ES" ? `Color: ${colorFilter}` : `Color: ${colorFilter}`}
                  <button onClick={() => setColorFilter("")} className="hover:text-red-500 font-bold">×</button>
                </span>
              )}
              {!activeCategory && !sizeFilter && !colorFilter && (
                <span className="px-3 py-1 rounded-full border border-outline-variant/60 text-[11px] bg-slate-50 text-on-surface-variant font-medium flex items-center gap-1.5">
                  {language === "ES" ? "Todos los artículos" : "All garments"}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Categories Bento grid selection switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 flex-shrink-0 text-xs">
          {/* Category Tuxedos */}
          <button
            onClick={() => setActiveCategory(activeCategory === "Esmóquines" ? null : "Esmóquines")}
            className={`relative h-20 rounded-lg overflow-hidden group border transition-all cursor-pointer text-left ${
              activeCategory === "Esmóquines"
                ? "border-primary ring-1 ring-primary shadow-sm"
                : "border-outline-variant hover:border-primary/50"
            }`}
          >
            <img
              alt="Tuxes Category"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                activeCategory === "Esmóquines" ? "opacity-60" : "opacity-30 grayscale"
              }`}
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAzjuTek9xaXweYtmGR6Daf7sDaBk5a1aOTR3aEopAgvp_dRZaBB8GWapZHlUaT7vOmBuqq7MghhAJH6ryI-aVo6o3K6Id0693pDjdCNoZ9cRnBJMyOJnfb5DrKaZRkNQ-OEVI_e15rY_h_R0i5eVm682HQ0Lv2DAQ9U7cW1yrRWF78PLqnsG6cA_afUey7EKWWD1I4C7FM7WhC53-zpSxxW6tr_-tobjNMC4g-GeefGqfXmDZlNOTxAoUUO0FrpLPr-oDZ13WYrac"
              referrerPolicy="no-referrer"
            />
            <div className={`absolute inset-0 ${activeCategory === "Esmóquines" ? "bg-gradient-to-t from-primary/95 to-primary/40" : "bg-gradient-to-t from-black/80 to-transparent"}`} />
            <div className="absolute inset-x-4 bottom-3 flex flex-col">
              <span className="font-bold text-white uppercase tracking-wider">{t.category_tuxedos}</span>
              <span className="text-[10px] text-white/85">
                {inventory.filter((item) => item.category === "Esmóquines").length} {language === "ES" ? "Artículos" : "Suits"}
              </span>
            </div>
          </button>

          {/* Category Dresses */}
          <button
            onClick={() => setActiveCategory(activeCategory === "Vestidos de Noche" ? null : "Vestidos de Noche")}
            className={`relative h-20 rounded-lg overflow-hidden group border transition-all cursor-pointer text-left ${
              activeCategory === "Vestidos de Noche"
                ? "border-primary ring-1 ring-primary shadow"
                : "border-outline-variant hover:border-primary/50"
            }`}
          >
            <img
              alt="Gowns Category animate"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                activeCategory === "Vestidos de Noche" ? "opacity-60" : "opacity-30 grayscale"
              }`}
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCyadutRwI62aPxvPV52diFKlHxngEu1oDaLC3iAGLjb61Nzi9yZ4W_781OXl1gGYb7UPzgwPNoSJ6o8jBZ5aTIfOuxVEnno82pCFCZQ-be6ImOmDMmAwXyGJepuJa0P-VEQ_duY3tQFAqMvXze7-_MA8gXylVLGtNV1wznIVgtEONaHdqDSix13y8NJwyEraXFJ42R_IvMyg4e5w925uQ6ytc11z6aKGq_tR8KbK8ynUfQchY51BkvA2hXPgKPCYpQ_A2Z8eSggwc"
              referrerPolicy="no-referrer"
            />
            <div className={`absolute inset-0 ${activeCategory === "Vestidos de Noche" ? "bg-gradient-to-t from-primary/95 to-primary/40" : "bg-gradient-to-t from-black/80 to-transparent"}`} />
            <div className="absolute inset-x-4 bottom-3 flex flex-col">
              <span className="font-bold text-white uppercase tracking-wider">{t.category_dresses}</span>
              <span className="text-[10px] text-white/85">
                {inventory.filter((item) => item.category === "Vestidos de Noche").length} {language === "ES" ? "Artículos" : "Models"}
              </span>
            </div>
          </button>

          {/* Category Accessories */}
          <button
            onClick={() => setActiveCategory(activeCategory === "Accesorios" ? null : "Accesorios")}
            className={`relative h-20 rounded-lg overflow-hidden group border transition-all cursor-pointer text-left ${
              activeCategory === "Accesorios"
                ? "border-primary ring-1 ring-primary shadow-sm"
                : "border-outline-variant hover:border-primary/50"
            }`}
          >
            <div className="absolute inset-0 bg-slate-900/5 items-center justify-center flex">
              <Tags className="w-16 h-16 text-slate-800/5 select-none pointer-events-none" />
            </div>
            <div className={`absolute inset-0 ${activeCategory === "Accesorios" ? "bg-gradient-to-t from-primary-hover to-primary/80" : "bg-gradient-to-t from-black/80 to-slate-800/30"}`} />
            <div className="absolute inset-x-4 bottom-3 flex flex-col">
              <span className={`font-bold uppercase tracking-wider text-white`}>{t.category_accessories}</span>
              <span className={`text-[10px] text-white/85`}>
                {inventory.filter((item) => item.category === "Accesorios").length} {language === "ES" ? "Artículos" : "Items"}
              </span>
            </div>
          </button>
        </div>

        {/* Form Search and interactive Select filters */}
        <div className="flex flex-col sm:flex-row gap-2 mb-6 flex-shrink-0">
          <div className="relative flex-grow max-w-sm">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === "ES" ? "Filtrar por nombre o SKU..." : "Filter catalog by name or SKU..."}
              className="w-full pl-10 pr-4 py-2 border border-outline-variant/80 rounded-lg text-xs leading-none text-on-surface bg-white focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Sizing dropdown selector */}
          <select
            value={sizeFilter}
            onChange={(e) => setSizeFilter(e.target.value)}
            className="px-3 py-2 border border-outline-variant/80 rounded-lg text-xs text-on-surface bg-white focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer shadow-sm font-semibold"
          >
            <option value="">{language === "ES" ? "Todas las tallas" : "All sizes"}</option>
            {Array.from(new Set(inventory.map((item) => item.size))).filter(Boolean).map((s) => (
              <option key={s} value={s}>{language === "ES" ? `Talla: ${s}` : `Size: ${s}`}</option>
            ))}
          </select>

          {/* Color dropdown selector */}
          <select
            value={colorFilter}
            onChange={(e) => setColorFilter(e.target.value)}
            className="px-3 py-2 border border-outline-variant/80 rounded-lg text-xs text-on-surface bg-white focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer shadow-sm font-semibold"
          >
            <option value="">{language === "ES" ? "Todos los colores" : "All colors"}</option>
            <option value="Negro">{language === "ES" ? "Negro" : "Black"}</option>
            <option value="Azul">{language === "ES" ? "Azul" : "Blue"}</option>
            <option value="Blanco">{language === "ES" ? "Blanco" : "White"}</option>
            <option value="Esmeralda">{language === "ES" ? "Esmeralda" : "Emerald"}</option>
          </select>
        </div>

        {/* Product Grid section */}
        <div className="flex-1 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredCatalog.slice(0, visibleCount).map((item) => {
              const isAvailable = item.quantity > 0;
              return (
                <div
                  key={item.id}
                  className={`bg-white border rounded-xl overflow-hidden flex flex-col group transition-all duration-300 ${
                    isAvailable
                      ? "border-outline-variant hover:shadow-md hover:-translate-y-0.5"
                      : "border-outline-variant/40 opacity-70"
                  }`}
                >
                  <div className="aspect-square bg-slate-50 relative overflow-hidden border-b">
                    <img
                      alt={item.name}
                      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                        isAvailable ? "" : "grayscale"
                      }`}
                      src={item.image}
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2.5 right-2.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[9px] font-bold border flex items-center gap-1 shadow-sm ${
                          isAvailable
                            ? "bg-emerald-50 text-emerald-800 border-emerald-500/25"
                            : "bg-red-50 text-red-700 border-red-500/25"
                        }`}
                      >
                        {isAvailable 
                          ? t.available_status 
                          : (language === "ES" ? "AGOTADO" : "OUT OF STOCK")}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-on-surface line-clamp-1 group-hover:text-primary transition-colors">
                        {item.name}
                      </h3>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-[10px] text-on-surface-variant font-medium">{item.sku}</p>
                        <p className={`text-[10px] font-bold ${isAvailable ? "text-emerald-700" : "text-red-500"}`}>
                          {isAvailable 
                            ? (language === "ES" ? `${item.quantity} disponibles` : `${item.quantity} available`)
                            : (language === "ES" ? "Agotado" : "Out of stock")}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs font-bold text-on-surface">
                        S/ {item.price.toLocaleString("en-US")}
                      </span>
                      {isAvailable ? (
                        <button
                          onClick={() => addToCart(item)}
                          className="w-8 h-8 rounded-lg bg-primary hover:bg-primary-hover text-white flex items-center justify-center hover:shadow transition-all cursor-pointer"
                        >
                          <Plus className="w-4 h-4 stroke-[3]" />
                        </button>
                      ) : (
                        <span className="w-8 h-8 rounded-lg bg-slate-100 border text-on-surface-variant/50 flex items-center justify-center">
                          <Lock className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredCatalog.length > visibleCount && (
              <div className="col-span-full flex justify-center mt-6">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 50)}
                  className="px-6 py-2.5 bg-white border border-outline-variant text-[11px] text-on-surface font-extrabold uppercase tracking-wider rounded-lg shadow-sm hover:bg-slate-50 hover:shadow transition-all cursor-pointer"
                >
                  {language === "ES" ? `Cargar más prendas (${filteredCatalog.length - visibleCount} restantes)` : `Load more items (${filteredCatalog.length - visibleCount} remaining)`}
                </button>
              </div>
            )}

            {filteredCatalog.length === 0 && (
              <div className="col-span-full border border-outline border-dashed rounded-lg p-12 text-center text-xs text-on-surface-variant/60 bg-white flex flex-col items-center justify-center gap-3">
                <p>
                  {language === "ES" ? "Sin coincidencias en esta categoría con los filtros seleccionados." : "No current matching catalog inventory with active filters."}
                </p>
                {(sizeFilter || colorFilter || searchQuery || activeCategory) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSizeFilter("");
                      setColorFilter("");
                      setSearchQuery("");
                      setActiveCategory(null);
                    }}
                    className="px-4 py-2 border border-primary text-primary hover:bg-primary/5 text-[10px] font-extrabold uppercase tracking-widest rounded-lg transition-all shadow-sm cursor-pointer"
                  >
                    {language === "ES" ? "Mostrar todas las prendas" : "Clear all filters"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Sidebar: Checkout order Summary (static mockup styling) */}
      <aside className="w-80 bg-white border-l border-outline-variant/60 flex flex-col h-full z-10 flex-shrink-0 shadow-[-4px_0_24px_rgba(0,0,0,0.02)]">
        {/* Customer Context selection detail */}
        <div className="p-4 border-b border-outline-variant/60 flex-shrink-0 bg-slate-50/50">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] text-on-surface-variant/80 uppercase tracking-wider font-bold">
              {t.active_client}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[9px] font-extrabold uppercase border border-primary/20">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              {activeBranchId === "manhattan" ? "Manhattan" : "Miami"}
            </span>
          </div>
          <div className="flex items-center gap-3 relative">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shadow-inner">
               <User className="w-4.5 h-4.5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-on-surface truncate pr-4">
                {activeCustomer.name}
              </p>
              <p className="text-[10px] text-on-surface-variant/85 italic truncate">
                Gala 14 Oct • {activeCustomer.tier}
              </p>
            </div>
            {/* Pencil trigger toggling quick lookup selection list for clients */}
            <button
              onClick={() => setIsCustomerSelectorOpen(!isCustomerSelectorOpen)}
              className="p-1 px-1.5 border border-outline rounded text-xs hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Edit2 className="w-3 h-3 text-on-surface" />
            </button>

            {isCustomerSelectorOpen && (
              <div className="absolute right-0 top-11 bg-white border shadow-xl rounded-lg z-50 p-2 w-64 max-h-48 overflow-y-auto">
                <p className="text-[10px] font-bold border-b pb-1 mb-1 text-on-surface-variant">Switch Customer</p>
                {customers.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setActiveCustomer(c);
                      setIsCustomerSelectorOpen(false);
                    }}
                    className="w-full text-left p-1.5 hover:bg-slate-50 text-xs rounded transition-colors block truncate"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Date picking slider simulation */}
        <div className="p-4 border-b border-outline-variant/60 flex-shrink-0">
          <span className="text-[10px] text-on-surface-variant/80 mb-3 block uppercase tracking-wider font-bold">
            {t.rental_period}
          </span>
          <div
            onClick={() => setIsChangingDates(!isChangingDates)}
            className="flex items-center gap-2 p-2.5 border border-outline-variant/80 rounded-lg bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors"
          >
            <Calendar className="w-4 h-4 text-primary" />
            <span className="text-[11px] text-on-surface font-semibold">
              {dateRange}
            </span>
          </div>

          {isChangingDates && (
            <div className="p-2 border border-t-0 rounded-b bg-slate-50 flex gap-2">
              <button
                onClick={() => {
                  setDateRange("12 Oct, 2023 - 15 Oct, 2023");
                  setIsChangingDates(false);
                }}
                className="text-[10px] bg-white border p-1 rounded font-bold"
              >
                Oct Weekday
              </button>
              <button
                onClick={() => {
                  setDateRange("22 Nov, 2023 - 25 Nov, 2023");
                  setIsChangingDates(false);
                }}
                className="text-[10px] bg-white border p-1 rounded font-bold"
              >
                Nov Weekend
              </button>
            </div>
          )}
        </div>

        {/* Added Items collection */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/20 custom-scrollbar">
          <h2 className="text-xs font-extrabold text-on-surface mb-2 uppercase tracking-wide">
            {t.order_items} ({cart.length})
          </h2>

          {cart.map((item) => (
            <div
              key={item.id}
              className="flex gap-3 bg-white p-2 border border-outline-variant/80 shadow-sm rounded-lg relative group transition-all animate-fadeIn"
            >
              <div className="w-12 h-16 bg-slate-50 rounded overflow-hidden flex-shrink-0 border">
                <img
                  alt={item.name}
                  className="w-full h-full object-cover"
                  src={item.image}
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <div>
                  <p className="text-xs font-bold text-on-surface truncate pr-6 group-hover:text-primary transition-colors">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className="text-[10px] text-on-surface-variant font-medium">Talla {item.size}</span>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200/50 text-[8px] font-bold uppercase tracking-wider scale-90 origin-left">
                      {item.branchId === "manhattan" ? "Manhattan" : "Miami"}
                    </span>
                  </div>
                </div>
                <p className="text-xs font-bold text-on-surface">S/ {item.price.toLocaleString("en-US")}</p>
              </div>

              {/* Hover delete button trash */}
              <button
                onClick={() => removeFromCart(item.id)}
                className="absolute top-1 right-1 text-red-500 opacity-60 hover:opacity-100 transition-opacity p-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {customSurcharge > 0 && (
            <div className="flex gap-3 bg-white p-2.5 border border-outline border-dashed rounded-lg relative">
              <div className="flex-1 text-[11px] font-semibold text-on-surface">
                {language === "ES" ? "Tarifa Especial Alteraciones" : "Special Alterations Charge"}
                <p className="text-xs font-extrabold text-primary mt-1">S/ {customSurcharge.toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
              </div>
              <button
                onClick={() => setCustomSurcharge(0)}
                className="text-red-500 p-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {cart.length === 0 && (
            <div className="py-12 text-center text-xs text-on-surface-variant/70 border border-dashed rounded-xl p-4 bg-white">
              {language === "ES"
                ? "El carrito está cerrado. Añada prendas del inventario listado a la izquierda."
                : "Cart details empty. Select available garments on list to add to order."}
            </div>
          )}

          <button
            onClick={addCustomFee}
            className="w-full py-2 border border-dashed border-outline-variant hover:border-primary/50 text-[11px] font-bold text-on-surface-variant/80 hover:text-primary rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer bg-white"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.custom_charge}</span>
          </button>
        </div>

        {/* Checkout receipt breakdown and execution */}
        <div className="p-4 bg-white border-t border-outline-variant/60 flex-shrink-0 font-sans text-xs">
          <div className="space-y-1.5 mb-4 font-medium">
            <div className="flex justify-between text-on-surface-variant/80">
              <span>{t.subtotal}</span>
              <span className="font-bold text-on-surface">S/ {subtotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-on-surface-variant/80">
              <span>{t.damage_fee}</span>
              <span className="font-bold text-on-surface">S/ {damageWaiver.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-on-surface-variant/80">
              <span>{t.taxes_label}</span>
              <span className="font-bold text-on-surface">S/ {taxes.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-outline-variant mb-5">
            <span className="text-[11px] text-on-surface-variant font-extrabold uppercase tracking-widest">
              {t.total}
            </span>
            <span className="text-xl font-extrabold text-on-surface tracking-tight">
              S/ {total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
          </div>

          <button
            onClick={handleCheckoutSubmit}
            disabled={cart.length === 0}
            className="w-full bg-primary hover:bg-primary-hover text-white text-xs font-bold py-3.5 rounded-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-45 disabled:pointer-events-none transition-all cursor-pointer"
          >
            <span>{t.confirm_rental}</span>
            <ArrowRight className="w-4 h-4 text-white" />
          </button>
        </div>
      </aside>
    </div>
  );
}
