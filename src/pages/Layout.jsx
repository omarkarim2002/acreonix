

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/api/entities";
import { TenantLogin } from "@/api/entities";
import { Message } from "@/api/entities"; // Import Message entity
import { CurrencyProvider, useCurrency } from "@/components/contexts/CurrencyContext";
import { CURRENCY_SYMBOLS } from "@/components/utils/currency";
import { LanguageProvider, useLanguage } from "@/components/contexts/LanguageContext";
import LanguageToggle from "@/components/ui/LanguageToggle";
import { SubscriptionProvider } from "@/components/contexts/SubscriptionContext";
import {
    LayoutDashboard,
    Building2,
    Receipt,
    FileBarChart,
    TrendingUp,
    DollarSign,
    Users,
    Calculator,
    FileText,
    Settings,
    BarChart3,
    UserCheck,
    Calendar,
    Briefcase,
    ChevronDown,
    BookOpen,
    Zap,
    LogOut,
    UserCog,
    Building,
    Shield,
    ChevronUp,
    Wrench,
    ClipboardList,
    Mail,
    X,
    Scale,
    Archive,
    Globe,
    UserCircle,
    MessageSquare,
    ClipboardCheck,
    Upload,
    Star, // Added
    StarOff, // Added
    FileSignature, // New icon for Lease Templates
    Loader2, // Added for loading states
    Database, // Added
    Download, // Added
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/use-toast";
import TenantPortal from "../pages/TenantPortal";

const mainNavigation = [
  { name: "Dashboard", path: "Dashboard", icon: LayoutDashboard, translationKey: "dashboard" },
  {
    name: "Sales",
    icon: Building,
    translationKey: "sales",
    children: [
      { name: "Property Sales", path: "PropertySales", translationKey: "propertySales" },
      { name: "Sales Owners", path: "SalePropertyOwners", translationKey: "salePropertyOwners" },
      { name: "Sales Managers", path: "SalesManagers", translationKey: "salesManagers" },
    ]
  },
  {
    name: "Manage Properties",
    icon: Building2,
    translationKey: "manageProperties",
    children: [
      { name: "Rental Owners", path: "PropertyOwners", translationKey: "rentalOwners" }, // Renamed from "Property Owners" to "Rental Owners" and updated translationKey
      { name: "Properties", path: "Properties", translationKey: "properties" },
      { name: "Buildings", path: "Buildings", translationKey: "buildings" },
    ]
  },
  {
    name: "Rentals",
    icon: Building,
    translationKey: "rentals",
    children: [
      { name: "Property Managers", path: "PropertyManagers", translationKey: "propertyManagers" },
      { name: "Manager Dashboard", path: "PropertyManager", translationKey: "managerDashboard" },
    ]
  },
  {
    name: "Tenant Management",
    icon: UserCheck,
    translationKey: "tenantManagement",
    children: [
      { name: "Tenants", path: "Tenants", translationKey: "tenants" },
      { name: "Lease Management", path: "LeaseManagement", translationKey: "leaseManagement" },
      { name: "Lease Templates", path: "LeaseTemplates", translationKey: "leaseTemplates" },
      { name: "Tenant Complaints", path: "TenantComplaints", translationKey: "tenantComplaints" },
    ]
  },
  {
    name: "Finance",
    icon: DollarSign,
    translationKey: "finance",
    children: [
      { name: "Rental Transactions", path: "Transactions", translationKey: "rentalTransactions" },
      { name: "Sales Transactions", path: "SalesTransactions", translationKey: "salesTransactions" },
      { name: "Financial Statements", path: "FinancialStatements", translationKey: "financialStatements" },
      { name: "Tax Calculator", path: "TaxCalculator", translationKey: "taxCalculator" },
      { name: "Finance Accounts", path: "FinanceAccounts", translationKey: "financeAccounts" },
    ]
  },
  {
    name: "Maintenance",
    icon: Wrench,
    translationKey: "maintenance",
    children: [
      { name: "Maintenance Management", path: "MaintenanceManagement", translationKey: "maintenanceManagement" },
      { name: "Vendors", path: "Vendors", translationKey: "vendors" },
    ]
  },
  {
    name: "Legal & Compliance",
    icon: Scale,
    translationKey: "legalCompliance",
    children: [
      { name: "Legal & Compliance", path: "LegalCompliance", translationKey: "legalCompliance" },
      { name: "Archived Legal Items", path: "ArchivedLegalItems", translationKey: "archivedLegalItems" },
    ]
  },
  {
    name: "Analytics",
    icon: BarChart3,
    translationKey: "analytics",
    children: [
      { name: "Analytics Dashboard", path: "Analytics", translationKey: "analyticsName" },
      { name: "Reports", path: "Reports", translationKey: "reports" },
    ]
  },
  {
    name: "Data",
    icon: Database,
    translationKey: "data",
    children: [
        { name: "Data Upload", path: "DataUpload", translationKey: "dataUpload" },
        { name: "Data Download", path: "DataDownload", icon: Download, translationKey: "dataDownload" },
        { name: "Data Backup", path: "DataBackup", translationKey: "dataBackup" },
    ]
  },
  { name: "Calendar", path: "Calendar", icon: Calendar, translationKey: "calendar" },
  { name: "Messages", path: "Messages", icon: Mail, translationKey: "messages" },
];

const settingsNavigation = [
  { name: "Account Settings", path: "AccountSettings", icon: Settings, translationKey: "accountSettings" },
];

// Create a flat map of all navigable items for easy lookup
const allNavigableItems = [
    ...mainNavigation.flatMap(item => item.children ? item.children.map(child => ({ ...child, parentIcon: item.icon })) : [item]),
    ...settingsNavigation,
    // Manually add Tenant Accounts as it's no longer in mainNavigation but accessible via dropdown
    { name: "Tenant Accounts", path: "TenantAccounts", icon: UserCheck, translationKey: "tenantAccounts" }
].reduce((acc, item) => {
    const itemWithIcon = { ...item };
    if (item.path === 'LeaseTemplates') {
        itemWithIcon.icon = FileSignature;
    }
    if (!itemWithIcon.icon && item.parentIcon) {
        itemWithIcon.icon = item.parentIcon;
    } else if (!itemWithIcon.icon) {
        itemWithIcon.icon = MessageSquare; // Default icon
    }
    
    acc[itemWithIcon.path] = itemWithIcon;
    return acc;
}, {});


function NavLink({ item, currentPath, onToggleFavorite, isFavorited }) {
  const { t } = useLanguage(); // Use language hook for translation
  const isActive = currentPath === `/${item.path}`;

  // Ensure item.icon is a valid React component before rendering
  const IconComponent = item.icon || MessageSquare; // Fallback icon

  return (
    <SidebarMenuItem className="w-full">
      <div className="flex items-center w-full">
        <Link
          to={createPageUrl(item.path)}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-200 flex-1 ${
            isActive
              ? 'bg-blue-100 text-blue-700 shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
          }`}
        >
          <IconComponent className="w-5 h-5" />
          <span className="font-medium text-left">{t(item.translationKey) || item.name}</span>
        </Link>
        {onToggleFavorite && ( // Only show if onToggleFavorite is provided
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 ml-1"
            onClick={(e) => {
              e.stopPropagation(); // Prevent Link navigation
              onToggleFavorite(item);
            }}
          >
            {isFavorited ? (
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            ) : (
              <StarOff className="w-4 h-4 text-slate-400 hover:text-yellow-500" />
            )}
          </Button>
        )}
      </div>
    </SidebarMenuItem>
  );
}

function NavGroup({ title, icon: Icon, items, currentPath, onToggleFavorite, favoriteItems }) {
  const [isExpanded, setIsExpanded] = useState(() => {
    return items.some(item => currentPath === `/${item.path}`);
  });
  const { t } = useLanguage(); // Use language hook for translation

  const hasActiveChild = items.some(item => currentPath === `/${item.path}`);

  return (
    <div className="space-y-1">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`flex items-center justify-between w-full px-3 py-2 rounded-lg transition-colors duration-200 ${
          hasActiveChild || isExpanded
            ? 'bg-slate-100 text-slate-800'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
        }`}
      >
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5" />
          <span className="font-medium text-left">{title}</span> {/* title is already translated when passed */}
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4" />
        ) : (
          <ChevronDown className="w-4 h-4" />
        )}
      </button>

      {isExpanded && (
        <div className="ml-4 space-y-1">
          {items.map((item) => (
            <SidebarMenuItem key={item.path} className="w-full">
              <div className="flex items-center w-full">
                <Link
                  to={createPageUrl(item.path)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors duration-200 flex-1 text-sm ${
                    currentPath === `/${item.path}`
                      ? 'bg-blue-100 text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <div className="w-2 h-2 bg-current rounded-full opacity-50" />
                  <span className="text-left">{t(item.translationKey) || item.name}</span> {/* Translate child name */}
                </Link>
                {onToggleFavorite && ( // Only show if onToggleFavorite is provided
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 ml-1"
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent Link navigation
                      onToggleFavorite(item);
                    }}
                  >
                    {favoriteItems.some(fav => fav.path === item.path) ? (
                      <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                    ) : (
                      <StarOff className="w-3 h-3 text-slate-400 hover:text-yellow-500" />
                    )}
                  </Button>
                )}
              </div>
            </SidebarMenuItem>
          ))}
        </div>
      )}
    </div>
  );
}

function LayoutContent({ children, currentPageName }) {
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState('loading');
  const [isLoading, setIsLoading] = useState(true);
  const [showMessaging, setShowMessaging] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [favoriteItems, setFavoriteItems] = useState([]);
  const { globalCurrency, updateGlobalCurrency } = useCurrency();
  const { toast } = useToast();
  const { t, isRTL } = useLanguage();

  // New state for Property Owner View Modal
  const [showPropertyOwnerView, setShowPropertyOwnerView] = useState(false);
  const [selectedPropertyOwner, setSelectedPropertyOwner] = useState(null);

  useEffect(() => {
    loadUserAndRole();
    loadFavorites();
  }, []);

  const loadFavorites = () => {
    try {
      const saved = localStorage.getItem('acreonix_favorites');
      if (saved) {
        const favoritePathsData = JSON.parse(saved); // This will be an array of { path: string, name: string }
        // Re-hydrate the favorite items with full data from the map
        const hydratedFavorites = favoritePathsData
            .map(fav => allNavigableItems[fav.path]) // Get full item from map using path
            .filter(Boolean); // Filter out any that might not exist anymore (e.g., deleted pages)
        setFavoriteItems(hydratedFavorites);
      }
    } catch (error) {
      console.error('Error loading favorites from localStorage:', error);
      // Fallback to empty array if parsing fails
      setFavoriteItems([]);
    }
  };

  const saveFavorites = (favorites) => {
    try {
      // Only store the path and translationKey (if available), not the whole object with functions (like the icon component)
      const favoritesToSave = favorites.map(fav => ({ path: fav.path, name: fav.name, translationKey: fav.translationKey }));
      localStorage.setItem('acreonix_favorites', JSON.stringify(favoritesToSave));
      setFavoriteItems(favorites); // Update state with the full objects
    } catch (error) {
      console.error('Error saving favorites to localStorage:', error);
    }
  };

  const toggleFavorite = (item) => {
    const isCurrentlyFavorited = favoriteItems.some(fav => fav.path === item.path);
    let newFavorites;
    
    if (isCurrentlyFavorited) {
      newFavorites = favoriteItems.filter(fav => fav.path !== item.path);
    } else {
      // Make sure the full item object from our map is added
      const fullItem = allNavigableItems[item.path];
      if (fullItem) {
          newFavorites = [...favoriteItems, fullItem];
      } else {
          // Fallback if item is not found in allNavigableItems (should ideally not happen)
          console.warn(`Item with path ${item.path} not found in allNavigableItems. Adding partial item.`);
          newFavorites = [...favoriteItems, { path: item.path, name: item.name, icon: item.icon, translationKey: item.translationKey }];
      }
    }
    
    saveFavorites(newFavorites);
  };

  const loadUserAndRole = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      if (user.email === 'okarim424@gmail.com') {
        setUserRole('super_admin');
      } else {
        // Now we need to check if they are a tenant
        const tenantLogin = await TenantLogin.filter({ email: user.email });
        if (tenantLogin.length > 0) {
            setUserRole('tenant');
        } else {
            setUserRole(user.role || 'user');
        }
      }
    } catch (error) {
      console.error("User not authenticated or error loading user:", error);
      setUserRole('guest');
    }
    setIsLoading(false);
  };

  const loadUnreadMessages = async (user) => {
    if (!user || !user.email) return;
    
    try {
      const unreadMessages = await Message.filter({
        recipient_email: user.email,
        is_read: false,
      });
      setUnreadCount(unreadMessages.length);
    } catch (error) {
      console.error("Error loading unread messages:", error);
      
      // Handle different types of errors more gracefully
      if (error.message) {
        if (error.message.includes('Network Error')) {
          // Network error - keep previous count, don't update UI
          console.warn('Network error loading messages - keeping previous count');
          return;
        } else if (error.message.includes('permission') || error.message.includes('RLS')) {
          // Permission error - set count to 0
          console.warn('Permission error loading messages - setting count to 0');
          setUnreadCount(0);
          return;
        } else if (error.message.includes('not found') || error.message.includes('404')) {
          // Entity not found - set count to 0
          console.warn('Message entity not accessible - setting count to 0');
          setUnreadCount(0);
          return;
        }
      }
      
      // For other errors, set count to 0 to avoid confusion
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    if (currentUser) {
      // Initial load with enhanced error handling
      const initialLoad = async () => {
        try {
          await loadUnreadMessages(currentUser);
        } catch (error) {
          console.warn('Initial message load failed, continuing without messages:', error);
        }
      };
      
      initialLoad();

      // Set up polling with error handling
      const interval = setInterval(async () => {
        try {
          await loadUnreadMessages(currentUser);
        } catch (error) {
          console.warn('Periodic message refresh failed:', error);
          // Don't clear the interval - just skip this refresh
        }
      }, 30000); // Poll every 30 seconds

      // Cleanup on component unmount
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await User.logout();
      window.location.href = '/';
    } catch (error) {
      console.error("Error logging out:", error);
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getUserInitials = (user) => {
    if (!user || !user.full_name) return "U";
    return user.full_name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const isSuperAdmin = currentUser?.email === 'okarim424@gmail.com';

  if (isLoading || userRole === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  if (currentPageName === "EmployeeLogin" || currentPageName === "EmployeeDashboard" || currentPageName === "PublicPropertyView") {
      return children;
  }

  if (userRole === 'tenant') {
    return <TenantPortal />;
  }

  return (
    <SidebarProvider>
      <style>
        {`
          :root {
            --background-cream: linear-gradient(135deg, #fefefe 0%, #f8fafc 100%);
            --sidebar-bg: rgba(255, 255, 255, 0.95);
            --sidebar-border: #e2e8f0;
          }
          ${isRTL ? `
          .rtl-flip {
            transform: scaleX(-1);
          }
          .sidebar-rtl {
            order: 2;
          }
          .main-content-rtl {
            order: 1;
          }
          ` : ''}
        `}
      </style>

      <div className={`min-h-screen flex w-full ${isRTL ? 'flex-row-reverse' : ''}`} style={{background: 'var(--background-cream)'}}>
        <Sidebar className={`border-r border-slate-200 bg-white/80 backdrop-blur-sm ${isRTL ? 'sidebar-rtl border-r-0 border-l' : ''}`}>
          <SidebarHeader className="p-6 border-b border-slate-200">
            <Link to={createPageUrl("Dashboard")} className="flex items-center gap-3">
              <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/2dace294d_EnlargedIconOnly.png" alt="Acreonix Logo" className="w-10 h-10 rounded-lg shadow-md" />
              <div>
                <h1 className="text-xl font-bold text-slate-800">Acreonix</h1>
                <p className="text-sm text-slate-500">{t('propertyManagement')}</p>
              </div>
            </Link>
          </SidebarHeader>

          <SidebarContent className="p-4">
            {/* Favorites Section */}
            <SidebarGroup className="border-b border-slate-200 pb-4 mb-4">
              <SidebarGroupContent>
                <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {t('favorites')}
                </div>
                <SidebarMenu className="space-y-2">
                  {favoriteItems.length > 0 ? (
                    favoriteItems.map((item) => (
                      <NavLink
                        key={`fav-${item.path}`} // Unique key for favorites
                        item={item} // Item from favoriteItems (has translationKey)
                        currentPath={location.pathname}
                        onToggleFavorite={toggleFavorite}
                        isFavorited={true} // Always true for items in this list
                      />
                    ))
                  ) : (
                    <div className="text-center py-4 px-3 text-slate-500 text-sm">
                      {t('noFavorites')} <StarOff className="inline w-3 h-3" /> {t('iconToAdd')}
                    </div>
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-2">
                  {mainNavigation.map((item) => (
                    <React.Fragment key={item.name || item.path}>
                      {item.children ? (
                        <NavGroup
                          title={t(item.translationKey) || item.name} // Translate group title
                          icon={item.icon}
                          items={item.children}
                          currentPath={location.pathname}
                          onToggleFavorite={toggleFavorite} // Pass to NavGroup
                          favoriteItems={favoriteItems} // Pass to NavGroup
                        />
                      ) : (
                        <NavLink
                          item={item} // Pass original item (has translationKey)
                          currentPath={location.pathname}
                          onToggleFavorite={toggleFavorite} // Pass to NavLink
                          isFavorited={favoriteItems.some(fav => fav.path === item.path)} // Check if favorited
                        />
                      )}
                    </React.Fragment>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {isSuperAdmin && (
              <SidebarGroup className="border-t border-slate-200 pt-4 mt-4">
                <SidebarGroupContent>
                  <SidebarMenu className="space-y-2">
                    <SidebarMenuItem className="w-full">
                      <Link
                        to={createPageUrl("SuperAdminDashboard")}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-200 w-full ${
                          location.pathname === '/SuperAdminDashboard'
                            ? 'bg-red-100 text-red-700 shadow-sm'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                        }`}
                      >
                        <Shield className="w-5 h-5" />
                        <span className="font-medium">Super Admin</span>
                        <Badge className="bg-red-100 text-red-800 text-xs ml-auto">Admin</Badge>
                      </Link>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )}

            <SidebarGroup className="border-t border-slate-200 pt-4 mt-4">
              <SidebarGroupContent>
                <SidebarMenu className="space-y-2">
                  {settingsNavigation.map((item) => (
                    <SidebarMenuItem key={item.path} className="w-full">
                      <NavLink
                        item={item} // Pass original item (has translationKey)
                        currentPath={location.pathname}
                        onToggleFavorite={toggleFavorite} // Pass to NavLink
                        isFavorited={favoriteItems.some(fav => fav.path === item.path)} // Check if favorited
                      />
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <main className={`flex-1 flex flex-col bg-gradient-to-br from-slate-50 to-slate-100 ${isRTL ? 'main-content-rtl' : ''}`}>
          <header className="bg-white/90 backdrop-blur-sm border-b border-slate-200 px-6 py-4 shadow-sm z-20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg transition-colors duration-200 md:hidden" />
                <h1 className="text-xl font-bold text-slate-800 md:hidden">Acreonix</h1>
              </div>

              <div className="flex items-center gap-4">
                {/* Language Toggle */}
                <LanguageToggle />
                
                {/* Global Currency Selector */}
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-slate-500" />
                  <Select value={globalCurrency} onValueChange={updateGlobalCurrency}>
                    <SelectTrigger className="w-28 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">
                        <div className="flex items-center gap-2">
                          <span>{CURRENCY_SYMBOLS.USD}</span>
                          <span>USD</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="GBP">
                        <div className="flex items-center gap-2">
                          <span>{CURRENCY_SYMBOLS.GBP}</span>
                          <span>GBP</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="EUR">
                        <div className="flex items-center gap-2">
                          <span>{CURRENCY_SYMBOLS.EUR}</span>
                          <span>EUR</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="AED">
                        <div className="flex items-center gap-2">
                          <span>{CURRENCY_SYMBOLS.AED}</span>
                          <span>AED</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {currentUser ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowMessaging(true)}
                      className="relative bg-white border-slate-200 hover:bg-slate-50"
                      disabled={false} // Always allow clicking, we'll handle errors in the modal
                    >
                      <Mail className="w-4 h-4" />
                      {unreadCount > 0 && (
                        <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center p-0">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </Badge>
                      )}
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-10 w-10 rounded-full bg-slate-100 hover:bg-slate-200">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                              {getUserInitials(currentUser)}
                            </AvatarFallback>
                          </Avatar>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56" align="end" forceMount>
                        <DropdownMenuLabel className="font-normal">
                          <div className="flex flex-col space-y-1">
                            <p className="text-sm font-medium leading-none">
                              {currentUser?.full_name || 'User'}
                            </p>
                            <p className="text-xs leading-none text-slate-500">
                              {currentUser?.email || 'user@example.com'}
                            </p>
                          </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("BusinessManagement")} className="flex items-center">
                            <Briefcase className="mr-2 h-4 w-4" />
                            <span>{t('businessManagement')}</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("EmployeeManagement")} className="flex items-center">
                            <Users className="mr-2 h-4 w-4" />
                            <span>{t('employeeManagement')}</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("TenantAccounts")} className="flex items-center">
                            <UserCheck className="mr-2 h-4 w-4" />
                            <span>{t('tenantAccounts')}</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("AccountSettings")} className="flex items-center">
                            <UserCog className="mr-2 h-4 w-4" />
                            <span>{t('accountSettings')}</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                          <LogOut className="mr-2 h-4 w-4" />
                          <span>{t('logout')}</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                ) : (
                  <Button
                    onClick={() => User.login()}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
                  >
                    {t('signIn')}
                  </Button>
                )}
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-auto z-10">
            {children}
          </div>
        </main>

        {showMessaging && (
          <QuickMessaging
            currentUser={currentUser}
            onClose={() => setShowMessaging(false)}
            onMessageSent={() => {
              // Try to refresh unread count, but don't fail if it errors
              try {
                loadUnreadMessages(currentUser);
              } catch (error) {
                console.error("Error refreshing messages after send:", error);
              } finally {
                toast({ title: "Message sent!" }); // Still show success toast
              }
            }}
          />
        )}

        {showPropertyOwnerView && selectedPropertyOwner && (
          <PropertyOwnerView
            ownerData={selectedPropertyOwner}
            onClose={() => {
              setShowPropertyOwnerView(false);
              setSelectedPropertyOwner(null);
            }}
          />
        )}
      </div>
    </SidebarProvider>
  );
}

