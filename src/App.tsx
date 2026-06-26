import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, AlertTriangle, X, ShieldAlert, Sparkles, Check, Database, Copy } from "lucide-react";

import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import RentalsView from "./components/RentalsView";
import InventoryView from "./components/InventoryView";
import CustomersView from "./components/CustomersView";
import ReturnsView from "./components/ReturnsView";
import FinancesView from "./components/FinancesView";
import QuickTransactionModal from "./components/QuickTransactionModal";

import {
  INITIAL_INVENTORY,
  INITIAL_CUSTOMERS,
  INITIAL_RETURNS,
  ASSET_PERFORMANCES,
  TRANSLATIONS,
  INITIAL_CHECKLIST_TEMPLATES
} from "./data";
import { InventoryItem, Customer, ExpectedReturn, AssetPerformanceData, ChecklistTemplate } from "./types";

const SCHEMA_SQL = `-- TABLAS DE HEIRLOOM FORMAL PARA SUPABASE

-- 1. Tabla de Inventario
CREATE TABLE IF NOT EXISTS inventory (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  sku TEXT NOT NULL,
  size TEXT NOT NULL,
  price NUMERIC NOT NULL,
  status TEXT NOT NULL,
  image TEXT,
  notes TEXT,
  "nextAvailability" TEXT,
  "branchId" TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  "adjustmentHistory" JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 2. Tabla de Clientes
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  initials TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  tier TEXT NOT NULL,
  "rentCountToNextTier" INTEGER NOT NULL DEFAULT 0,
  chest TEXT,
  waist TEXT,
  inseam TEXT,
  neck TEXT,
  preferences TEXT,
  history JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 3. Tabla de Devoluciones Esperadas
CREATE TABLE IF NOT EXISTS returns (
  id TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL,
  "itemName" TEXT NOT NULL,
  sku TEXT NOT NULL,
  size TEXT NOT NULL,
  "deliveryTime" TEXT NOT NULL,
  "clientName" TEXT NOT NULL,
  status TEXT NOT NULL,
  image TEXT,
  checklist JSONB NOT NULL DEFAULT '{"manchas": false, "rasgaduras": false, "accesorios": false}'::jsonb,
  comments TEXT,
  "branchId" TEXT NOT NULL
);

-- 4. Tabla de Rendimiento Financiero
CREATE TABLE IF NOT EXISTS performances (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  "rentCount" INTEGER NOT NULL DEFAULT 0,
  "totalIncome" NUMERIC NOT NULL DEFAULT 0,
  "utilizationRate" NUMERIC NOT NULL DEFAULT 0,
  image TEXT,
  "branchId" TEXT NOT NULL
);

-- 5. Tabla de Plantillas de Lista de Verificación
CREATE TABLE IF NOT EXISTS checklist_templates (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- =======================================================
-- ROW LEVEL SECURITY (RLS) POLICIES FOR ALL TABLES
-- =======================================================

DO $$
DECLARE
  t text;
BEGIN
  FOR t IN SELECT unnest(ARRAY['customers', 'inventory', 'returns', 'performances', 'checklist_templates']) LOOP
    EXECUTE 'ALTER TABLE ' || quote_ident(t) || ' ENABLE ROW LEVEL SECURITY;';
    EXECUTE 'DROP POLICY IF EXISTS "Allow ALL for anon and authenticated" ON ' || quote_ident(t) || ';';
    EXECUTE 'CREATE POLICY "Allow ALL for anon and authenticated" ON ' || quote_ident(t) || ' FOR ALL TO authenticated, anon USING (true) WITH CHECK (true);';
  END LOOP;
END $$;`;

