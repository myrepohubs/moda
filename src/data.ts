/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Customer, InventoryItem, ExpectedReturn, AssetPerformanceData, Branch } from "./types";

export const STAFF_MEMBER = {
  name: "Alexander Sterling",
  role: "Asociado Senior",
  roleEn: "Senior Associate",
  profilePic: "https://lh3.googleusercontent.com/aida-public/AB6AXuBZXXzvfm6NNomRxcfEOMYETIXuIkQx0gWH8fkyQGgeeorK1zlh6crJxe6ziCbjq2GyztSo9d-xwnUDFrFOESH8llJll-wNXia2TE4c3FPcAD47-FACMVrpIgapUnbVD7xOfaESIRXacsavsr7m-rd62SAehGIEQuvQztFgmBFrg0PYLile_QnzUB7x4q7Rz2zGHAiQwCqVUnHA1lPCYtSUWdQ9aYX1QprR-_BVaKIls1aq27ySWRaWtj8uBQQyZfExP4vNJE12YD8"
};

export const BRANCHES: Branch[] = [
  { id: "manhattan", name: "Manhattan", city: "New York" },
  { id: "miami", name: "Miami", city: "Miami" }
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: "tx-b-1042",
    name: "Esmoquin Negro Clásico",
    category: "Esmóquines",
    sku: "TX-B-1042",
    size: "42R",
    price: 195,
    status: "Disponible",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuB1Zx2_z_YEXy51IJilYTK0NUU2FoUDUbHQgb4xVybdlj-KTRpPzK1Z5COYCCVd3WBAasnQUWAA6BBl-BPVbUjDbgWX-jWbzEhIIqlaZ2Qtn6CNBtDFfdNGW0IiVSG2_hHppxT2zeUeJ8dyisLCNhVpYyKusJVI0R1ohm2c8XnQBuo2ARV__brU0cK2J8hOCr5Jm4yWu8LkNqgX-i5mSpBwBDAwmzFAf-xReqgnX5s80aBgNERVBT4d7SGbU2qPMejv-BCnYp8g7ao",
    nextAvailability: "Ahora",
    branchId: "manhattan",
    quantity: 12,
    adjustmentHistory: []
  },
  {
    id: "tx-40r-mn-01",
    name: "Solapa de Pico Azul Medianoche",
    category: "Esmóquines",
    sku: "TX-40R-MN-01",
    size: "40R",
    price: 245,
    status: "Disponible",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDH7px8FIiOwjpcFNkMxEn3Unia-4AAoIp8LdvdqpzqK7cnuw_RfHBAtqve-D822AkZtUQIp_buZEkQHewDMXtQpdxN-DPrXdLygusJCjLRmdtFu6lRcmCj15PpAGvZQR_mKEdGecR68hMHQVZ_zXVjJAOpROeLUj_0BaqNgNj_O4pzTdv8mttxpuEJTYSVwKKQ9h4LdJ5he5li2us8re1T8BWpTxLVxIT9MBY0MZZSwbKgULjzLlP6t8G3Txktx5080e_qpJfaPx4",
    nextAvailability: "Ahora",
    branchId: "manhattan",
    quantity: 8,
    adjustmentHistory: []
  },
  {
    id: "gw-e-008",
    name: "Vestido de Noche Esmeralda",
    category: "Vestidos de Noche",
    sku: "GW-E-008",
    size: "Talla 8",
    price: 295,
    status: "Disponible",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuC46hPeSCfdXd-I9MPNxXUdHJ-3YzdeeiRpSQ4SISx1wEkFbPp0x2JPkExb-Ge-KbVaDmbgg2LdxehzCqzICWAIc2PXfQYnt6noR64oJu0QlC-wk3TRqwz1X5C-Be_4_8yE5nrAdLaR3kSKLPD-w-irkhSacwSc0JU_cR3UQJTKcY46mul7TP1AVDMnFf3EfENOVHITIufLnO1PumacopXtnCHSEFZDzVzwfxwtib566xyIn29cFT0KEdVjJmAWbWKOrNV-W-lOBtQ",
    nextAvailability: "24 Oct, 2023",
    branchId: "manhattan",
    quantity: 5,
    adjustmentHistory: []
  },
  {
    id: "ac-c-01",
    name: "Juego de Gemelos de Ónix",
    category: "Accesorios",
    sku: "AC-C-01",
    size: "Talla Única",
    price: 35,
    status: "Disponible",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDTCshVmhTmgnEc0OcaAGbXuQLcdgTbbjDv014usjq4nqDH9NUkVEiRR0JHbtMe4GzqPiQ8Yv1VRnyESEFTEzDfd37m1coyit-wtodzbXn4ydA4Idy9-jXT_VeTcPq19PFsXMAvjFe8m1dvric1-Or-NwK9WRhjeA60FdzB7-mbwqP3HlWH2VYiIIM9aSJz6PkpDMnvz26oViVFykUPU9fVCyzQstqDYdaR84SiSKNoicgl07LqblDGL9f6CUZm8e8YGZ6WCgnkGr8",
    nextAvailability: "Mañana",
    branchId: "manhattan",
    quantity: 15,
    adjustmentHistory: []
  },
  {
    id: "tx-w-040",
    name: "Chaqueta de Cena Blanca",
    category: "Esmóquines",
    sku: "TX-W-040",
    size: "40R",
    price: 220,
    status: "Dañado",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAHA20x_YkLUMBEhI9LtBv9U3ooGVsIInm4GlA8j45DnRJcal03o5FWUEQikIZskEPjRN8rlqR5NnPfut7wlfjpRmfe049peVpcVkHRpOIVkFZfRPBQvoQJlOZEccpuRjeVp-x8JbkW1Mluq4vL0ljx7yTkVop07LQwyOVTzuRKBAL_brVXfhJvkDO0V4QxdAzGG4LrBIKHAi_MTxNFb4Y2ZjOr_mvls_zwo0tGzm6sKPPeLjZ-rLUuYanSJw_N-9OZldu09g2B-nA",
    notes: "Pequeño desgarro en la manga",
    nextAvailability: "Por definir",
    branchId: "miami",
    quantity: 1,
    adjustmentHistory: []
  },
  {
    id: "tx-40r-bk-05",
    name: "Ónix Clásico",
    category: "Esmóquines",
    sku: "TX-40R-BK-05",
    size: "40R",
    price: 195,
    status: "En Prueba",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDq2ocqoxO0xDVcFh4T_iko36rOUcLHpsjdHRNzZX7Y1xyvarAcv_yAdohTErvq_0fkFNdht5JqAVlCxSOJijO8iLPRzB5ratojRRi8pEMZbiyTrtu7T_9YsxbZ5O1gd3bkYnkH8rO1jqbLPJczdRkGBSd8spwKm3ZSKsv13shTfOAN8ch3ZwVOQ9KFuSb0TTPlHmR41_iJ2swNhbUL054MKoQ2NMWC2_44vMSEkF5nVHk9wvwcMn-5-Ixq8vtkkGO6FHPYt4Wd__c",
    nextAvailability: "Bloqueado",
    branchId: "miami",
    quantity: 3,
    adjustmentHistory: []
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: "cust-1",
    name: "Julian Davenport",
    initials: "JD",
    phone: "+1 (555) 019-2834",
    email: "j.davenport@example.com",
    tier: "Nivel Oro",
    rentCountToNextTier: 14,
    chest: "42R",
    waist: "34",
    inseam: "32",
    neck: "16.5",
    preferences: "Prefiere un corte moderno, ligeramente más ajustado en los pantalones. Requiere alteraciones menores en la manga izquierda (acortar 0.5\").",
    history: [
      {
        id: "hist-1",
        itemName: "Esmoquin Clásico Solapa de Pico",
        sku: "TX-42R-PL",
        status: "DEVUELTO",
        dates: "14 dic - 17 dic, 2023",
        event: "Gala Benéfica de Invierno",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCDSe6qFxFz4flu5y7Ta4a1FzmRMNHafBlJU9VLh-WkmFTigoKq4DHPWTfC0gzT6x0MkTRktcpcu2SrEyCWY_EGaEXGHLNjB9SNwrh74Qdta6hsTL2b0F8f9I8T2DwIKNyIXZPzDOHuJwIpPrd8Ln8ST56PIWyg5T7VMD6RHheU1tvHYBOrw_5pxz-4gyNZKAw8tUTXUDCr-4wXJ-XIpoL-ctK2dhMyHfNVgZdVPM2sqgzFLmXf7s-f3HeSaK_UatZaGPWCHOgrOdk"
      },
      {
        id: "hist-2",
        itemName: "Chaqueta de Cena Azul Medianoche",
        sku: "TX-42R-MN",
        status: "DEVUELTO",
        dates: "02 sep - 05 sep, 2023",
        event: "Ceremonia de Premios Corporativos",
      },
      {
        id: "hist-3",
        itemName: "Esmoquin Marfil Solapa Chal",
        sku: "TX-42R-CH",
        status: "DEVUELTO",
        dates: "10 jun - 14 jun, 2023",
        event: "Boda de Verano"
      }
    ]
  },
  {
    id: "cust-2",
    name: "Eleanor Sterling",
    initials: "ES",
    phone: "+1 (555) 847-1029",
    email: "e.sterling@example.com",
    tier: "MIEMBRO",
    rentCountToNextTier: 2,
    chest: "38R",
    waist: "31",
    inseam: "30",
    neck: "15.0",
    preferences: "Corte clásico regular. Sin alteraciones requeridas. Prefiere botones de repuesto.",
    history: [
      {
        id: "hist-4",
        itemName: "Vestido de Noche Esmeralda",
        sku: "GW-E-008",
        status: "DEVUELTO",
        dates: "12 oct - 15 oct, 2023",
        event: "Cena de Gala Anual"
      }
    ]
  },
  {
    id: "cust-3",
    name: "Marcus Wright",
    initials: "MW",
    phone: "+1 (555) 334-9182",
    email: "m.wright@example.com",
    tier: "PLATINO",
    rentCountToNextTier: 19,
    chest: "44L",
    waist: "36",
    inseam: "34",
    neck: "17.0",
    preferences: "Corte entallado de sastre (Slim fit). Requiere manga extra larga.",
    history: []
  },
  {
    id: "cust-4",
    name: "Victoria Tran",
    initials: "VT",
    phone: "+1 (555) 765-4321",
    email: "v.tran@example.com",
    tier: "MIEMBRO",
    rentCountToNextTier: 5,
    chest: "Talla 4",
    waist: "26",
    inseam: "28",
    neck: "N/A",
    preferences: "Silueta entallada para vestidos de noche. Prefiere tirantes ajustables.",
    history: []
  },
  {
    id: "cust-5",
    name: "Robert Blackwood",
    initials: "RB",
    phone: "+1 (555) 112-9988",
    email: "r.blackwood@example.com",
    tier: "Nivel Oro",
    rentCountToNextTier: 8,
    chest: "40R",
    waist: "32",
    inseam: "31",
    neck: "16.0",
    preferences: "Esmoquin tradicional clásico negro. Botonadura simple.",
    history: []
  }
];