function QuickMessaging({ currentUser, onClose, onMessageSent }) {
  const [message, setMessage] = useState('');
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);

  const handleSend = async () => {
    if (!message.trim() || !recipient.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    
    setIsSending(true);
    setError(null);
    
    try {
      // Create the message record with enhanced error handling
      await Message.create({
        sender_email: currentUser?.email || 'unknown',
        recipient_email: recipient,
        subject: subject || 'No Subject',
        content: message,
        sender_type: 'property_manager',
        recipient_type: 'property_manager',
        message_type: 'direct'
      });
      
      onMessageSent();
      setMessage('');
      setRecipient('');
      setSubject('');
      onClose();
    } catch (error) {
      console.error("Error sending message:", error);
      
      let errorMessage = 'Failed to send message. Please try again.';
      
      if (error.message) {
        if (error.message.includes('Network Error')) {
          errorMessage = 'Network connection error. Please check your internet connection and try again.';
        } else if (error.message.includes('permission') || error.message.includes('RLS')) {
          errorMessage = 'You do not have permission to send messages. Please contact your administrator.';
        } else if (error.message.includes('not found')) {
          errorMessage = 'Messaging service is currently unavailable. Please try again later.';
        }
      }
      
      setError(errorMessage);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-lg font-semibold">Quick Message</h3>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSending}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}
          
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">To <span className="text-red-500">*</span></label>
            <Input
              placeholder="Recipient email"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              disabled={isSending}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">Subject</label>
            <Input
              placeholder="Message subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={isSending}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">Message <span className="text-red-500">*</span></label>
            <Textarea
              placeholder="Write your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              disabled={isSending}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 p-6 border-t">
          <Button variant="outline" onClick={onClose} disabled={isSending}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={isSending}>
            {isSending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              'Send Message'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

function PropertyOwnerView({ ownerData, onClose }) {
  if (!ownerData) return null; // Render nothing if no owner data is provided

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-lg font-semibold">Property Owner Details</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <UserCircle className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-slate-700">Name:</p>
              <p className="text-slate-900 font-semibold">{ownerData.full_name || 'N/A'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-slate-700">Email:</p>
              <p className="text-slate-900">{ownerData.email || 'N/A'}</p>
            </div>
          </div>

          {ownerData.phone_number && (
            <div className="flex items-center gap-3">
              <Calculator className="w-5 h-5 text-blue-600" /> {/* Using Calculator as a phone icon fallback */}
              <div>
                <p className="text-sm font-medium text-slate-700">Phone:</p>
                <p className="text-slate-900">{ownerData.phone_number}</p>
              </div>
            </div>
          )}

          {ownerData.properties && ownerData.properties.length > 0 && (
            <div>
              <p className="text-sm font-medium text-slate-700 mb-2">Properties Owned:</p>
              <ul className="list-disc list-inside text-slate-800 ml-4">
                {ownerData.properties.map((prop, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-slate-500" />
                    {prop.address || prop.name || 'Unnamed Property'}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* Add more owner-specific fields as needed */}
        </div>

        <div className="flex justify-end gap-3 p-6 border-t">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  return (
    <CurrencyProvider>
      <LanguageProvider>
        <SubscriptionProvider>
          <LayoutContent children={children} currentPageName={currentPageName} />
        </SubscriptionProvider>
      </LanguageProvider>
    </CurrencyProvider>
  );
}

