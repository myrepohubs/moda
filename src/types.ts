/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ItemStatus = "Disponible" | "En Prueba" | "Dañado" | "Alquilado" | "Agotado";

export interface Branch {
  id: string;
  name: string;
  city: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: "Esmóquines" | "Vestidos de Noche" | "Accesorios";
  sku: string;
  size: string;
  price: number;
  image: string;
  status: ItemStatus;
  notes?: string;
  nextAvailability?: string;
  branchId: string;
  quantity: number;
  adjustmentHistory?: { date: string; note: string; before: number; after: number }[];
}

export type CustomerTier = "Nivel Oro" | "PLATINO" | "MIEMBRO";

export interface RentalHistoryItem {
  id: string;
  itemName: string;
  sku: string;
  status: "DEVUELTO" | "ACTIVO";
  dates: string;
  event: string;
  image?: string;
  return_checklist_results?: {
    taskName: string;
    completed: boolean;
    timestamp: string;
  }[];
  return_notes?: string;
}

export interface ChecklistItem {
  id: string;
  label_es: string;
  label_en: string;
  description_es: string;
  description_en: string;
}

export interface ChecklistTemplate {
  id: string; // SKU or Category Name (e.g., "Esmóquines", "Vestidos de Noche", "Accesorios")
  category: string;
  items: ChecklistItem[];
}

export interface Customer {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  tier: CustomerTier;
  rentCountToNextTier: number;
  profilePic?: string;
  chest: string;
  waist: string;
  inseam: string;
  neck: string;
  preferences: string;
  history: RentalHistoryItem[];
}

export interface ExpectedReturn {
  id: string;
  orderId: string;
  itemName: string;
  size: string;
  deliveryTime: string;
  clientName: string;
  status: "Atrasado" | "Pendiente";
  image: string;
  sku: string;
  checklist: {
    manchas: boolean;
    rasgaduras: boolean;
    accesorios: boolean;
  };
  comments: string;
  branchId: string;
}

export interface AssetPerformanceData {
  id: string;
  name: string;
  category: string;
  rentCount: number;
  totalIncome: number;
  utilizationRate: number;
  image: string;
  branchId: string;
}