export const INITIAL_RETURNS: ExpectedReturn[] = [];

export const ASSET_PERFORMANCES: AssetPerformanceData[] = [
  {
    id: "ap-1",
    name: "Esmóquin de Solapa en Pico Azul Medianoche",
    category: "Esmóquines",
    rentCount: 42,
    totalIncome: 8358,
    utilizationRate: 84,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCLXPKeqErUINuTEb6uTU6ynsQnCNw-QscvBtS8TkYVggEGvbftg-ZTeJaCJo7sSuJyYYxca513gLSJLfADxXf5dqWJqJKdcDbbvsHmKpzundggFRwI9fqO4b1LKJEK3SXUVKq9_un-W7CeOqrgGyh5HlNcOuIDCoYVDWYCPtNEwDrZF4xsXvYFitdNiHmSroFn3UQUoL27fSaD8OqzwS4tW_P9JKCfJHxOWMXjOZL3f9tQ2Yk3SHUYjsDFoHAvQEHf1kTy3ic-AlA",
    branchId: "manhattan"
  },
  {
    id: "ap-2",
    name: "Vestido de Seda Clásico",
    category: "Vestidos",
    rentCount: 18,
    totalIncome: 5220,
    utilizationRate: 62,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDt38Qg-rcVnk_DAii8-UCh2youPiqQz5QDSjAGBevOQK-9B3nQqRB3TkIR_qbWK2B_zX6bKtrDIVdNFezLObYACwrY_oZvz4JkvdcqgJ0rB_yWkDvyZl7ltADuoSPy3fhuCDwnp3-eonbRZHd4boEWA6YplWLTW8kdx0d79ie80UIIOFj8-8UgJZJZo5soQA20FXIVJSwLdwR-yElv7YFLWfHRnbn6COUO20CEOAiHd1lsLyDkON_ksJjbxlS-yndYsUm2_LkoZqY",
    branchId: "manhattan"
  },
  {
    id: "ap-3",
    name: "Gemelos de Ónix",
    category: "Accesorios",
    rentCount: 56,
    totalIncome: 1344,
    utilizationRate: 92,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDTCshVmhTmgnEc0OcaAGbXuQLcdgTbbjDv014usjq4nqDH9NUkVEiRR0JHbtMe4GzqPiQ8Yv1VRnyESEFTEzDfd37m1coyit-wtodzbXn4ydA4Idy9-jXT_VeTcPq19PFsXMAvjFe8m1dvric1-Or-NwK9WRhjeA60FdzB7-mbwqP3HlWH2VYiIIM9aSJz6PkpDMnvz26oViVFykUPU9fVCyzQstqDYdaR84SiSKNoicgl07LqblDGL9f6CUZm8e8YGZ6WCgnkGr8",
    branchId: "miami"
  }
];

