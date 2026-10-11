export const translations = {
  ar: {
    // Sidebar
    nav: {
      dashboard: "الرئيسية",
      ai: "المساعد الذكي",
      sales: "المبيعات",
      customers: "العملاء",
      products: "الأصناف",
      movements: "حركات المخزون",
      purchases: "المشتريات",
      suppliers: "الموردين",
      reports: "التقارير",
      audit: "سجل التدقيق",
      settings: "الإعدادات",
    },
    // Topbar
    topbar: {
      search: "ابحث...",
      logout: "تسجيل الخروج",
      admin: "أدمن"
    },
    // Dashboard
    dashboard: {
      inventoryValue: "قيمة المخزون",
      productCount: "عدد الأصناف",
      lowStock: "أصناف ناقصة",
      todayMovements: "حركات اليوم",
      inventoryValue30Days: "أقيام المخزون",
      days30: "30 يوم",
      inventoryValueByWarehouse: "قيمة المخزون بالمخازن",
      recentMovements: "متحركات التحويلات",
      receipt: "وارد",
      issue: "صادر",
      transfer: "تحويل",
      currency: "ج.م",
      noData: "لا يوجد",
      perfectStock: "المخزون ممتاز",
      warehouses: "المخازن",
      noWarehouses: "لا توجد مخازن"
    }
  },
  en: {
    // Sidebar
    nav: {
      dashboard: "Dashboard",
      ai: "AI Assistant",
      sales: "Sales",
      customers: "Customers",
      products: "Products",
      movements: "Stock Movements",
      purchases: "Purchases",
      suppliers: "Suppliers",
      reports: "Reports",
      audit: "Audit Logs",
      settings: "Settings",
    },
    // Topbar
    topbar: {
      search: "Search...",
      logout: "Logout",
      admin: "Admin"
    },
    // Dashboard
    dashboard: {
      inventoryValue: "Inventory Value",
      productCount: "Product Count",
      lowStock: "Low Stock",
      todayMovements: "Today Movements",
      inventoryValue30Days: "Inventory Values",
      days30: "30 Days",
      inventoryValueByWarehouse: "Value by Warehouse",
      recentMovements: "Recent Movements",
      receipt: "Receipt",
      issue: "Issue",
      transfer: "Transfer",
      currency: "EGP",
      noData: "No Data",
      perfectStock: "Perfect Stock",
      warehouses: "Warehouses",
      noWarehouses: "No Warehouses"
    }
  }
};

export type Language = 'ar' | 'en';
export type Translation = typeof translations.ar;