export default function App() {
  // Global States
  const [language, setLanguage] = useState<"ES" | "EN">("ES");
  const [activeBranchId, setActiveBranchId] = useState<string>("manhattan");
  const [currentTab, setCurrentTab] = useState<string>("rent_pos");
  const [searchVal, setSearchVal] = useState("");

  // Master lists
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [returnsList, setReturnsList] = useState<ExpectedReturn[]>(INITIAL_RETURNS);
  const [performances, setPerformances] = useState<AssetPerformanceData[]>(ASSET_PERFORMANCES);
  const [checklistTemplates, setChecklistTemplates] = useState<ChecklistTemplate[]>(INITIAL_CHECKLIST_TEMPLATES);

  // Active customer in POS state
  const [activeCustomer, setActiveCustomer] = useState<Customer>(INITIAL_CUSTOMERS[0]);

  // Modal & Toast Alerts
  const [quickTransactionOpen, setQuickTransactionOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "warning" | "info" } | null>(null);

  // Supabase Sync States
  const [dbConfig, setDbConfig] = useState<{ configured: boolean; url: string | null } | null>(null);
  const [dbStatus, setDbStatus] = useState<"checking" | "unconfigured" | "connected" | "missing_tables" | "error">("checking");
  const [dbLoading, setDbLoading] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const t = TRANSLATIONS[language];

  // Helper trigger for custom toasts
  const triggerToast = (message: string, type: "success" | "warning" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Helper row-saving to database backend proxy (upsert)
  const saveRowToDb = async (table: string, rowRecord: any): Promise<{ success: boolean; error?: string }> => {
    if (dbStatus !== "connected") return { success: true };
    try {
      const res = await fetch(`/api/db/${table}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rowRecord)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg = data.error || `Failed with status ${res.status}`;
        console.error(`[Supabase DB Error] Table: ${table}, Message: ${errMsg}, Code: ${data.code || "unknown"}`);
        return { success: false, error: errMsg };
      }
      return { success: true };
    } catch (err: any) {
      const errMsg = err.message || String(err);
      console.error(`[Sync Network Error] Table: ${table}:`, err);
      return { success: false, error: errMsg };
    }
  };

  // Helper row-insertion to database backend proxy (direct insert)
  const insertRowToDb = async (table: string, rowRecord: any): Promise<{ success: boolean; error?: string }> => {
    if (dbStatus !== "connected") return { success: true };
    try {
      const res = await fetch(`/api/db/${table}/insert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rowRecord)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg = data.error || `Failed with status ${res.status}`;
        console.error(`[Supabase Insert DB Error] Table: ${table}, Message: ${errMsg}, Code: ${data.code || "unknown"}`);
        return { success: false, error: errMsg };
      }
      return { success: true };
    } catch (err: any) {
      const errMsg = err.message || String(err);
      console.error(`[Insert Sync Network Error] Table: ${table}:`, err);
      return { success: false, error: errMsg };
    }
  };

  // Helper row-deletion in database backend proxy
  const deleteRowFromDb = async (table: string, id: string) => {
    if (dbStatus !== "connected") return;
    try {
      const res = await fetch(`/api/db/${table}/${id}`, {
        method: "DELETE"
      });
      if (!res.ok) {
        console.warn(`[Sync Warning] Failed to delete row in ${table}:`, await res.text());
      }
    } catch (err) {
      console.error(`[Sync Error] Delete connection failed for ${table}:`, err);
    }
  };

  const loadFromDb = async () => {
    setDbLoading(true);
    try {
      const configRes = await fetch("/api/config");
      const config = await configRes.json();
      setDbConfig(config);

      if (!config.configured) {
        setDbStatus("unconfigured");
        setDbLoading(false);
        return;
      }

      // Check inventory first to verify if database tables exist
      const invRes = await fetch("/api/db/inventory");
      if (!invRes.ok) {
        const errData = await invRes.json();
        if (errData.error && (errData.error.includes("relation") || errData.error.includes("does not exist") || errData.code === "PGRST116")) {
          setDbStatus("missing_tables");
        } else {
          setDbStatus("error");
        }
        setDbLoading(false);
        return;
      }

      // Fetch all tables in parallel
      const [inv, cust, rets, perfs, temps] = await Promise.all([
        fetch("/api/db/inventory").then((r) => r.json()),
        fetch("/api/db/customers").then((r) => r.json()),
        fetch("/api/db/returns").then((r) => r.json()),
        fetch("/api/db/performances").then((r) => r.json()),
        fetch("/api/db/checklist_templates").then((r) => r.json()).catch(() => [])
      ]);

      if (Array.isArray(inv) && Array.isArray(cust) && Array.isArray(rets) && Array.isArray(perfs)) {
        if (inv.length > 0) setInventory(inv);
        if (cust.length > 0) {
          setCustomers(cust);
          setActiveCustomer(cust[0]);
        }
        if (rets) setReturnsList(rets);
        if (perfs.length > 0) setPerformances(perfs);
        if (Array.isArray(temps) && temps.length > 0) setChecklistTemplates(temps);

        setDbStatus("connected");
      } else {
        setDbStatus("error");
      }
    } catch (err) {
      console.error("Error connecting to database:", err);
      setDbStatus("error");
    } finally {
      setDbLoading(false);
    }
  };

  const seedDatabase = async () => {
    setDbLoading(true);
    try {
      const syncTable = async (name: string, items: any[]) => {
        const res = await fetch(`/api/db/${name}/sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items })
        });
        if (!res.ok) {
          throw new Error(`Failed to sync ${name}: ${await res.text()}`);
        }
      };

      await syncTable("inventory", INITIAL_INVENTORY);
      await syncTable("customers", INITIAL_CUSTOMERS);
      await syncTable("returns", INITIAL_RETURNS);
      await syncTable("performances", ASSET_PERFORMANCES);
      await syncTable("checklist_templates", INITIAL_CHECKLIST_TEMPLATES);

      triggerToast(
        language === "ES"
          ? "Base de datos de Supabase sembrada con éxito."
          : "Supabase database seeded successfully.",
        "success"
      );

      await loadFromDb();
    } catch (err: any) {
      triggerToast(
        language === "ES" ? `Error al sembrar: ${err.message}` : `Seeding failed: ${err.message}`,
        "warning"
      );
    } finally {
      setDbLoading(false);
    }
  };

  React.useEffect(() => {
    loadFromDb();
  }, []);

  // State Handler: Add new inventory stock
  const handleAddNewItem = async (newItem: Omit<InventoryItem, "id">): Promise<{ success: boolean; error?: string }> => {
    const id = `item-${Date.now()}`;
    const itemWithId: InventoryItem = { ...newItem, id };

    setInventory([itemWithId, ...inventory]);

    // Also inject into performances dynamically to show in finance report card
    const newPerformance: AssetPerformanceData = {
      id: `perf-${Date.now()}`,
      name: newItem.name,
      category: newItem.category,
      rentCount: 0,
      totalIncome: 0,
      utilizationRate: 0,
      image: newItem.image,
      branchId: newItem.branchId || activeBranchId
    };
    setPerformances([newPerformance, ...performances]);

    // Sync to database
    const dbRes = await saveRowToDb("inventory", itemWithId);
    await saveRowToDb("performances", newPerformance);

    if (dbRes && !dbRes.success) {
      console.error("❌ Failed to save new item in Supabase via handleAddNewItem:", dbRes.error);
      return { success: false, error: dbRes.error };
    }

    triggerToast(
      language === "ES"
        ? `Prenda "${newItem.name}" agregada con éxito`
        : `Successfully added luxury item "${newItem.name}"`
    );
    return { success: true };
  };

  // State Handler: Edit existing inventory details
  const handleUpdateItem = (id: string, updatedFields: Partial<InventoryItem>) => {
    let updatedObj: InventoryItem | null = null;
    const nextInv = inventory.map((item) => {
      if (item.id === id) {
        updatedObj = { ...item, ...updatedFields };
        return updatedObj;
      }
      return item;
    });
    setInventory(nextInv);

    if (updatedObj) {
      saveRowToDb("inventory", updatedObj);
    }

    // Update performances too
    setPerformances(
      performances.map((perf) => {
        const item = inventory.find((it) => it.id === id);
        if (item && perf.name === item.name) {
          const updatedPerf = { ...perf, name: updatedFields.name || perf.name };
          saveRowToDb("performances", updatedPerf);
          return updatedPerf;
        }
        return perf;
      })
    );

    triggerToast(
      language === "ES"
        ? "Especificaciones de inventario actualizadas correctamente"
        : "Inventory specifications adjusted successfully"
    );
  };

  // State Handler: Process fabric returns
  const handleProcessReturn = (
    returnId: string, 
    actionType: "clean" | "restock", 
    notes: string,
    checklistResults?: { taskName: string; completed: boolean; timestamp: string; }[]
  ) => {
    const returnItem = returnsList.find((r) => r.id === returnId);
    if (!returnItem) return;

    // Remove from active expected returns list
    setReturnsList(returnsList.filter((r) => r.id !== returnId));
    deleteRowFromDb("returns", returnId);

    // Put item back into stock or send to dry cleaning
    setInventory(
      inventory.map((item) => {
        if (item.sku === returnItem.sku) {
          const nextQty = actionType === "restock" ? item.quantity + 1 : item.quantity;
          const updatedItem = {
            ...item,
            quantity: nextQty,
            status: actionType === "restock" ? ("Disponible" as const) : ("Dañado" as const),
            notes: actionType === "clean" ? (language === "ES" ? "En mantenimiento / tintorería" : "Dry cleaning lane") : undefined
          };
          saveRowToDb("inventory", updatedItem);
          return updatedItem;
        }
        return item;
      })
    );

    // Update historical logs in active client record
    setCustomers(
      customers.map((c) => {
        if (c.name === returnItem.clientName) {
          const updatedCust = {
            ...c,
            history: [
              {
                id: `hist-${Date.now()}`,
                itemName: returnItem.itemName,
                event: "Gala de Alta Sociedad",
                dates: "Devuelto Hoy",
                image: returnItem.image,
                sku: returnItem.sku,
                status: "DEVUELTO",
                return_checklist_results: checklistResults || [],
                return_notes: notes
              },
              ...c.history
            ]
          };
          saveRowToDb("customers", updatedCust);
          return updatedCust;
        }
        return c;
      })
    );

    triggerToast(
      actionType === "restock"
        ? (language === "ES" ? `"${returnItem.itemName}" devuelto a stock rápidamente.` : `"${returnItem.itemName}" cleared and restocked.`)
        : (language === "ES" ? `Ficha enviada a lavandería: "${returnItem.itemName}"` : `Laundry ticket submitted: "${returnItem.itemName}"`),
      "success"
    );
  };

  const handleUpdateChecklistTemplate = (updatedTemplate: ChecklistTemplate) => {
    setChecklistTemplates(
      checklistTemplates.map((t) => (t.id === updatedTemplate.id ? updatedTemplate : t))
    );
    saveRowToDb("checklist_templates", updatedTemplate);
    triggerToast(
      language === "ES"
        ? "Plantilla de verificación actualizada en Supabase."
        : "Checklist template updated in Supabase.",
      "success"
    );
  };

  // State Handler: Update customer sizers profile
  const handleUpdateCustomerSizes = (
    id: string,
    chest: string,
    waist: string,
    inseam: string,
    neck: string,
    preferences: string
  ) => {
    const nextCusts = customers.map((c) => {
      if (c.id === id) {
        const updated = { ...c, chest, waist, inseam, neck, preferences };
        saveRowToDb("customers", updated);
        return updated;
      }
      return c;
    });
    setCustomers(nextCusts);

    const activeMatch = nextCusts.find((c) => c.id === id);
    if (activeMatch) {
      setActiveCustomer(activeMatch);
    }

    triggerToast(
      language === "ES"
        ? "Ficha de tallas antropométrica guardada con éxito."
        : "Anthropomorphic sizer profiles stored successfully in directory."
    );
  };

  // State Handler: Register/Add a brand new Customer
  const handleRegisterNewCustomer = async (newCustData: {
    name: string;
    email: string;
    phone: string;
    chest: string;
    waist: string;
    inseam: string;
    neck: string;
    preferences: string;
  }): Promise<{ success: boolean; error?: string }> => {
    const initials = newCustData.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 3) || "C";

    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      name: newCustData.name,
      initials,
      phone: newCustData.phone,
      email: newCustData.email,
      tier: "MIEMBRO",
      rentCountToNextTier: 15,
      chest: newCustData.chest || "-",
      waist: newCustData.waist || "-",
      inseam: newCustData.inseam || "-",
      neck: newCustData.neck || "-",
      preferences: newCustData.preferences || "",
      history: []
    };

    // Attempt registration in database first if connected
    if (dbStatus === "connected") {
      const resultObj = await insertRowToDb("customers", newCustomer);
      if (!resultObj.success) {
        console.error("❌ Failed to register new customer in Supabase:", resultObj.error);
        return { success: false, error: resultObj.error };
      }
    }

    const nextCustomers = [newCustomer, ...customers];
    setCustomers(nextCustomers);
    setActiveCustomer(newCustomer);

    triggerToast(
      language === "ES"
        ? `Cliente "${newCustData.name}" registrado con éxito`
        : `Customer "${newCustData.name}" added successfully`
    );
    return { success: true };
  };

  // State Handler: POS order Checkout confirmation
  const handleConfirmRentalOrder = (items: InventoryItem[], surcharge: number, total: number) => {
    if (items.length === 0) return;

    // Decrement quantity and update status if depleted
    const rentIds = items.map((it) => it.id);
    setInventory(
      inventory.map((item) => {
        if (rentIds.includes(item.id)) {
          const nextQty = Math.max(0, item.quantity - 1);
          const nextStatus = nextQty === 0 ? ("Agotado" as const) : ("Disponible" as const);
          const updated = {
            ...item,
            quantity: nextQty,
            status: nextStatus,
            nextAvailability: nextQty === 0 ? "Agotado hoy" : item.nextAvailability
          };
          saveRowToDb("inventory", updated);
          return updated;
        }
        return item;
      })
    );

    // Increment financial performance matrix
    setPerformances(
      performances.map((perf) => {
        const matched = items.some((it) => it.name === perf.name);
        if (matched) {
          const updatedPerf = {
            ...perf,
            rentCount: perf.rentCount + 1,
            totalIncome: perf.totalIncome + 245,
            utilizationRate: Math.min(perf.utilizationRate + 8, 98)
          };
          saveRowToDb("performances", updatedPerf);
          return updatedPerf;
        }
        return perf;
      })
    );

    // Append return schedule ticket
    const newReturns = items.map((item) => ({
      id: `ret-${Date.now()}-${item.sku}`,
      orderId: `RET-${Math.floor(1000 + Math.random() * 9000)}`,
      itemName: item.name,
      sku: item.sku,
      size: item.size,
      status: "Pendiente" as const,
      deliveryTime: "Falta de Retorno",
      clientName: activeCustomer.name,
      image: item.image,
      comments: "",
      branchId: activeBranchId,
      checklist: { manchas: false, rasgaduras: false, accesorios: false }
    }));

    setReturnsList([...newReturns, ...returnsList]);
    newReturns.forEach((ret) => {
      saveRowToDb("returns", ret);
    });

    // Send successful confirmation Toast
    triggerToast(
      language === "ES"
        ? `Alquiler Completo para ${activeCustomer.name} (${items.length} prendas) por S/ ${total.toFixed(2)}`
        : `Rental Logged for ${activeCustomer.name} (${items.length} items) total S/ ${total.toFixed(2)}`,
      "success"
    );
  };

  // Start checkout instantly for specific client on gold status click
  const handleStartNewRentalForCustomer = (candidate: Customer) => {
    setActiveCustomer(candidate);
    setCurrentTab("rent_pos");
    triggerToast(
      language === "ES"
        ? `Canasta activa para ${candidate.name}`
        : `Cart binded to client registry of ${candidate.name}`
    );
  };

  // Quick transaction Fast checkout
  const handleConfirmQuickRental = (customerId: string, itemId: string) => {
    const cust = customers.find((c) => c.id === customerId);
    const item = inventory.find((i) => i.id === itemId);

    if (cust && item) {
      handleConfirmRentalOrder([item], 0, item.price);
    }
  };

  // Navigation Swaps on Search bar filter matching
  const handleGlobalSearch = (val: string) => {
    setSearchVal(val);
  };

  const handleLogoutSim = () => {
    triggerToast(
      language === "ES" ? "Saliendo de la terminal..." : "Logging out associated store Terminal...",
      "info"
    );
  };

  // Custom tab router dispatcher
  const renderTabContent = () => {
    switch (currentTab) {
      case "rent_pos":
        return (
          <RentalsView
            language={language}
            customers={customers}
            activeCustomer={activeCustomer}
            setActiveCustomer={setActiveCustomer}
            inventory={inventory.filter((item) => item.branchId === activeBranchId)}
            onConfirmRentalOrder={handleConfirmRentalOrder}
            activeBranchId={activeBranchId}
          />
        );
      case "inventory":
        return (
          <InventoryView
            language={language}
            inventory={inventory.filter((item) => item.branchId === activeBranchId)}
            onAddNewItem={handleAddNewItem}
            onUpdateItem={handleUpdateItem}
            activeBranchId={activeBranchId}
          />
        );
      case "customers":
        return (
          <CustomersView
            language={language}
            customers={customers}
            selectedCustomerId={activeCustomer.id}
            setSelectedCustomerId={(id) => {
              const matched = customers.find((c) => c.id === id);
              if (matched) setActiveCustomer(matched);
            }}
            onUpdateCustomerSizes={handleUpdateCustomerSizes}
            onStartNewRentalForCustomer={handleStartNewRentalForCustomer}
            onAddCustomer={handleRegisterNewCustomer}
          />
        );
      case "returns":
        return (
          <ReturnsView
            language={language}
            returnsList={returnsList.filter((ret) => ret.branchId === activeBranchId)}
            inventory={inventory.filter((item) => item.branchId === activeBranchId)}
            onProcessReturn={handleProcessReturn}
            checklistTemplates={checklistTemplates}
            onUpdateChecklistTemplate={handleUpdateChecklistTemplate}
          />
        );
      case "finances":
        return (
          <FinancesView
            language={language}
            performances={performances.filter((perf) => perf.branchId === activeBranchId)}
          />
        );
      default:
        return (
          <div className="p-12 text-center text-on-surface-variant font-medium text-xs">
            {language === "ES" ? "Módulo en construcción" : "Workspace under active compilation."}
          </div>
        );
    }
  };

  return (
    <div id="full-viewport-container" className="h-screen w-screen bg-slate-50 flex overflow-hidden font-sans">
      {/* Sidebar navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          // Auto scroll reset
          const el = document.getElementById("main-render-canvas");
          if (el) el.scrollTop = 0;
        }}
        language={language}
        onOpenQuickTransaction={() => setQuickTransactionOpen(true)}
        onLogout={handleLogoutSim}
      />

      {/* Main dynamic viewport panel container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top bar header */}
        <Header
          language={language}
          setLanguage={setLanguage}
          onSearch={handleGlobalSearch}
          activeBranchId={activeBranchId}
          setActiveBranchId={setActiveBranchId}
          dbStatus={dbStatus}
          onOpenSql={() => setShowSqlModal(true)}
        />

        {/* Global Toast success alert overlay */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="absolute top-24 right-8 z-50 flex items-center gap-3 bg-[#111827] text-white py-3 px-5 rounded-xl shadow-2xl border border-white/10"
            >
              <CheckCircle2 className="w-5 h-5 text-green-400 stroke-[2.5]" />
              <span className="text-xs font-bold font-sans tracking-wide">
                {toast.message}
              </span>
              <button
                onClick={() => setToast(null)}
                className="ml-3 hover:bg-white/10 p-1 rounded-full text-white/50 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic component canvas */}
        <main
          id="main-render-canvas"
          className="flex-1 overflow-hidden h-full flex flex-col relative"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="flex-shrink-0 flex-1 flex flex-col h-full overflow-hidden"
            >
              {renderTabContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Quick transaction trigger overlay modal */}
      <QuickTransactionModal
        isOpen={quickTransactionOpen}
        onClose={() => setQuickTransactionOpen(false)}
        language={language}
        customers={customers}
        inventory={inventory.filter((item) => item.branchId === activeBranchId)}
        onConfirmQuickRental={handleConfirmQuickRental}
      />

      {/* Supabase Dynamic SQL setup guide and status utility modal */}
      {showSqlModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-slate-900 px-6 py-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-xs tracking-wide uppercase">
                  {language === "ES" ? "Integración de Base de Datos Supabase" : "Supabase Connection & Schema Hub"}
                </h3>
              </div>
              <button
                onClick={() => setShowSqlModal(false)}
                className="text-white/70 hover:text-white hover:bg-white/15 p-1 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
              {/* Credentials guide panel */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  {language === "ES" ? "1. Configurar Credenciales de Supabase" : "1. Bind Supabase Secrets"}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {language === "ES" 
                    ? "Para conectar Heirloom Formal a su propio proyecto de Supabase, declare las siguientes variables de entorno utilizando el panel de Configuración / Secrets de AI Studio:" 
                    : "To securely attach your dynamic database, register the following custom key fields inside your AI Studio Workspace Secrets:"}
                </p>
                <div className="bg-slate-900 text-slate-300 p-3 rounded-lg text-xs font-mono select-all">
                  <p>SUPABASE_URL="https://your-project.supabase.co"</p>
                  <p>SUPABASE_ANON_KEY="your-anon-key-here"</p>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-bold">
                  <span className="text-slate-500">{language === "ES" ? "Estado de Conexión:" : "Active Status:"}</span>
                  {dbStatus === "connected" ? (
                    <span className="text-emerald-600">● {language === "ES" ? "Conectado" : "Connected"}</span>
                  ) : dbStatus === "unconfigured" ? (
                    <span className="text-amber-600">● {language === "ES" ? "Sin Configurar (Utilizando Almacenamiento Local)" : "Unconfigured (Using Offline Memory)"}</span>
                  ) : dbStatus === "missing_tables" ? (
                    <span className="text-amber-600">● {language === "ES" ? "Conectado (Requiere SQL)" : "Connected (Requires Tables Creation)"}</span>
                  ) : (
                    <span className="text-rose-600">● {language === "ES" ? "Error" : "Error"}</span>
                  )}
                </div>
              </div>

              {/* SQL table generator query panel */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    {language === "ES" ? "2. Crear Tablas en Supabase (Editor SQL)" : "2. Initialize Schema (SQL Editor)"}
                  </h4>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(SCHEMA_SQL);
                      setCopiedSql(true);
                      setTimeout(() => setCopiedSql(false), 2000);
                    }}
                    className="flex items-center gap-1 text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg border border-slate-200 transition-colors cursor-pointer shadow-sm"
                  >
                    {copiedSql ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{language === "ES" ? "¡Copiado!" : "Copied!"}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                        <span>{language === "ES" ? "Copiar SQL" : "Copy SQL"}</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {language === "ES"
                    ? "Abra la pestaña 'SQL Editor' en su panel de Supabase, pegue el siguiente script para inicializar la base de datos de Heirloom Formal, y haga clic en 'Run':"
                    : "Copy and run the query script underneath inside your Supabase dashboard Sql Editor utility to provision tables structure:"}
                </p>
                <div className="relative">
                  <pre className="bg-slate-900 border border-slate-800 text-emerald-400 p-4 rounded-xl text-[10px] font-mono leading-relaxed max-h-48 overflow-y-auto custom-scrollbar select-all">
                    {SCHEMA_SQL}
                  </pre>
                </div>
              </div>

              {/* Database seeder & reset panel */}
              {dbStatus !== "unconfigured" && (
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    {language === "ES" ? "3. Cargar Catálogo de Demostración" : "3. Seed Standard Mock Records"}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {language === "ES"
                      ? "Una vez ejecutado el script SQL anterior, puede sembrar instantáneamente su base de datos de Supabase con nuestro catálogo inicial de 6 prendas de lujo, registros históricos de clientes, devoluciones y reportes financieros."
                      : "After executing the Sql layout query, you can instantly populate your empty tables with Heirloom's preset default luxury items catalog, customers metrics, and financial records logs:"}
                  </p>
                  <button
                    onClick={seedDatabase}
                    disabled={dbLoading}
                    className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-xs rounded-lg shadow transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {dbLoading ? (
                      <span className="w-3.5 h-3.5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Database className="w-3.5 h-3.5" />
                    )}
                    <span>{language === "ES" ? "Sembrar Datos en Supabase" : "Sync & Seed Default Catalog"}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowSqlModal(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs tracking-wider uppercase rounded-lg shadow-sm transition-all cursor-pointer"
              >
                {language === "ES" ? "Cerrar" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