export const TRANSLATIONS: Record<string, Record<string, string>> = {
  ES: {
    // Nav Bar & Layout
    logo: "HEIRLOOM FORMAL",
    rental_pos: "Nuevo Alquiler",
    inventory: "Inventario",
    customers: "Clientes",
    returns: "Devoluciones",
    finances: "Finanzas e Informes",
    support: "Soporte",
    settings: "Configuración",
    quick_transaction: "Transacción Rápida",
    manhattan: "Tienda Principal Manhattan",
    terminal4: "Terminal 4",
    flagship: "Manhattan Flagship",
    global_search: "Búsqueda Global...",
    
    // Process Returns view
    proc_returns: "Procesar Devoluciones",
    scan_placeholder: "Escanee código de barras o ingrese SKU...",
    expected_today: "Devoluciones Esperadas Hoy",
    pendings_count: "12 Pendientes",
    overdue: "Atrasado",
    pending: "Pendiente",
    checklist_title: "Lista de Verificación",
    garment_state: "Estado de la Prenda",
    clean_spots: "Revisar Manchas",
    clean_spots_desc: "Inspeccionar solapas, puños y forro.",
    check_tears: "Revisar Rasgaduras",
    missing_accessories: "Accesorios Faltantes",
    missing_accessories_desc: "Verificar que la percha y la funda de la prenda estén presentes.",
    additional_notes: "Notas Adicionales",
    notes_placeholder: "Añada detalles del daño o notas aquí...",
    send_cleaning: "Enviar a Limpieza Profesional",
    mark_ready: "Marcar como Devuelto y Listo",
    
    // Finance view
    financial_dashboard: "Finanzas e Informes",
    search_analysis: "Buscar análisis...",
    metric_revenue: "Ingresos Totales",
    metric_revenue_projection: "Proyección mes actual",
    metric_volume: "Volumen de Alquiler",
    metric_volume_desc: "Reservas confirmadas",
    metric_pending: "Pagos Pendientes",
    metric_pending_desc: "8 facturas pendientes",
    metric_avg_order: "Valor Promedio de Pedido",
    metric_avg_order_desc: "Por compra exitosa",
    revenue_trends: "Tendencias de Ingresos",
    last_30_days: "Rendimiento últimos 30 días",
    category_revenue: "Ingresos por Categoría",
    asset_performance: "Rendimiento de Activos",
    utilization_desc: "Utilización de inventario y rendimiento de ingresos",
    btn_filters: "Filtros",
    col_asset: "Nombre de la Prenda",
    col_category: "Categoría",
    col_rentals: "Conteo de Alquileres",
    col_total: "Ingreso Total",
    col_utilization: "Tasa de Utilización",
    col_actions: "Acciones",
    export_report: "Exportar Informe",
    showing_assets: "Mostrando 1-3 de 42 activos",
    previous: "Anterior",
    next: "Siguiente",
    
    // Customers view
    customer_directory: "Directorio",
    search_customers: "Buscar por nombre, teléfono o ID...",
    customer_tier_gold: "NIVEL ORO",
    customer_tier_platinum: "PLATINO",
    customer_tier_member: "MIEMBRO",
    customer_id: "ID de Cliente",
    email_label: "Correo Electrónico",
    phone_label: "Teléfono",
    loyalty_state: "Estado de Lealtad",
    loyalty_sub: "14 alquileres para Platino",
    loyalty_cta: "Iniciar Nuevo Alquiler",
    sizing_profile: "Perfil de Tallas",
    last_update: "Última actualización: 12 oct, 2023",
    jacket_label: "Pecho / Chaqueta",
    waist_label: "Cintura",
    inseam_label: "Entrepierna",
    neck_label: "Cuello",
    fit_preferences: "Preferencias de Ajuste y Notas",
    rental_history: "Historial de Alquiler",
    status_returned: "DEVUELTO",
    view_full_history: "Ver Archivo Completo",
    
    // New Rental POS View
    new_rental_order: "Nuevo Pedido de Alquiler",
    filters_label: "FILTROS:",
    filter_size: "Talla: 40R",
    filter_color: "Color: Negro",
    add_filter: "Agregar Filtro",
    category_tuxedos: "Esmóquines",
    category_dresses: "Vestidos de Noche",
    category_accessories: "Accesorios",
    active_client: "Cliente Activo",
    rental_period: "Periodo de Alquiler",
    order_items: "Artículos del Pedido",
    custom_charge: "Cargo Personalizado",
    subtotal: "Subtotal",
    damage_fee: "Exención de Daños",
    taxes_label: "Impuesto",
    total: "TOTAL",
    confirm_rental: "Confirmar Alquiler",
    available_status: "DISPONIBLE",
    infitting_status: "EN PRUEBA"
  },
  EN: {
    // Nav Bar & Layout
    logo: "HEIRLOOM FORMAL",
    rental_pos: "New Rental",
    inventory: "Inventory",
    customers: "Customers",
    returns: "Returns",
    finances: "Finance Reports",
    support: "Support",
    settings: "Settings",
    quick_transaction: "Quick Order",
    manhattan: "Manhattan Main Store",
    terminal4: "Terminal 4",
    flagship: "Manhattan Flagship",
    global_search: "Global Search...",
    
    // Process Returns view
    proc_returns: "Process Returns",
    scan_placeholder: "Scan barcode or enter SKU...",
    expected_today: "Expected Returns Today",
    pendings_count: "12 Pending",
    overdue: "Overdue",
    pending: "Pending",
    checklist_title: "Inspection Checklist",
    garment_state: "Garment Condition",
    clean_spots: "Check Spots/Stains",
    clean_spots_desc: "Inspect lapels, cuffs, and lining.",
    check_tears: "Check Tears/Rips",
    missing_accessories: "Missing Accessories",
    missing_accessories_desc: "Confirm hanger and garment bag are returned.",
    additional_notes: "Additional Notes",
    notes_placeholder: "Add damage details or additional notes here...",
    send_cleaning: "Send to Professional Cleaners",
    mark_ready: "Mark as Returned & Ready",
    
    // Finance view
    financial_dashboard: "Finance & Reports",
    search_analysis: "Search analysis...",
    metric_revenue: "Total Revenue",
    metric_revenue_projection: "Current month projection",
    metric_volume: "Rental Volume",
    metric_volume_desc: "Confirmed bookings",
    metric_pending: "Pending Payments",
    metric_pending_desc: "8 pending invoices",
    metric_avg_order: "Average Order Value",
    metric_avg_order_desc: "Per successful checkout",
    revenue_trends: "Revenue Trends",
    last_30_days: "Last 30 days performance",
    category_revenue: "Revenue by Category",
    asset_performance: "Asset Performance",
    utilization_desc: "Inventory utilization and cash performance",
    btn_filters: "Filters",
    col_asset: "Garment Name",
    col_category: "Category",
    col_rentals: "Rental Count",
    col_total: "Total Revenue",
    col_utilization: "Utilization Rate",
    col_actions: "Actions",
    export_report: "Export Report",
    showing_assets: "Showing 1-3 of 42 assets",
    previous: "Previous",
    next: "Next",
    
    // Customers view
    customer_directory: "Directory",
    search_customers: "Search by name, phone or ID...",
    customer_tier_gold: "GOLD LEVEL",
    customer_tier_platinum: "PLATINUM",
    customer_tier_member: "MEMBER",
    customer_id: "Customer ID",
    email_label: "Email Address",
    phone_label: "Phone Number",
    loyalty_state: "Loyalty Status",
    loyalty_sub: "14 rentals to reach Platinum",
    loyalty_cta: "Start New Rental",
    sizing_profile: "Sizes Profile",
    last_update: "Last updated: Oct 12, 2023",
    jacket_label: "Chest / Jacket",
    waist_label: "Waist",
    inseam_label: "Inseam",
    neck_label: "Neck",
    fit_preferences: "Fit Preferences and Notes",
    rental_history: "Rental History",
    status_returned: "RETURNED",
    view_full_history: "View Full History",
    
    // New Rental POS View
    new_rental_order: "New Rental Order",
    filters_label: "FILTROS:",
    filter_size: "Size: 40R",
    filter_color: "Color: Black",
    add_filter: "Add Filter",
    category_tuxedos: "Tuxedos",
    category_dresses: "Evening Gowns",
    category_accessories: "Accessories",
    active_client: "Active Customer",
    rental_period: "Rental Period",
    order_items: "Order Items",
    custom_charge: "Custom Surcharge",
    subtotal: "Subtotal",
    damage_fee: "Damage Protection Waiver",
    taxes_label: "Estimated Tax",
    total: "TOTAL",
    confirm_rental: "Confirm Rental",
    available_status: "AVAILABLE",
    infitting_status: "IN FITTING"
  }
};

