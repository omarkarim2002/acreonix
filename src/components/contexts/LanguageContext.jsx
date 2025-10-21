
import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Translation dictionaries - expanded with comprehensive translations
const translations = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    sales: 'Sales',
    propertySales: 'Property Sales',
    salePropertyOwners: 'Sales Owners',
    salesManagers: 'Sales Managers',
    manageProperties: 'Manage Properties',
    ownersTitle: 'Owners', // Added
    rentalOwners: 'Rental Owners',
    properties: 'Properties',
    buildings: 'Buildings',
    rentals: 'Rentals',
    managers: 'Managers', // Added
    propertyManagers: 'Rental Managers',
    managerDashboard: 'Manager Dashboard',
    tenantManagement: 'Tenant Management',
    tenants: 'Tenants',
    tenantAccounts: 'Tenant Accounts', // New translation
    leaseManagement: 'Lease Management',
    leaseTemplates: 'Lease Templates',
    tenantComplaints: 'Tenant Complaints',
    finance: 'Finance',
    rentalTransactions: 'Rental Transactions', // Added
    salesTransactions: 'Sales Transactions',
    transactions: 'Transactions',
    financialStatements: 'Financial Statements',
    taxCalculator: 'Tax Calculator',
    financeAccounts: 'Finance Accounts',
    maintenance: 'Maintenance',
    maintenanceManagement: 'Maintenance Management', // New translation
    vendors: 'Vendors',
    legalCompliance: 'Legal & Compliance',
    archivedLegalItems: 'Archived Legal Items',
    analytics: 'Analytics',
    analyticsName: 'Analytics Dashboard',
    reports: 'Reports',
    data: 'Data',
    dataUpload: 'Data Upload',
    dataDownload: 'Data Download',
    dataBackup: 'Data Backup',
    calendar: 'Calendar',
    messages: 'Messages',
    accountSettings: 'Account Settings',
    
    // Common UI elements
    add: 'Add',
    addNew: 'Add New',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    submit: 'Submit',
    search: 'Search',
    filter: 'Filter',
    viewAll: 'View All',
    loading: 'Loading...',
    noData: 'No data available',
    actions: 'Actions',
    status: 'Status',
    name: 'Name',
    description: 'Description',
    date: 'Date',
    amount: 'Amount',
    type: 'Type',
    category: 'Category',
    property: 'Property',
    tenant: 'Tenant',
    owner: 'Owner',
    
    // Dashboard
    acreonixDashboard: 'Acreonix Dashboard',
    yourPortfolio: 'Your Portfolio',
    totalProperties: 'Total Properties',
    expectedIncome: 'Expected Income',
    actualIncome: 'Actual Income',
    totalExpenses: 'Total Expenses',
    outstanding: 'Outstanding',
    recentTransactions: 'Recent Transactions',
    propertiesOverview: 'Properties Overview',
    outstandingItems: 'Outstanding Items',
    addTransaction: 'Add Transaction',
    addProperty: 'Add Property',
    
    // Property status
    occupied: 'Occupied',
    vacant: 'Vacant',
    maintenance: 'Under Maintenance',
    
    // Transaction types
    income: 'Income',
    expense: 'Expense',
    rentReceived: 'Rent Received',
    rentExpected: 'Rent Expected',
    
    // Time periods
    currentMonth: 'Current Month',
    lastMonth: 'Last Month',
    yearToDate: 'Year to Date',
    last12Months: 'Last 12 Months',
    lastYear: 'Last Year',
    
    // User menu
    businessManagement: 'Business Management',
    employeeManagement: 'Employee Management',
    logout: 'Log out',
    signIn: 'Sign In',
    
    // Messages
    newMessage: 'New Message',
    sendMessage: 'Send Message',
    to: 'To',
    subject: 'Subject',
    message: 'Message',
    sender: 'Sender',
    recipient: 'Recipient',
    sent: 'Sent',
    received: 'Received',
    noMessages: 'No messages found',
    messageSent: 'Message sent successfully',
    
    // Common phrases
    propertyManagement: 'Property Management',
    allProperties: 'All Properties',
    allOwners: 'All Owners',
    selectProperty: 'Select Property',
    selectOwner: 'Select Owner',
    favorites: 'Favorites',
    noFavorites: 'No favorites yet. Click the',
    iconToAdd: 'icon next to any page to add it here.',
    
    // Bounced Cheques
    viewBouncedCheques: 'View Bounced Cheques',
    bouncedCheques: 'Bounced Cheques',
    bouncedChequesDescription: 'A list of all transactions where the cheque payment has bounced.',
    backToTransactions: 'Back to Transactions',
    allBouncedCheques: 'All Bounced Cheques',

    // Errors and success
    error: 'Error',
    success: 'Success',
    failed: 'Failed',
    tryAgain: 'Please try again'
  },
  ar: {
    // Navigation
    dashboard: 'لوحة التحكم',
    sales: 'المبيعات',
    propertySales: 'مبيعات العقارات',
    salePropertyOwners: 'ملاك المبيعات',
    salesManagers: 'مديري المبيعات',
    manageProperties: 'إدارة العقارات',
    ownersTitle: 'الملاك', // Added
    rentalOwners: 'ملاك الإيجار',
    properties: 'العقارات',
    buildings: 'المباني',
    rentals: 'الإيجارات',
    managers: 'المدراء', // Added
    propertyManagers: 'مدراء الإيجار',
    managerDashboard: 'لوحة تحكم المدير',
    tenantManagement: 'إدارة المستأجرين',
    tenants: 'المستأجرين',
    tenantAccounts: 'حسابات المستأجرين', // New translation
    leaseManagement: 'إدارة عقود الإيجار',
    leaseTemplates: 'قوالب عقود الإيجار',
    tenantComplaints: 'شكاوى المستأجرين',
    finance: 'المالية',
    rentalTransactions: 'معاملات الإيجار', // Added
    salesTransactions: 'معاملات البيع',
    transactions: 'المعاملات',
    financialStatements: 'البيانات المالية',
    taxCalculator: 'حاسبة الضرائب',
    financeAccounts: 'الحسابات المالية',
    maintenance: 'الصيانة',
    maintenanceManagement: 'إدارة الصيانة', // New translation
    vendors: 'الموردين',
    legalCompliance: 'القانونية والامتثال',
    archivedLegalItems: 'العناصر القانونية المؤرشفة',
    analytics: 'التحليلات',
    analyticsName: 'لوحة التحليلات',
    reports: 'التقارير',
    data: 'البيانات',
    dataUpload: 'رفع البيانات',
    dataDownload: 'تنزيل البيانات',
    dataBackup: 'نسخ احتياطي للبيانات',
    calendar: 'التقويم',
    messages: 'الرسائل',
    accountSettings: 'إعدادات الحساب',
    
    // Common UI elements
    add: 'إضافة',
    addNew: 'إضافة جديد',
    edit: 'تعديل',
    delete: 'حذف',
    save: 'حفظ',
    cancel: 'إلغاء',
    close: 'إغلاق',
    submit: 'إرسال',
    search: 'بحث',
    filter: 'فلترة',
    viewAll: 'عرض الكل',
    loading: 'جاري التحميل...',
    noData: 'لا توجد بيانات متاحة',
    actions: 'الإجراءات',
    status: 'الحالة',
    name: 'الاسم',
    description: 'الوصف',
    date: 'التاريخ',
    amount: 'المبلغ',
    type: 'النوع',
    category: 'الفئة',
    property: 'العقار',
    tenant: 'المستأجر',
    owner: 'المالك',
    
    // Dashboard
    acreonixDashboard: 'لوحة تحكم أكريونكس',
    yourPortfolio: 'محفظتك',
    totalProperties: 'إجمالي العقارات',
    expectedIncome: 'الدخل المتوقع',
    actualIncome: 'الدخل الفعلي',
    totalExpenses: 'إجمالي المصروفات',
    outstanding: 'المستحق',
    recentTransactions: 'المعاملات الحديثة',
    propertiesOverview: 'نظرة عامة على العقارات',
    outstandingItems: 'العناصر المستحقة',
    addTransaction: 'إضافة معاملة',
    addProperty: 'إضافة عقار',
    
    // Property status
    occupied: 'مؤجر',
    vacant: 'شاغر',
    maintenance: 'تحت الصيانة',
    
    // Transaction types
    income: 'دخل',
    expense: 'مصروف',
    rentReceived: 'إيجار مستلم',
    rentExpected: 'إيجار متوقع',
    
    // Time periods
    currentMonth: 'الشهر الحالي',
    lastMonth: 'الشهر الماضي',
    yearToDate: 'من بداية السنة',
    last12Months: 'آخر 12 شهر',
    lastYear: 'السنة الماضية',
    
    // User menu
    businessManagement: 'إدارة الأعمال',
    employeeManagement: 'إدارة الموظفين',
    logout: 'تسجيل خروج',
    signIn: 'تسجيل دخول',
    
    // Messages
    newMessage: 'رسالة جديدة',
    sendMessage: 'إرسال رسالة',
    to: 'إلى',
    subject: 'الموضوع',
    message: 'الرسالة',
    sender: 'المرسل',
    recipient: 'المستقبل',
    sent: 'مرسل',
    received: 'مستلم',
    noMessages: 'لا توجد رسائل',
    messageSent: 'تم إرسال الرسالة بنجاح',
    
    // Common phrases
    propertyManagement: 'إدارة العقارات',
    allProperties: 'جميع العقارات',
    allOwners: 'جميع المالكين',
    selectProperty: 'اختر عقار',
    selectOwner: 'اختر مالك',
    favorites: 'المفضلة',
    noFavorites: 'لا توجد مفضلة بعد. انقر على',
    iconToAdd: 'الرمز بجانب أي صفحة لإضافتها هنا.',

    // Bounced Cheques
    viewBouncedCheques: 'عرض الشيكات المرتجعة',
    bouncedCheques: 'الشيكات المرتجعة',
    bouncedChequesDescription: 'قائمة بجميع المعاملات التي تم فيها إرجاع دفع الشيك.',
    backToTransactions: 'العودة إلى المعاملات',
    allBouncedCheques: 'جميع الشيكات المرتجعة',
    
    // Errors and success
    error: 'خطأ',
    success: 'نجح',
    failed: 'فشل',
    tryAgain: 'يرجى المحاولة مرة أخرى'
  },
  fr: {
    // Navigation
    dashboard: 'Tableau de bord',
    sales: 'Ventes',
    propertySales: 'Ventes immobilières',
    salePropertyOwners: 'Propriétaires (Ventes)',
    salesManagers: 'Gestionnaires des ventes',
    manageProperties: 'Gérer les propriétés',
    ownersTitle: 'Propriétaires', // Added
    rentalOwners: 'Propriétaires (Locations)',
    properties: 'Propriétés',
    buildings: 'Bâtiments',
    rentals: 'Locations',
    managers: 'Gestionnaires', // Added
    propertyManagers: 'Gestionnaires de location',
    managerDashboard: 'Tableau de bord du gestionnaire',
    tenantManagement: 'Gestion des locataires',
    tenants: 'Locataires',
    tenantAccounts: 'Comptes locataires', // New translation
    leaseManagement: 'Gestion des baux',
    leaseTemplates: 'Modèles de bail',
    tenantComplaints: 'Plaintes des locataires',
    finance: 'Finance',
    rentalTransactions: 'Transactions de location', // Added
    salesTransactions: 'Transactions de vente',
    transactions: 'Transactions',
    financialStatements: 'États financiers',
    taxCalculator: 'Calculateur d\'impôts',
    financeAccounts: 'Comptes financiers',
    maintenance: 'Maintenance',
    maintenanceManagement: 'Gestion de la maintenance', // New translation
    vendors: 'Fournisseurs',
    legalCompliance: 'Juridique et conformité',
    archivedLegalItems: 'Éléments juridiques archivés',
    analytics: 'Analyses',
    analyticsName: 'Tableau d\'analyses',
    reports: 'Rapports',
    data: 'Données',
    dataUpload: 'Téléchargement de données',
    dataDownload: 'Télécharger les données',
    dataBackup: 'Sauvegarde des données',
    calendar: 'Calendrier',
    messages: 'Messages',
    accountSettings: 'Paramètres du compte',
    
    // Common UI elements
    add: 'Ajouter',
    addNew: 'Ajouter nouveau',
    edit: 'Modifier',
    delete: 'Supprimer',
    save: 'Enregistrer',
    cancel: 'Annuler',
    close: 'Fermer',
    submit: 'Soumettre',
    search: 'Rechercher',
    filter: 'Filtrer',
    viewAll: 'Tout voir',
    loading: 'Chargement...',
    noData: 'Aucune donnée disponible',
    actions: 'Actions',
    status: 'Statut',
    name: 'Nom',
    description: 'Description',
    date: 'Date',
    amount: 'Montant',
    type: 'Type',
    category: 'Catégorie',
    property: 'Propriété',
    tenant: 'Locataire',
    owner: 'Propriétaire',
    
    // Dashboard
    acreonixDashboard: 'Tableau de bord Acreonix',
    yourPortfolio: 'Votre portefeuille',
    totalProperties: 'Propriétés totales',
    expectedIncome: 'Revenus attendus',
    actualIncome: 'Revenus réels',
    totalExpenses: 'Dépenses totales',
    outstanding: 'En attente',
    recentTransactions: 'Transactions récentes',
    propertiesOverview: 'Aperçu des propriétés',
    outstandingItems: 'Éléments en attente',
    addTransaction: 'Ajouter transaction',
    addProperty: 'Ajouter propriété',
    
    // Property status
    occupied: 'Occupé',
    vacant: 'Vacant',
    maintenance: 'En maintenance',
    
    // Transaction types
    income: 'Revenu',
    expense: 'Dépense',
    rentReceived: 'Loyer reçu',
    rentExpected: 'Loyer attendu',
    
    // Time periods
    currentMonth: 'Mois actuel',
    lastMonth: 'Mois dernier',
    yearToDate: 'Depuis le début de l\'année',
    last12Months: '12 derniers mois',
    lastYear: 'Année dernière',
    
    // User menu
    businessManagement: 'Gestion d\'entreprise',
    employeeManagement: 'Gestion des employés',
    logout: 'Se déconnecter',
    signIn: 'Se connecter',
    
    // Messages
    newMessage: 'Nouveau message',
    sendMessage: 'Envoyer message',
    to: 'À',
    subject: 'Sujet',
    message: 'Message',
    sender: 'Expéditeur',
    recipient: 'Destinataire',
    sent: 'Envoyé',
    received: 'Reçu',
    noMessages: 'Aucun message trouvé',
    messageSent: 'Message envoyé avec succès',
    
    // Common phrases
    propertyManagement: 'Gestion immobilière',
    allProperties: 'Toutes les propriétés',
    allOwners: 'Tous les propriétaires',
    selectProperty: 'Sélectionner propriété',
    selectOwner: 'Sélectionner propriétaire',
    favorites: 'Favoris',
    noFavorites: 'Aucun favori pour le moment. Cliquez sur',
    iconToAdd: 'l\'icône à côté de toute page pour l\'ajouter ici.',

    // Bounced Cheques
    viewBouncedCheques: 'Voir les chèques sans provision',
    bouncedCheques: 'Chèques sans provision',
    bouncedChequesDescription: 'Une liste de toutes les transactions où le paiement par chèque a été refusé.',
    backToTransactions: 'Retour aux transactions',
    allBouncedCheques: 'Tous les chèques sans provision',
    
    // Errors and success
    error: 'Erreur',
    success: 'Succès',
    failed: 'Échoué',
    tryAgain: 'Veuillez réessayer'
  },
  es: {
    // Navigation
    dashboard: 'Panel de control',
    sales: 'Ventas',
    propertySales: 'Ventas de propiedades',
    salePropertyOwners: 'Propietarios de Ventas',
    salesManagers: 'Gerentes de ventas',
    manageProperties: 'Gestionar propiedades',
    ownersTitle: 'Propietarios', // Added
    rentalOwners: 'Propietarios de Alquiler',
    properties: 'Propiedades',
    buildings: 'Edificios',
    rentals: 'Alquileres',
    managers: 'Gerentes', // Added
    propertyManagers: 'Gerentes de Alquiler',
    managerDashboard: 'Panel del administrador',
    tenantManagement: 'Gestión de inquilinos',
    tenants: 'Inquilinos',
    tenantAccounts: 'Cuentas de inquilinos', // New translation
    leaseManagement: 'Gestión de contratos',
    leaseTemplates: 'Plantillas de contrato',
    tenantComplaints: 'Quejas de inquilinos',
    finance: 'Finanzas',
    rentalTransactions: 'Transacciones de alquiler', // Added
    salesTransactions: 'Transacciones de venta',
    transactions: 'Transacciones',
    financialStatements: 'Estados financieros',
    taxCalculator: 'Calculadora de impuestos',
    financeAccounts: 'Cuentas financieras',
    maintenance: 'Mantenimiento',
    maintenanceManagement: 'Gestión de mantenimiento', // New translation
    vendors: 'Proveedores',
    legalCompliance: 'Legal y cumplimiento',
    archivedLegalItems: 'Elementos legales archivados',
    analytics: 'Análisis',
    analyticsName: 'Panel de análisis',
    reports: 'Informes',
    data: 'Datos',
    dataUpload: 'Carga de datos',
    dataDownload: 'Descargar datos',
    dataBackup: 'Copia de seguridad',
    calendar: 'Calendario',
    messages: 'Mensajes',
    accountSettings: 'Configuración de cuenta',
    
    // Common UI elements
    add: 'Agregar',
    addNew: 'Agregar nuevo',
    edit: 'Editar',
    delete: 'Eliminar',
    save: 'Guardar',
    cancel: 'Cancelar',
    close: 'Cerrar',
    submit: 'Enviar',
    search: 'Buscar',
    filter: 'Filtrar',
    viewAll: 'Ver todo',
    loading: 'Cargando...',
    noData: 'No hay datos disponibles',
    actions: 'Acciones',
    status: 'Estado',
    name: 'Nombre',
    description: 'Descripción',
    date: 'Fecha',
    amount: 'Cantidad',
    type: 'Tipo',
    category: 'Categoría',
    property: 'Propiedad',
    tenant: 'Inquilino',
    owner: 'Propietario',
    
    // Dashboard
    acreonixDashboard: 'Panel Acreonix',
    yourPortfolio: 'Tu portafolio',
    totalProperties: 'Propiedades totales',
    expectedIncome: 'Ingresos esperados',
    actualIncome: 'Ingresos reales',
    totalExpenses: 'Gastos totales',
    outstanding: 'Pendiente',
    recentTransactions: 'Transacciones recientes',
    propertiesOverview: 'Vista general de propiedades',
    outstandingItems: 'Elementos pendientes',
    addTransaction: 'Agregar transacción',
    addProperty: 'Agregar propiedad',
    
    // Property status
    occupied: 'Ocupado',
    vacant: 'Vacante',
    maintenance: 'En mantenimiento',
    
    // Transaction types
    income: 'Ingreso',
    expense: 'Gasto',
    rentReceived: 'Alquiler recibido',
    rentExpected: 'Alquiler esperado',
    
    // Time periods
    currentMonth: 'Mes actual',
    lastMonth: 'Mes pasado',
    yearToDate: 'Año hasta la fecha',
    last12Months: 'Últimos 12 meses',
    lastYear: 'Año pasado',
    
    // User menu
    businessManagement: 'Gestión de negocios',
    employeeManagement: 'Gestión de empleados',
    logout: 'Cerrar sesión',
    signIn: 'Iniciar sesión',
    
    // Messages
    newMessage: 'Nuevo mensaje',
    sendMessage: 'Enviar mensaje',
    to: 'Para',
    subject: 'Asunto',
    message: 'Mensaje',
    sender: 'Remitente',
    recipient: 'Destinatario',
    sent: 'Enviado',
    received: 'Recibido',
    noMessages: 'No se encontraron mensajes',
    messageSent: 'Mensaje enviado con éxito',
    
    // Common phrases
    propertyManagement: 'Gestión de propiedades',
    allProperties: 'Todas las propiedades',
    allOwners: 'Todos los propietarios',
    selectProperty: 'Seleccionar propiedad',
    selectOwner: 'Seleccionar propietario',
    favorites: 'Favoritos',
    noFavorites: 'Aún no hay favoritos. Haz clic en el',
    iconToAdd: 'ícono junto a cualquier página para agregarla aquí.',

    // Bounced Cheques
    viewBouncedCheques: 'Ver cheques sin fondos',
    bouncedCheques: 'Cheques sin fondos',
    bouncedChequesDescription: 'Una lista de todas las transacciones en las que el pago con cheque ha sido devuelto.',
    backToTransactions: 'Volver a Transacciones',
    allBouncedCheques: 'Todos los cheques sin fondos',
    
    // Errors and success
    error: 'Error',
    success: 'Éxito',
    failed: 'Falló',
    tryAgain: 'Por favor inténtalo de nuevo'
  }
};

export const availableLanguages = [
  { code: 'en', name: 'English', flag: '🇺🇸', direction: 'ltr' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦', direction: 'rtl' },
  { code: 'fr', name: 'Français', flag: '🇫🇷', direction: 'ltr' },
  { code: 'es', name: 'Español', flag: '🇪🇸', direction: 'ltr' }
];

export const LanguageProvider = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    // Load from localStorage or default to English
    return localStorage.getItem('acreonix_language') || 'en';
  });

  const currentLangObj = availableLanguages.find(lang => lang.code === currentLanguage);
  const isRTL = currentLangObj?.direction === 'rtl';

  useEffect(() => {
    // Save to localStorage whenever language changes
    localStorage.setItem('acreonix_language', currentLanguage);
    
    // Update document direction for RTL support
    document.documentElement.setAttribute('dir', isRTL ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', currentLanguage);
  }, [currentLanguage, isRTL]);

  const updateLanguage = (languageCode) => {
    if (availableLanguages.find(lang => lang.code === languageCode)) {
      setCurrentLanguage(languageCode);
    }
  };

  const t = (key) => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{
      currentLanguage,
      updateLanguage,
      availableLanguages,
      isRTL,
      t
    }}>
      {children}
    </LanguageContext.Provider>
  );
};
