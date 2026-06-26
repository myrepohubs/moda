import React, { useState, useEffect } from "react";
import { Search, Sparkles, CheckCircle2, AlertTriangle, User, Check, X, Edit3, Plus, Trash2, Shield } from "lucide-react";
import { TRANSLATIONS } from "../data";
import { ExpectedReturn, InventoryItem, ChecklistTemplate, ChecklistItem } from "../types";

interface ReturnsViewProps {
  language: "ES" | "EN";
  returnsList: ExpectedReturn[];
  inventory: InventoryItem[];
  onProcessReturn: (
    returnId: string,
    actionType: "clean" | "restock",
    notes: string,
    checklistResults?: { taskName: string; completed: boolean; timestamp: string; }[]
  ) => void;
  checklistTemplates: ChecklistTemplate[];
  onUpdateChecklistTemplate: (updated: ChecklistTemplate) => void;
}

export default function ReturnsView({
  language,
  returnsList,
  inventory,
  onProcessReturn,
  checklistTemplates,
  onUpdateChecklistTemplate
}: ReturnsViewProps) {
  const t = TRANSLATIONS[language];
  const [selectedId, setSelectedId] = useState<string>("");
  const [scanQuery, setScanQuery] = useState("");
  const [scannerToast, setScannerToast] = useState<string | null>(null);

  // Filter the list of expected returns according to criteria:
  // 1. Exists in inventory table (by SKU)
  // 2. Currently active rental (status is "Pendiente" or "Atrasado")
  const activeRentals = returnsList.filter((ret) => {
    const existsInInventory = inventory.some(
      (item) => item.sku.toLowerCase() === ret.sku.toLowerCase()
    );
    const isActiveRental = ret.status === "Pendiente" || ret.status === "Atrasado";
    return existsInInventory && isActiveRental;
  });

  // Apply search query filter if typed (e.g. searching through SKU, Order ID, Item name, Client name)
  const currentList = activeRentals.filter((item) => {
    if (!scanQuery.trim()) return true;
    const query = scanQuery.toLowerCase();
    return (
      item.sku.toLowerCase().includes(query) ||
      item.orderId.toLowerCase().includes(query) ||
      item.itemName.toLowerCase().includes(query) ||
      item.clientName.toLowerCase().includes(query)
    );
  });

  // Active record from state - matches from activeRentals or defaults to the first filtered item
  const activeRecord = activeRentals.find((r) => r.id === selectedId) || currentList[0];

  // Map active record to inventory item to determine category template
  const activeInventoryItem = inventory.find((item) => item.sku === activeRecord?.sku);
  const activeCategory = activeInventoryItem ? activeInventoryItem.category : "Esmóquines";

  // Load the checklist template matched to active record category
  const activeTemplate = checklistTemplates.find(
    (template) => template.category.toLowerCase() === activeCategory.toLowerCase()
  ) || checklistTemplates[0];

  // Checklist completion states
  const [checkedStates, setCheckedStates] = useState<Record<string, boolean>>({});
  const [additionalNotes, setAdditionalNotes] = useState("");

  // Administrative Template Editing states
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);
  const [tempItems, setTempItems] = useState<ChecklistItem[]>([]);
  const [newLabelEs, setNewLabelEs] = useState("");
  const [newLabelEn, setNewLabelEn] = useState("");
  const [newDescEs, setNewDescEs] = useState("");
  const [newDescEn, setNewDescEn] = useState("");

  // Sync checkedStates when active record or template changes
  useEffect(() => {
    if (activeTemplate) {
      const initial: Record<string, boolean> = {};
      activeTemplate.items.forEach((item) => {
        initial[item.id] = false;
      });
      setCheckedStates(initial);
    }
    setIsEditingTemplate(false);
    setAdditionalNotes("");
  }, [activeRecord?.id, activeTemplate?.id]);

  // Check if checklist is fully completed
  const isChecklistComplete = () => {
    if (!activeTemplate || activeTemplate.items.length === 0) return true;
    return activeTemplate.items.every((item) => checkedStates[item.id] === true);
  };

  // Scan SKU submit handler
  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanQuery) return;

    const match = activeRentals.find(
      (r) =>
        r.sku.toLowerCase().includes(scanQuery.toLowerCase()) ||
        r.orderId.toLowerCase().includes(scanQuery.toLowerCase())
    );

    if (match) {
      setSelectedId(match.id);
      setScannerToast(
        language === "ES"
          ? `Código reconocido: ${match.itemName}`
          : `Code recognized: ${match.itemName}`
      );
    } else {
      setScannerToast(
        language === "ES"
          ? "No se encontró SKU en retornos esperados hoy"
          : "SKU code not found in expected returns directory"
      );
    }
    setTimeout(() => setScannerToast(null), 3500);
    setScanQuery("");
  };

  // Action Click Handler: Processes restock or cleaning
  const handleActionClick = (type: "clean" | "restock") => {
    if (!activeRecord) return;
    const finalNotes = additionalNotes || activeRecord.comments;

    // Build the completed checkbox snapshot results
    const checklistResults = activeTemplate
      ? activeTemplate.items.map((item) => ({
          taskName: language === "ES" ? item.label_es : item.label_en,
          completed: checkedStates[item.id] || false,
          timestamp: new Date().toISOString()
        }))
      : [];

    onProcessReturn(activeRecord.id, type, finalNotes, checklistResults);

    // Dynamic next select transition
    const remaining = activeRentals.filter((r) => r.id !== activeRecord.id);
    if (remaining.length > 0) {
      setSelectedId(remaining[0].id);
    } else {
      setSelectedId("");
    }

    // Reset notes
    setAdditionalNotes("");
  };

  // Start checklist template modifications
  const handleStartEditTemplate = () => {
    if (activeTemplate) {
      setTempItems([...activeTemplate.items]);
      setNewLabelEs("");
      setNewLabelEn("");
      setNewDescEs("");
      setNewDescEn("");
      setIsEditingTemplate(true);
    }
  };

  // Add Item to active editing list
  const handleAddTemplateItem = () => {
    if (!newLabelEs || !newLabelEn) return;
    const newItem: ChecklistItem = {
      id: `task-${Date.now()}`,
      label_es: newLabelEs,
      label_en: newLabelEn,
      description_es: newDescEs,
      description_en: newDescEn
    };
    setTempItems([...tempItems, newItem]);
    setNewLabelEs("");
    setNewLabelEn("");
    setNewDescEs("");
    setNewDescEn("");
  };

  // Remove Item from editing list
  const handleRemoveTemplateItem = (id: string) => {
    setTempItems(tempItems.filter((it) => it.id !== id));
  };

  // Save modified checklist template
  const handleSaveTemplate = () => {
    if (activeTemplate) {
      onUpdateChecklistTemplate({
        ...activeTemplate,
        items: tempItems
      });
      setIsEditingTemplate(false);
    }
  };



  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-background animate-fadeIn custom-scrollbar" id="returns-view-root">
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Barcode Search Form & list directory */}
        <div className="lg:col-span-7 flex flex-col gap-6" id="returns-left-column">
          {/* Header & Automated scanner inputs */}
          <section>
            <h2 className="font-sans font-bold text-lg text-on-surface mb-6">
              {t.proc_returns}
            </h2>
            <form onSubmit={handleScanSubmit} className="relative w-full max-w-xl">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-on-surface-variant">
                <Search className="w-5 h-5 stroke-[2.5]" />
              </div>
              <input
                type="text"
                value={scanQuery}
                onChange={(e) => setScanQuery(e.target.value)}
                placeholder={t.scan_placeholder}
                className="w-full pl-12 pr-4 py-4 bg-white border border-outline-variant rounded-lg font-sans text-xs text-on-surface placeholder:text-on-surface-variant/40 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none shadow-sm transition-all h-16"
              />
            </form>

            {scannerToast && (
              <div className="mt-2 text-xs bg-slate-900 text-white px-3 py-2 rounded-lg animate-fadeIn inline-block">
                {scannerToast}
              </div>
            )}
          </section>

          {/* Expected returns database */}
          <section className="bg-white border border-outline-variant/60 rounded-lg overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-outline-variant/60 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-sans font-bold text-sm text-on-surface">
                {t.expected_today}
              </h3>
              <span className="bg-amber-100 text-amber-800 font-sans text-[10px] font-bold px-2 py-1 rounded-full whitespace-nowrap">
                {currentList.length} {language === "ES" ? "Pendientes" : "Pending"}
              </span>
            </div>

            {currentList.length === 0 ? (
              <div className="p-12 text-center text-xs text-on-surface-variant/70 flex flex-col items-center justify-center gap-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 stroke-[1.5]" />
                <p className="font-sans font-bold text-slate-700 text-sm">
                  {language === "ES"
                    ? "No hay devoluciones pendientes para hoy."
                    : "No pending returns for today."}
                </p>
                <p className="font-sans text-[11px] text-slate-400">
                  {language === "ES"
                    ? "Todas las prendas de alquiler están devueltas o al día."
                    : "All rented outfits are fully cleared or in good standing."}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-outline-variant/60">
                {currentList.map((item) => {
                  const isSelected = item.id === activeRecord?.id;
                  return (
                    <li
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={`p-6 cursor-pointer transition-colors group ${
                        isSelected
                          ? "bg-primary/5 border-l-4 border-primary"
                          : "hover:bg-slate-50 border-l-4 border-transparent"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-16 h-20 bg-slate-100 rounded overflow-hidden flex-shrink-0 border">
                          <img
                            alt={item.itemName}
                            className="w-full h-full object-cover"
                            src={item.image}
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-2">
                             <div>
                               <p className="font-mono text-[9px] text-on-surface-variant/70 uppercase font-semibold">
                                 {item.orderId}
                               </p>
                               <h4 className="font-sans text-[13px] font-bold text-on-surface mt-0.5 truncate group-hover:text-primary transition-colors">
                                 {item.itemName}
                               </h4>
                               <p className="font-sans text-[11px] text-on-surface-variant mt-1 font-medium">
                                 {language === "ES" ? "Talla" : "Size"}: {item.size} • {language === "ES" ? "Entrega" : "Landed"}: {item.deliveryTime}
                               </p>
                             </div>
                             <span
                               className={`font-sans text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                                 item.status === "Atrasado"
                                   ? "bg-red-100 text-red-800"
                                   : "bg-amber-100 text-amber-800"
                               }`}
                             >
                               {item.status === "Atrasado" ? t.overdue : t.pending}
                             </span>
                          </div>

                          <div className="mt-3 flex items-center gap-2 text-[11px] text-on-surface font-medium">
                            <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center">
                              <User className="w-3.5 h-3.5 text-on-surface-variant" />
                            </div>
                            <span>{item.clientName}</span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Right Column: Diagnostic Inspection checklist panel */}
        <div className="lg:col-span-5 relative" id="returns-right-column">
          {activeRecord ? (
            <div className="lg:sticky lg:top-4 bg-white border border-outline-variant rounded-lg shadow-md overflow-hidden flex flex-col max-h-[85vh]">
              {/* Inspection Header */}
              <div className="p-6 border-b border-outline-variant/60 bg-slate-50/55 flex-shrink-0">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-sans font-bold text-xs text-on-surface uppercase tracking-wider">
                    {t.checklist_title}
                  </h3>
                  {!isEditingTemplate && (
                    <button
                      onClick={handleStartEditTemplate}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[10px] font-bold transition-all border border-slate-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3 text-slate-600" />
                      <span>{language === "ES" ? "Editar Plantilla" : "Edit Template"}</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] bg-on-surface text-white px-2 py-0.5 rounded font-semibold uppercase tracking-wider">
                    SKU: {activeRecord.sku}
                  </span>
                  <span className="font-sans text-xs text-on-surface-variant font-semibold truncate bg-slate-100 rounded px-2 py-0.5 text-[10px]">
                    {activeCategory}
                  </span>
                </div>
              </div>

              {/* Template Editor Overlay Section */}
              {isEditingTemplate ? (
                <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                  <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100 text-slate-800">
                    <Shield className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs uppercase tracking-wide">
                      {language === "ES" ? `Editor de Tareas: ${activeCategory}` : `Template Tasks Editor: ${activeCategory}`}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 leading-normal">
                    {language === "ES"
                      ? "Agregue o elimine tareas de diagnóstico estándar para esta línea de prendas de lujo."
                      : "Adjust and curate customized diagnostic checkout tasks requested for this high-end apparel line."}
                  </p>

                  {/* Current Active List inside Editor */}
                  <div className="space-y-2 mt-4">
                    {tempItems.map((item, index) => (
                      <div key={item.id} className="flex items-center justify-between p-2.5 bg-slate-50 border rounded-lg text-[11px] font-sans">
                        <div className="truncate pr-2">
                          <span className="font-bold text-slate-800 block">
                            {index + 1}. {language === "ES" ? item.label_es : item.label_en}
                          </span>
                          <span className="text-slate-500 text-[10px] truncate block leading-normal mt-0.5">
                            {language === "ES" ? item.description_es : item.description_en}
                          </span>
                        </div>
                        <button
                          onClick={() => handleRemoveTemplateItem(item.id)}
                          className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded transition-colors cursor-pointer flex-shrink-0"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    {tempItems.length === 0 && (
                      <div className="p-4 rounded border border-dashed border-slate-200 text-center text-slate-400 text-xs">
                        {language === "ES" ? "Sin tareas de verificación actualmente." : "No verification items defined."}
                      </div>
                    )}
                  </div>

                  {/* Add New Checkpoint fields */}
                  <div className="bg-slate-55 p-3 rounded-lg border border-slate-200/80 space-y-2.5 mt-4">
                    <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wide">
                      {language === "ES" ? "Añadir Nueva Tarea" : "Add New Task Checkpoint"}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Título en Español (e.g. Forro limpio)"
                        value={newLabelEs}
                        onChange={(e) => setNewLabelEs(e.target.value)}
                        className="p-2 border rounded font-sans text-[11px] w-full focus:outline-none focus:border-emerald-500 h-9 bg-white"
                      />
                      <input
                        type="text"
                        placeholder="Title in English"
                        value={newLabelEn}
                        onChange={(e) => setNewLabelEn(e.target.value)}
                        className="p-2 border rounded font-sans text-[11px] w-full focus:outline-none focus:border-emerald-500 h-9 bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Descripción corta (Español)"
                        value={newDescEs}
                        onChange={(e) => setNewDescEs(e.target.value)}
                        className="p-2 border rounded font-sans text-[11px] w-full focus:outline-none focus:border-emerald-500 h-9 bg-white"
                      />
                      <input
                        type="text"
                        placeholder="Short Description (English)"
                        value={newDescEn}
                        onChange={(e) => setNewDescEn(e.target.value)}
                        className="p-2 border rounded font-sans text-[11px] w-full focus:outline-none focus:border-emerald-500 h-9 bg-white"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleAddTemplateItem}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded text-[10px] font-bold transition-all cursor-pointer h-9 shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{language === "ES" ? "Añadir a la Lista" : "Attach Task"}</span>
                    </button>
                  </div>

                  {/* Template Editor Action Controllers */}
                  <div className="flex gap-2 pt-4 border-t border-slate-100">
                    <button
                      onClick={handleSaveTemplate}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow"
                    >
                      <Check className="w-4 h-4" />
                      <span>{language === "ES" ? "Guardar Plantilla" : "Save Changes"}</span>
                    </button>
                    <button
                      onClick={() => setIsEditingTemplate(false)}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-sans text-xs font-semibold rounded-lg transition-all border cursor-pointer"
                    >
                      {language === "ES" ? "Cancelar" : "Cancel"}
                    </button>
                  </div>
                </div>
              ) : (
                /* Dynamic Active checklist Checklist view */
                <>
                  <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar text-xs">
                    <div>
                      <h4 className="font-sans text-[11px] font-bold text-on-surface-variant/80 mb-3 border-b border-outline-variant pb-2 uppercase tracking-wide">
                        {t.garment_state}
                      </h4>
                      <div className="space-y-3">
                        {activeTemplate?.items.map((item) => {
                          const isChecked = checkedStates[item.id] || false;
                          return (
                            <label
                              key={item.id}
                              style={{ contentVisibility: "auto" }}
                              className={`flex items-start gap-4 p-4 border rounded cursor-pointer transition-all ${
                                isChecked
                                  ? "bg-primary/5 border-primary shadow-sm"
                                  : "border-outline-variant hover:bg-slate-50"
                              }`}
                            >
                              <div className="flex items-center h-5 mt-0.5">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    setCheckedStates({
                                      ...checkedStates,
                                      [item.id]: e.target.checked
                                    });
                                  }}
                                  className="w-4.5 h-4.5 rounded text-primary focus:ring-0 border-outline-variant cursor-pointer"
                                />
                              </div>
                              <div className="flex-1">
                                <span className={`font-sans font-bold block ${isChecked ? "text-primary" : "text-on-surface"}`}>
                                  {language === "ES" ? item.label_es : item.label_en}
                                </span>
                                <span className="text-[11px] text-on-surface-variant/80 block mt-1 leading-normal">
                                  {language === "ES" ? item.description_es : item.description_en}
                                </span>
                              </div>
                            </label>
                          );
                        })}

                        {(!activeTemplate || activeTemplate.items.length === 0) && (
                          <div className="p-8 border border-dashed rounded text-center text-on-surface-variant/70 bg-slate-50/50">
                            {language === "ES"
                              ? "Cargando o no se configuraron tareas específicas..."
                              : "No static checklist items configured for this template."}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Additional notes memo */}
                    <div>
                      <label className="block text-[11px] font-bold text-on-surface-variant/80 uppercase tracking-wide mb-2">
                        {t.additional_notes}
                      </label>
                      <textarea
                        value={additionalNotes}
                        onChange={(e) => setAdditionalNotes(e.target.value)}
                        placeholder={t.notes_placeholder}
                        rows={3}
                        className="w-full border border-outline-variant rounded-lg p-3 font-sans text-xs text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none bg-slate-50/50"
                      />
                    </div>
                  </div>

                  {/* Action footer triggers: Marcar como Listo */}
                  <div className="p-6 border-t border-outline-variant/60 bg-slate-50/55 flex-shrink-0">
                    <button
                      onClick={() => handleActionClick("restock")}
                      disabled={!isChecklistComplete()}
                      title={!isChecklistComplete() ? (language === "ES" ? "Complete todas las tareas" : "Complete all tasks first") : ""}
                      className={`w-full font-sans text-xs font-bold py-4 rounded-lg transition-all flex justify-center items-center gap-2 h-12 shadow-sm ${
                        isChecklistComplete()
                          ? "bg-primary hover:bg-primary-hover text-white cursor-pointer hover:shadow"
                          : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-65"
                      }`}
                    >
                      <CheckCircle2 className={`w-4.5 h-4.5 ${isChecklistComplete() ? "text-white" : "text-slate-400"}`} />
                      <span>{t.mark_ready}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="border border-outline-dashed rounded-lg p-12 text-center text-xs text-on-surface-variant/60 bg-white">
              {language === "ES" ? "Seleccione un ticket para la lista" : "Please select an expected return to view detail sheet."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
