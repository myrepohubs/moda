import React, { useState } from "react";
import { X, Zap, Check, Sparkles, User, Calendar } from "lucide-react";
import { TRANSLATIONS } from "../data";
import { Customer, InventoryItem } from "../types";

interface QuickTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: "ES" | "EN";
  customers: Customer[];
  inventory: InventoryItem[];
  onConfirmQuickRental: (customerId: string, itemId: string) => void;
}

export default function QuickTransactionModal({
  isOpen,
  onClose,
  language,
  customers,
  inventory,
  onConfirmQuickRental
}: QuickTransactionModalProps) {
  const t = TRANSLATIONS[language];
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || "");
  const [selectedItemId, setSelectedItemId] = useState("");
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const availableItems = inventory.filter(item => item.status === "Disponible");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || !selectedItemId) return;
    
    onConfirmQuickRental(selectedCustomerId, selectedItemId);
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/55 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-xl shadow-2xl border border-outline-variant max-w-md w-full overflow-hidden transition-all transform scale-100">
        <div className="bg-primary p-4 text-white flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 fill-white text-white" />
            <span className="font-h2 font-bold tracking-tight text-sm uppercase">
              {language === "ES" ? "Transacción Rápida Express" : "Express Checkout Presets"}
            </span>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-white/20 p-1.5 rounded-full transition-colors cursor-pointer text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-success/15 flex items-center justify-center text-success animate-bounce">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h3 className="font-bold text-on-surface text-lg">
              {language === "ES" ? "¡Orden Registrada!" : "Order Registered Successfully!"}
            </h3>
            <p className="text-xs text-on-surface-variant text-center px-4">
              {language === "ES"
                ? "El inventario ha sido reservado y cargado en la ficha del cliente de forma inmediata."
                : "The active item is now rented and logged in the customer sizes directory history."}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <p className="text-xs text-on-surface-variant">
              {language === "ES"
                ? "Asigne rápidamente un esmoquin disponible a cualquier cliente registrado para una entrega inmediata."
                : "Quickly assign any available gown, suit, or tuxedo accessory to a visitor in seconds."}
            </p>

            {/* Select Customer */}
            <div>
              <label className="block text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                {language === "ES" ? "Seleccionar Cliente" : "Select Customer"}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
                  <User className="w-4 h-4" />
                </span>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-outline-variant rounded-lg text-xs font-medium text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.tier})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Select Available Suit */}
            <div>
              <label className="block text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                {language === "ES" ? "Prenda en Stock Disponible" : "Available Stock Item"}
              </label>
              <select
                required
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-outline-variant rounded-lg text-xs font-medium text-on-surface focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="">
                  {language === "ES" ? "-- Seleccionar prenda --" : "-- Select item --"}
                </option>
                {availableItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {item.size} (S/ {item.price.toLocaleString("en-US")}/{language === "ES" ? "Alquiler" : "Rental"})
                  </option>
                ))}
              </select>
            </div>

            {/* Rent Duration Context Info */}
            <div className="bg-slate-50 p-3 rounded-lg border border-dashed border-outline-variant flex gap-3 text-[11px]">
              <Calendar className="w-4 h-4 text-primary mt-0.5" />
              <div>
                <p className="font-bold text-on-surface">
                  {language === "ES" ? "Plazo Estándar de 3 Días" : "Standard 3-Day Window"}
                </p>
                <p className="text-on-surface-variant mt-0.5">
                  {language === "ES"
                    ? "Entrega prioritaria hoy, devolución esperada la próxima semana."
                    : "Prioritized immediate pickup and express returns scheduled for next-week cycle."}
                </p>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 border border-outline-variant rounded-lg text-xs font-bold hover:bg-slate-50 text-on-surface-variant"
              >
                {language === "ES" ? "Cancelar" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={!selectedItemId}
                className="flex-1 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-bold shadow disabled:opacity-40"
              >
                {language === "ES" ? "Completar Alquiler" : "Log Checkout"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
