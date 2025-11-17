import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication disabled (migrating to custom backend)
export const base44 = createClient({
  appId: "689a6f0e76302c37fb75a390", 
  requiresAuth: false // Disabled to prevent redirect during migration
});
