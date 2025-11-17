// Legacy Base44 functions - replaced with backend API stubs during migration
// import { base44 } from './base44Client';

// Stub function to prevent errors during migration
const stub = (name) => async (...args) => {
  console.warn(`${name} not implemented yet - using backend APIs`);
  throw new Error(`${name} API migration in progress`);
};

export const googleCalendarAuth = stub('googleCalendarAuth');
export const outlookCalendarAuth = stub('outlookCalendarAuth');
export const canvaAuth = stub('canvaAuth');
export const supabaseUserSync = stub('supabaseUserSync');
export const createEmployeeAccount = stub('createEmployeeAccount');
export const resetEmployeePassword = stub('resetEmployeePassword');
export const employeeLogin = stub('employeeLogin');
export const inviteTenant = stub('inviteTenant');
export const resetTenantPassword = stub('resetTenantPassword');
export const acceptPropertyShare = stub('acceptPropertyShare');
export const createDataBackup = stub('createDataBackup');
