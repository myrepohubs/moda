import React, { useState } from "react";
import { Plus, Check, Edit2, MoreVertical, X, Sparkles, Filter, Trash2, ArrowUpRight } from "lucide-react";
import { TRANSLATIONS } from "../data";
import { InventoryItem, ItemStatus } from "../types";

interface InventoryViewProps {
  language: "ES" | "EN";
  inventory: InventoryItem[];
  onAddNewItem: (item: Omit<InventoryItem, "id">) => Promise<{ success: boolean; error?: string }> | any;
  onUpdateItem: (id: string, updatedFields: Partial<InventoryItem>) => void;
  activeBranchId: string;
}

export default function InventoryView({
  language,
  inventory,
  onAddNewItem,
  onUpdateItem,
  activeBranchId
}: InventoryViewProps) {
  const t = TRANSLATIONS[language];
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  // Filters state
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchVal, setSearchVal] = useState("");

  // Add item form fields state
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<"Esmóquines" | "Vestidos de Noche" | "Accesorios">("Esmóquines");
  const [newSKU, setNewSKU] = useState("");
  const [newSize, setNewSize] = useState("");
  const [newPrice, setNewPrice] = useState<number | "">(195);
  const [newStatus, setNewStatus] = useState<ItemStatus>("Disponible");
  const [newImage, setNewImage] = useState("");
  const [newBranchId, setNewBranchId] = useState<string>(activeBranchId);
  const [newQuantity, setNewQuantity] = useState<number | "">(10);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [adjustmentNote, setAdjustmentNote] = useState("");
  const [quickUnits, setQuickUnits] = useState("");

  React.useEffect(() => {
    if (editingItem) {
      setAdjustmentNote("");
      setQuickUnits("");
    }
  }, [editingItem?.id]);

  // Sync state with global branch selections
  const resetForm = React.useCallback(() => {
    setNewName("");
    setNewSKU("");
    setNewSize("");
    setNewPrice("");
    setNewStatus("Disponible");
    setNewImage("");
    setNewQuantity("");
    setNewCategory("Esmóquines");
    setNewBranchId(activeBranchId || "manhattan");
  }, [activeBranchId]);

  React.useEffect(() => {
    setNewBranchId(activeBranchId);
    setSuccessMsg(null);
    setSubmitError(null);
    resetForm();
  }, [activeBranchId, showAddModal, resetForm]);

  const handleAddNewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newSKU || !newSize) return;

    setIsSubmitting(true);
    setSubmitError(null);

    // Standard preset default links if image field left blank
    const fallbackImage = newImage || "https://lh3.googleusercontent.com/aida-public/AB6AXuB1Zx2_z_YEXy51IJilYTK0NUU2FoUDUbHQgb4xVybdlj-KTRpPzK1Z5COYCCVd3WBAasnQUWAA6BBl-BPVbUjDbgWX-jWbzEhIIqlaZ2Qtn6CNBtDFfdNGW0IiVSG2_hHppxT2zeUeJ8dyisLCNhVpYyKusJVI0R1ohm2c8XnQBuo2ARV__brU0cK2J8hOCr5Jm4yWu8LkNqgX-i5mSpBwBDAwmzFAf-xReqgnX5s80aBgNERVBT4d7SGbU2qPMejv-BCnYp8g7ao";

    const finalPrice = newPrice === "" ? 0 : Number(newPrice);
    const finalQty = newQuantity === "" ? 0 : Number(newQuantity);

    try {
      const res = await onAddNewItem({
        name: newName,
        category: newCategory,
        sku: newSKU,
        size: newSize,
        price: finalPrice,
        status: finalQty === 0 ? "Agotado" : newStatus,
        image: fallbackImage,
        nextAvailability: finalQty === 0 ? "Sin existencias" : "Ahora",
        branchId: newBranchId,
        quantity: finalQty,
        adjustmentHistory: []
      });

      if (res && res.success === false) {
        setSubmitError(res.error || "Failed to save item in Supabase.");
      } else {
        // Reset all inputs visually to empty/cleared states immediately
        resetForm();

        // Close the modal upon successful submission
        setShowAddModal(false);

        // Print confirmation for debugging in the browser console
        console.log('Form cleared successfully');
      }
    } catch (err: any) {
      console.error("Submission exception:", err);
      setSubmitError(err.message || String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const originalItem = inventory.find((it) => it.id === editingItem.id);
    const originalQty = originalItem?.quantity ?? 0;
    const finalQty = editingItem.quantity ?? 0;

    const targetStatus = finalQty > 0 ? "Disponible" : "Agotado";

    let updatedHistory = [...(originalItem?.adjustmentHistory || [])];

    if (finalQty !== originalQty || adjustmentNote.trim()) {
      const todayDate = new Date();
      const formattedDate = todayDate.toLocaleString("es-ES", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });

      const qtyDiff = finalQty - originalQty;
      const defaultNote = qtyDiff !== 0 
        ? `${language === "ES" ? "Ajuste de existencias de" : "Stock adjust of"} ${qtyDiff > 0 ? "+" : ""}${qtyDiff}`
        : (language === "ES" ? "Actualización de prenda" : "Item specs update");

      updatedHistory.unshift({
        date: formattedDate,
        note: adjustmentNote.trim() || defaultNote,
        before: originalQty,
        after: finalQty
      });
    }

    onUpdateItem(editingItem.id, {
      name: editingItem.name,
      sku: editingItem.sku,
      size: editingItem.size,
      price: editingItem.price,
      status: targetStatus,
      nextAvailability: targetStatus === "Agotado" ? (language === "ES" ? "Sin existencias" : "Out of Stock") : (targetStatus === "Disponible" ? "Ahora" : "Por definir"),
      branchId: editingItem.branchId,
      quantity: finalQty,
      adjustmentHistory: updatedHistory
    });
    setEditingItem(null);
  };

  // Filter lists
  const filteredList = inventory.filter((item) => {
    const matchesCategory =
      categoryFilter === "all" || item.category.toLowerCase().includes(categoryFilter.toLowerCase());
    const isDisponible = item.quantity > 0;
    const itemStatus = isDisponible ? "Disponible" : "Agotado";
    const matchesStatus =
      statusFilter === "all" || itemStatus.toLowerCase().includes(statusFilter.toLowerCase());
    const matchesQuery =
      item.name.toLowerCase().includes(searchVal.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchVal.toLowerCase());
    return matchesCategory && matchesStatus && matchesQuery;
  });

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-background animate-fadeIn custom-scrollbar">
      {/* Page Header block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-outline-variant/50 pb-6 mb-6">
        <div>
          <h1 className="font-sans font-bold text-lg text-on-surface">
            {language === "ES" ? "Gestión de Inventario" : "Inventory Directory Stock"}
          </h1>
          <p className="text-xs text-on-surface-variant font-medium mt-2">
            {language === "ES"
              ? "Administre y rastree los activos de la colección Heirloom Formal."
              : "Register, edit, audit, and trace luxury formal garments across distribution streams."}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-primary hover:bg-primary-hover text-white font-sans text-xs font-bold px-6 py-3 rounded-lg hover:shadow-md transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>{language === "ES" ? "Agregar Nuevo Artículo" : "Insert Stock Item"}</span>
        </button>
      </div>

      {/* Advanced Filter chips row */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <span className="font-sans text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mr-2">
          {t.filters_label}
        </span>
        <div className="flex gap-2">
          {/* Category switcher */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-1.5 rounded-full border border-outline-variant text-[11px] font-medium bg-white text-on-surface focus:outline-none"
          >
            <option value="all">{language === "ES" ? "Categorías" : "All Categories"}</option>
            <option value="esmóquines">{language === "ES" ? "Esmóquines" : "Tuxedos"}</option>
            <option value="vestidos">{language === "ES" ? "Vestidos" : "Evening Gouns"}</option>
            <option value="accesorios">{language === "ES" ? "Accesorios" : "Accessories"}</option>
          </select>

          {/* Status switcher */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-1.5 rounded-full border border-outline-variant text-[11px] font-medium bg-white text-on-surface focus:outline-none"
          >
            <option value="all">{language === "ES" ? "Estados" : "All Status"}</option>
            <option value="disponible">{language === "ES" ? "Disponible" : "Available"}</option>
            <option value="agotado">{language === "ES" ? "Agotado" : "Out of Stock"}</option>
          </select>
        </div>

        <div className="h-6 w-px bg-outline-variant/60 mx-2" />

        {/* Text Filter search Input */}
        <input
          type="text"
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          placeholder={language === "ES" ? "Buscar por SKU o Nombre..." : "Scan or filter listings..."}
          className="px-4 py-1.5 rounded-full border border-outline-variant font-sans text-[11px] max-w-xs focus:outline-none focus:ring-1 focus:ring-primary bg-white text-on-surface"
        />

        <button
          onClick={() => {
            setCategoryFilter("all");
            setStatusFilter("all");
            setSearchVal("");
          }}
          className="ml-auto text-primary font-bold text-[11px] tracking-wide hover:underline uppercase cursor-pointer"
        >
          {language === "ES" ? "Limpiar Todo" : "Clear Filters"}
        </button>
      </div>

      {/* Main Stock Data Table */}
      <div className="bg-white border border-outline-variant rounded-lg shadow-sm overflow-hidden">
        {/* Table Header Row */}
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-outline-variant/60 bg-slate-50/50 font-sans text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
          <div className="col-span-4 sm:col-span-4 md:col-span-4">
            {language === "ES" ? "Artículo" : "Item Details"}
          </div>
          <div className="col-span-2 hidden sm:block md:col-span-3">SKU / TALLA</div>
          <div className="col-span-2 sm:col-span-2 md:col-span-1">
            {language === "ES" ? "SUCURSAL" : "BRANCH"}
          </div>
          <div className="col-span-2 sm:col-span-2 md:col-span-1 text-center">
            {language === "ES" ? "CANTIDAD" : "QTY"}
          </div>
          <div className="col-span-2 sm:col-span-2 md:col-span-2">ESTADO</div>
          <div className="col-span-2 sm:col-span-1 md:col-span-1 text-right">ACCIONES</div>
        </div>

        {/* Dynamic Items list Rows */}
        <div className="divide-y divide-outline-variant/40">
          {filteredList.map((item) => {
            const isDisponible = item.quantity > 0;
            const displayStatus = isDisponible
              ? (language === "ES" ? "Disponible" : "Available")
              : (language === "ES" ? "Agotado" : "Out of Stock");

            return (
              <div
                key={item.id}
                className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-slate-50/50 transition-colors group text-xs text-on-surface"
              >
                {/* Thumb name category */}
                <div className="col-span-4 sm:col-span-4 md:col-span-4 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-lg border overflow-hidden bg-slate-50 flex-shrink-0">
                    <img
                      alt={item.name}
                      className="w-full h-full object-cover"
                      src={item.image}
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-on-surface truncate pr-2 group-hover:text-primary transition-colors cursor-pointer text-xs">
                      {item.name}
                    </h3>
                    <p className="text-[10px] text-on-surface-variant font-medium mt-0.5">{item.category}</p>
                  </div>
                </div>

                {/* SKU / Size */}
                <div className="col-span-2 hidden sm:block md:col-span-3 whitespace-nowrap">
                  <p className="font-mono text-xs font-bold text-on-surface">{item.sku}</p>
                  <p className="text-[10px] text-on-surface-variant font-medium mt-0.5">{item.size}</p>
                </div>

                {/* Branch Name badge */}
                <div className="col-span-2 sm:col-span-2 md:col-span-1">
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 uppercase text-[8px] font-semibold tracking-wider">
                    {item.branchId === "manhattan" ? "MN" : "MIA"}
                  </span>
                </div>

                {/* Cantidad column value */}
                <div className="col-span-2 sm:col-span-2 md:col-span-1 text-center">
                  <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-xs font-mono font-bold ${!isDisponible ? 'bg-slate-100 text-slate-500' : 'bg-slate-100 text-slate-800'}`}>
                    {item.quantity}
                  </span>
                </div>

                {/* Status Badges */}
                <div className="col-span-2 sm:col-span-2 md:col-span-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full font-sans text-[10px] font-bold ${
                      isDisponible
                        ? "bg-green-100 text-green-800 border border-green-200"
                        : "bg-gray-100 text-gray-800 border border-gray-200"
                    }`}
                  >
                    {displayStatus}
                  </span>
                </div>

                {/* Actions context triggers */}
                <div className="col-span-2 sm:col-span-1 md:col-span-1 text-right flex justify-end gap-1.5">
                  <button
                    onClick={() => setEditingItem(item)}
                    className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredList.length === 0 && (
            <div className="p-12 text-center text-xs text-on-surface-variant/80">
              {language === "ES" ? "Sin coincidencia de existencias" : "No stock garments matched current filters."}
            </div>
          )}
        </div>

        {/* Dynamic catalog sizing counter pagination footer */}
        <div className="p-4 border-t border-outline-variant bg-slate-50/50 flex items-center justify-between text-xs">
          <p className="font-medium text-on-surface-variant/80">
            {language === "ES"
              ? `Mostrando ${filteredList.length} de ${inventory.length} artículos`
              : `Showing ${filteredList.length} of ${inventory.length} master stock units`}
          </p>
          <div className="flex gap-1">
            <button className="px-3 py-1 bg-white border border-outline rounded-lg opacity-40" disabled>
              {t.previous}
            </button>
            <button className="px-3 py-1 bg-white border border-outline rounded-lg opacity-40" disabled>
              {t.next}
            </button>
          </div>
        </div>
      </div>

      {/* Insert Item Drawer Overlay modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/55 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl border border-outline max-w-lg w-full overflow-hidden">
            <div className="bg-primary p-4 text-white flex justify-between items-center">
              <h2 className="font-h2 font-bold uppercase tracking-wide text-xs">
                {language === "ES" ? "Agregar Nueva Prenda de Alta Costura" : "Add Luxury Garment"}
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="hover:bg-white/20 p-1 rounded-full text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddNewSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-4">
                {/* Title Name */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-1">
                    {language === "ES" ? "Nombre / Designación de Prenda" : "Garment/Item Designation Name"}
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Chaqueta Slim Fit Gris Carbón"
                    className="w-full px-3 py-2 bg-slate-50 border border-outline rounded-lg text-xs leading-none focus:ring-1 focus:ring-primary outline-none focus:bg-white text-on-surface"
                  />
                </div>

                {/* Category selectors */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-1">
                    {t.col_category}
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as "Esmóquines" | "Vestidos de Noche" | "Accesorios")
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-outline rounded-lg text-xs"
                  >
                    <option value="Esmóquines">Esmóquines/Sacos</option>
                    <option value="Vestidos de Noche">Vestidos de Gala</option>
                    <option value="Accesorios">Accesorios</option>
                  </select>
                </div>

                {/* SKU Code */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-1">
                    SKU Código
                  </label>
                  <input
                    type="text"
                    required
                    value={newSKU}
                    onChange={(e) => setNewSKU(e.target.value)}
                    placeholder="TX-GY-102"
                    className="w-full px-3 py-2 bg-slate-50 border border-outline rounded-lg text-xs text-on-surface uppercase"
                  />
                </div>

                {/* Size label */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-1">
                    TALLA
                  </label>
                  <input
                    type="text"
                    required
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                    placeholder="e.g., 40R, Talla 6"
                    className="w-full px-3 py-2 bg-slate-50 border border-outline rounded-lg text-xs"
                  />
                </div>

                {/* Rental price */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-1">
                    {language === "ES" ? "Precio Alquiler (S/)" : "Rental Price (S/)"}
                  </label>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewPrice(val === "" ? "" : (parseInt(val) || 0));
                    }}
                    placeholder="e.g. 195"
                    className="w-full px-3 py-2 bg-slate-50 border border-outline rounded-lg text-xs"
                  />
                </div>

                {/* Target Branch selection */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-1">
                    {language === "ES" ? "Sucursal" : "Branch"}
                  </label>
                  <select
                    value={newBranchId}
                    onChange={(e) => setNewBranchId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-outline rounded-lg text-xs"
                  >
                    <option value="manhattan">Manhattan</option>
                    <option value="miami">Miami</option>
                  </select>
                </div>

                {/* Initial Quantity */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-1">
                    {language === "ES" ? "Cantidad Inicial" : "Initial Qty"}
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newQuantity}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewQuantity(val === "" ? "" : (parseInt(val) || 0));
                    }}
                    placeholder="10"
                    className="w-full px-3 py-2 bg-slate-50 border border-outline rounded-lg text-xs"
                  />
                </div>

                {/* Image assets hotlink fields */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-on-surface-variant mb-1">
                    Hotlink Foto URL (Editable / Opcional)
                  </label>
                  <input
                    type="url"
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    placeholder="Pega enlace de foto https://..."
                    className="w-full px-3 py-2 bg-slate-50 border border-outline rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              {submitError && (
                <div className="text-red-500 text-xs font-semibold p-2 bg-red-50 border border-red-100 rounded-lg">
                  {submitError}
                </div>
              )}

              {successMsg && (
                <div className="text-emerald-600 text-xs font-bold p-2 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center gap-1.5 animate-fadeIn">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 border rounded-lg hover:bg-slate-50 font-bold disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg font-bold shadow disabled:opacity-50 flex items-center justify-center gap-1"
                >
                  {isSubmitting ? (
                    <>
                      <span className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></span>
                      <span>{language === "ES" ? "Registrando..." : "Registering..."}</span>
                    </>
                  ) : (
                    <span>{language === "ES" ? "Registrar Prenda" : "Register Garment"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Editing dialog drawer modal */}
      {editingItem && (
        <div className="fixed inset-0 bg-slate-900/55 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl border border-outline max-w-md w-full overflow-hidden">
            <div className="bg-primary p-4 text-white flex justify-between items-center">
              <h2 className="font-bold uppercase tracking-wide text-xs">
                {language === "ES" ? "Modificar Detalles de Existencias" : "Edit Item and Stock"}
              </h2>
              <button
                onClick={() => setEditingItem(null)}
                className="hover:bg-white/20 p-1 rounded-full text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSave} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider mb-1 text-on-surface-variant">
                  Nombre
                </label>
                <input
                  type="text"
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider mb-1 text-on-surface-variant">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={editingItem.sku}
                    onChange={(e) => setEditingItem({ ...editingItem, sku: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 border rounded-lg text-xs select-all uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider mb-1 text-on-surface-variant">
                    Talla
                  </label>
                  <input
                    type="text"
                    value={editingItem.size}
                    onChange={(e) => setEditingItem({ ...editingItem, size: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider mb-1 text-on-surface-variant">
                    Precio (S/)
                  </label>
                  <input
                    type="number"
                    value={editingItem.price}
                    onChange={(e) => setEditingItem({ ...editingItem, price: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider mb-1 text-on-surface-variant">
                    Estado (Autocalculado)
                  </label>
                  <div className="w-full px-3 py-2 bg-slate-50 border rounded-lg text-xs font-semibold text-slate-700">
                    {editingItem.quantity > 0 ? (language === "ES" ? "Disponible" : "Available") : (language === "ES" ? "Agotado" : "Out of Stock")}
                  </div>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider mb-1 text-on-surface-variant">
                    {language === "ES" ? "Relocalizar de Sucursal" : "Relocate Store/Branch"}
                  </label>
                  <select
                    value={editingItem.branchId}
                    onChange={(e) => setEditingItem({ ...editingItem, branchId: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-xs bg-white text-on-surface"
                  >
                    <option value="manhattan">Manhattan</option>
                    <option value="miami">Miami</option>
                  </select>
                </div>

                {/* Total in Stock */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider mb-1 text-on-surface-variant">
                    {language === "ES" ? "Total en Inventario" : "Total in Stock"}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editingItem.quantity ?? 0}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 0;
                      setEditingItem({ ...editingItem, quantity: val });
                    }}
                    className="w-full px-3 py-2 border rounded-lg text-xs font-mono font-bold"
                  />
                </div>

                {/* Quick Add Units */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider mb-1 text-on-surface-variant col-span-1">
                    {language === "ES" ? "Agregar Unidades" : "Quick Add Units"}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Ej. +5"
                      value={quickUnits}
                      onChange={(e) => setQuickUnits(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = parseInt(quickUnits) || 0;
                        if (val !== 0) {
                          const currentQty = editingItem.quantity ?? 0;
                          const newQty = Math.max(0, currentQty + val);
                          setEditingItem({ ...editingItem, quantity: newQty });
                          setQuickUnits("");
                          
                          // Auto append nice note
                          const suffix = language === "ES" ? "unidades" : "units";
                          setAdjustmentNote(
                            language === "ES"
                              ? `Ajuste rápido de ${val > 0 ? "+" : ""}${val} ${suffix}`
                              : `Quick adjust of ${val > 0 ? "+" : ""}${val} ${suffix}`
                          );
                        }
                      }}
                      className="px-3 bg-slate-100 hover:bg-slate-200 border text-slate-800 text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      {language === "ES" ? "Aplicar" : "Apply"}
                    </button>
                  </div>
                </div>

                {/* Adjustment History Note */}
                <div className="col-span-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider mb-1 text-on-surface-variant">
                    {language === "ES" ? "Historial de Ajustes" : "Adjustment Notes"}
                  </label>
                  <textarea
                    value={adjustmentNote}
                    onChange={(e) => setAdjustmentNote(e.target.value)}
                    placeholder={language === "ES" ? "Explique por qué cambió el stock (ej., 'Nuevo pedido recibido' o 'Artículo dañado')" : "Explain why stock changed (e.g., 'New order received')"}
                    className="w-full px-3 py-2 border rounded-lg text-xs bg-slate-50 focus:bg-white resize-none"
                    rows={2}
                  />
                </div>

                {/* Previous Adjustments Record Log */}
                {editingItem.adjustmentHistory && editingItem.adjustmentHistory.length > 0 && (
                  <div className="col-span-2 space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                    <h4 className="text-[9px] font-extrabold text-on-surface-variant uppercase tracking-wider">
                      {language === "ES" ? "Historial de Ajustes del Artículo" : "Item Adjustment Log"}
                    </h4>
                    <div className="max-h-24 overflow-y-auto custom-scrollbar space-y-1.5 divide-y divide-slate-200/50">
                      {editingItem.adjustmentHistory.map((log, index) => (
                        <div key={index} className="pt-1.5 first:pt-0 text-[10px]">
                          <div className="flex justify-between text-on-surface-variant font-bold text-[9px]">
                            <span>{log.date}</span>
                            <span className="text-primary font-mono">
                              {log.before} → {log.after} ({log.after - log.before > 0 ? "+" : ""}{log.after - log.before})
                            </span>
                          </div>
                          <p className="text-on-surface font-semibold mt-0.5">{log.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="flex-1 py-2 border rounded-lg hover:bg-slate-50 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary text-white font-bold rounded-lg shadow hover:bg-primary-hover transition-all"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
