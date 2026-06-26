import React from "react";
import {
  ShoppingCart,
  Shirt,
  Users,
  RotateCcw,
  DollarSign,
  Settings,
  HelpCircle,
  LogOut
} from "lucide-react";
import { STAFF_MEMBER, TRANSLATIONS } from "../data";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  language: "ES" | "EN";
  onOpenQuickTransaction: () => void;
  onLogout: () => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  language,
  onOpenQuickTransaction,
  onLogout
}: SidebarProps) {
  const t = TRANSLATIONS[language];

  const menuItems = [
    {
      id: "rent_pos",
      label: t.rental_pos,
      icon: ShoppingCart,
    },
    {
      id: "inventory",
      label: t.inventory,
      icon: Shirt,
    },
    {
      id: "customers",
      label: t.customers,
      icon: Users,
    },
    {
      id: "returns",
      label: t.returns,
      icon: RotateCcw,
    },
    {
      id: "finances",
      label: t.finances,
      icon: DollarSign,
    }
  ];

  return (
    <aside
      id="side-nav-bar"
      className="hidden md:flex flex-col bg-white border-r border-outline-variant/60 w-72 flex-shrink-0 h-full select-none"
    >
      {/* Brand Title block */}
      <div className="px-7 py-8 border-b border-outline-variant/60">
        <h1 className="font-sans font-bold text-lg text-primary tracking-tightest">
          HEIRLOOM FORMAL
        </h1>
        <p className="text-[10px] text-on-surface-variant font-medium tracking-widest uppercase opacity-70 mt-1">
          POS & GESTIÓN DE ATELIER
        </p>
      </div>

      {/* Employed User Profile block */}
      <div className="px-7 py-6 flex items-center gap-4 border-b border-outline-variant/60 bg-slate-50/50">
        <div className="relative">
          <img
            alt={STAFF_MEMBER.name}
            className="w-12 h-12 rounded-full border border-outline-variant/80 shadow-sm object-cover"
            src={STAFF_MEMBER.profilePic}
          />
          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-success border-2 border-white rounded-full" />
        </div>
        <div className="overflow-hidden">
          <p className="font-sans text-xs font-semibold text-on-surface truncate">
            {STAFF_MEMBER.name}
          </p>
          <p className="font-sans text-[10px] text-on-surface-variant italic mt-1 truncate">
            {language === "ES" ? STAFF_MEMBER.role : STAFF_MEMBER.roleEn}
          </p>
        </div>
      </div>

      {/* Master Navigation links */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentTab === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => setCurrentTab(item.id)}
                  className={`w-full text-left flex items-center gap-4 px-7 py-4 text-xs font-medium transition-all duration-300 relative group cursor-pointer ${
                    isActive
                      ? "text-primary bg-primary/5 font-extrabold border-l-4 border-primary"
                      : "text-on-surface-variant hover:text-primary hover:bg-slate-50 border-l-4 border-transparent"
                  }`}
                >
                  <IconComponent
                    className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 ${
                      isActive ? "text-primary" : "text-on-surface-variant"
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Special platform CTA button / footer actions */}
      <div className="px-6 py-5 border-t border-outline-variant/60 bg-slate-50/30">
        <div className="flex justify-between items-center text-on-surface-variant/80 text-[11px]">
          <button
            onClick={() => setCurrentTab("inventory")}
            className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>{t.settings}</span>
          </button>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