export const INITIAL_CHECKLIST_TEMPLATES = [
  {
    id: "temp-esm",
    category: "Esmóquines",
    items: [
      {
        id: "manchas-esm",
        label_es: "Revisar Manchas",
        label_en: "Inspect Spots",
        description_es: "Inspeccionar solapas, puños y forro.",
        description_en: "Inspect lapels, cuffs, and inner lining."
      },
      {
        id: "rasgaduras-esm",
        label_es: "Revisar Rasgaduras",
        label_en: "Inspect Tears",
        description_es: "Inspeccionar costuras, puños y abotonadura.",
        description_en: "Examine seams, cuffs, and buttons for damage."
      },
      {
        id: "completo-esm",
        label_es: "Estuche de Portatraje y Percha",
        label_en: "Garment Bag & Hanger",
        description_es: "Verificar la devolución del portatraje original de Heirloom.",
        description_en: "Verify return of the premium custom garment hanger and bag."
      }
    ]
  },
  {
    id: "temp-ves",
    category: "Vestidos de Noche",
    items: [
      {
        id: "manchas-ves",
        label_es: "Vaquilla y Manchas de Dobladillo",
        label_en: "Check Hemline Spots",
        description_es: "Inspeccionar la bastilla inferior para manchas de arrastre o suciedad.",
        description_en: "Thoroughly inspect the lower hemline for ground smudges or drag marks."
      },
      {
        id: "cierre-ves",
        label_es: "Inspeccionar Cremallera",
        label_en: "Check Zipper Smoothness",
        description_es: "Asegurar que la cremallera trasera funcione con suavidad y sin trabas.",
        description_en: "Test back hidden zipper slider and locking tab for continuous action."
      },
      {
        id: "pedreria-ves",
        label_es: "Revisar Apliques de Pedrería",
        label_en: "Examine Rhinestones & Beading",
        description_es: "Verificar hilos rotos, cuentas de cristal sueltas o lentejuelas faltantes.",
        description_en: "Verify loose glitter strands, sequins or delicate crystal accents."
      }
    ]
  },
  {
    id: "temp-acc",
    category: "Accesorios",
    items: [
      {
        id: "limpieza-acc",
        label_es: "Limpieza General del Metal",
        label_en: "Inspect Metal Polishing",
        description_es: "Eliminar huellas dactilares, aceites u oxidación del accesorio.",
        description_en: "Wipe down cuff links or pin studs to remove smudge/spots."
      },
      {
        id: "completo-acc",
        label_es: "Caja de Joyería Original",
        label_en: "Confirm Custom Case Present",
        description_es: "Asegurar estuche rígido, pañuelo de bolsillo o gemelos a juego.",
        description_en: "Confirm matching original packaging and retention box are present."
      }
    ]
  }
];

