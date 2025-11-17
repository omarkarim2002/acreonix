// Acreonix backend API wrappers replacing Base44 entities.
// These provide minimal methods used across the app. Extend as needed.
import { apiClient } from './client';

// Utility to build query string from simple filter object
function qs(params = {}) {
	if (!params || typeof params !== 'object') return '';
	const esc = encodeURIComponent;
	const query = Object.entries(params)
		.filter(([, v]) => v !== undefined && v !== null && v !== '')
		.map(([k, v]) => {
			// Handle arrays and objects by stringifying
			if (typeof v === 'object') {
				return `${esc(k)}=${esc(JSON.stringify(v))}`;
			}
			return `${esc(k)}=${esc(String(v))}`;
		})
		.join('&');
	return query ? `?${query}` : '';
}

// Auth user abstraction (replaces base44.auth)
export const User = {
	async me() {
		return apiClient.get('/api/auth/me', { auth: true });
	},
	async logout() {
		try { await apiClient.post('/api/auth/logout', {}, { auth: true }); } catch (_) {}
		localStorage.removeItem('auth_token');
	}
};

// Messaging
export const Message = {
  async filter(filters) {
    const response = await apiClient.get(`/api/messages${qs(filters)}`, { auth: true });
    // Backend returns { data: [...], pagination: {...} }, but frontend expects array
    return response.data || response;
  },
  async create(data) {
    return apiClient.post('/api/messages', data, { auth: true });
  }
};// Properties
export const Property = {
	async list(filters) {
		const response = await apiClient.get(`/api/properties${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async filter(filters) {
		return this.list(filters);
	},
	async get(id) {
		return apiClient.get(`/api/properties/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/properties', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/properties/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/properties/${id}`, { auth: true });
	}
};

// Transactions
export const Transaction = {
	async list(filters) {
		const response = await apiClient.get(`/api/transactions${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async filter(filters) {
		return this.list(filters);
	},
	async get(id) {
		return apiClient.get(`/api/transactions/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/transactions', data, { auth: true });
	},
	async bulkCreate(dataArray) {
		// Create transactions one by one since there's no bulk endpoint
		const results = await Promise.all(
			dataArray.map(data => apiClient.post('/api/transactions', data, { auth: true }))
		);
		return results;
	},
	async update(id, data) {
		return apiClient.patch(`/api/transactions/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/transactions/${id}`, { auth: true });
	}
};

// Tenants
export const Tenant = {
	async list(filters) {
		const response = await apiClient.get(`/api/tenants${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async filter(filters) {
		return this.list(filters);
	},
	async get(id) {
		return apiClient.get(`/api/tenants/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/tenants', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/tenants/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/tenants/${id}`, { auth: true });
	}
};

// Leases
export const Lease = {
	async list(filters) {
		const response = await apiClient.get(`/api/leases${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async filter(filters) {
		return this.list(filters);
	},
	async get(id) {
		return apiClient.get(`/api/leases/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/leases', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/leases/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/leases/${id}`, { auth: true });
	}
};

// Vendors
export const Vendor = {
	async list(filters) {
		const response = await apiClient.get(`/api/vendors${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/vendors/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/vendors', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/vendors/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/vendors/${id}`, { auth: true });
	}
};

// Maintenance Requests
export const MaintenanceRequest = {
	async list(filters) {
		const response = await apiClient.get(`/api/maintenance${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/maintenance/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/maintenance', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/maintenance/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/maintenance/${id}`, { auth: true });
	}
};

// Finance Accounts
export const FinanceAccount = {
	async list(filters) {
		const response = await apiClient.get(`/api/finance-accounts${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/finance-accounts/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/finance-accounts', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/finance-accounts/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/finance-accounts/${id}`, { auth: true });
	}
};

// Building
export const Building = {
	async list(filters) {
		const response = await apiClient.get(`/api/buildings${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/buildings/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/buildings', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/buildings/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/buildings/${id}`, { auth: true });
	}
};

// Property Owners
export const PropertyOwner = {
	async list(filters) {
		const response = await apiClient.get(`/api/owners${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/owners/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/owners', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/owners/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/owners/${id}`, { auth: true });
	}
};

// Property Managers
export const PropertyManager = {
	async list(filters) {
		const response = await apiClient.get(`/api/managers${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/managers/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/managers', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/managers/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/managers/${id}`, { auth: true });
	}
};

// Sale Properties (for sales pages)
export const SaleProperty = {
	async list(filters) {
		const response = await apiClient.get(`/api/sale-properties${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async filter(filters) {
		return this.list(filters);
	},
	async get(id) {
		return apiClient.get(`/api/sale-properties/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/sale-properties', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/sale-properties/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/sale-properties/${id}`, { auth: true });
	}
};

// Placeholder stubs for previously available entities (prevent runtime errors if imported)
// Return empty data instead of throwing to allow pages to load
const stub = name => new Proxy({}, { 
  get: () => async (...args) => { 
    console.warn(`${name} API not implemented yet - returning empty data`); 
    return []; 
  } 
});

// Management Fees - implemented
export const ManagementFee = {
	async list(filters) {
		const response = await apiClient.get(`/api/management-fees${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/management-fees/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/management-fees', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/management-fees/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/management-fees/${id}`, { auth: true });
	}
};

export const BalanceSheet = stub('BalanceSheet');
export const CustomFieldKey = stub('CustomFieldKey');
export const TenantCustomFieldKey = stub('TenantCustomFieldKey');
export const PropertyCustomFieldKey = stub('PropertyCustomFieldKey');
export const OwnerCustomFieldKey = stub('OwnerCustomFieldKey');
export const ImportantDate = stub('ImportantDate');
export const BusinessAccount = stub('BusinessAccount');
export const EmployeeAccount = stub('EmployeeAccount');
export const LeaseTemplate = stub('LeaseTemplate');
export const LeaseDocument = stub('LeaseDocument');
export const LegalCase = stub('LegalCase');
export const ComplianceCheck = stub('ComplianceCheck');
export const TenantMoveOut = {
	async list(filters) {
		const response = await apiClient.get(`/api/tenant-move-outs${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/tenant-move-outs/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/tenant-move-outs', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/tenant-move-outs/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/tenant-move-outs/${id}`, { auth: true });
	}
};
export const FinanceAccountShare = stub('FinanceAccountShare');

// Property Shares - implemented
export const PropertyShare = {
	async list(filters) {
		const response = await apiClient.get(`/api/property-shares${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/property-shares/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/property-shares', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/property-shares/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/property-shares/${id}`, { auth: true });
	}
};

// Management Companies - implemented
export const ManagementCompany = {
	async list(filters) {
		const response = await apiClient.get(`/api/management-companies${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/management-companies/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/management-companies', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/management-companies/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/management-companies/${id}`, { auth: true });
	}
};

// Sales Managers - implemented
export const SalesManager = {
	async list(filters) {
		const response = await apiClient.get(`/api/sales-managers${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/sales-managers/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/sales-managers', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/sales-managers/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/sales-managers/${id}`, { auth: true });
	}
};

// Sales Companies - implemented
export const SalesCompany = {
	async list(filters) {
		const response = await apiClient.get(`/api/sales-companies${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/sales-companies/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/sales-companies', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/sales-companies/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/sales-companies/${id}`, { auth: true });
	}
};

// Sales Assignments - implemented
export const SalesAssignment = {
	async list(filters) {
		const response = await apiClient.get(`/api/sales-assignments${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/sales-assignments/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/sales-assignments', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/sales-assignments/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/sales-assignments/${id}`, { auth: true });
	}
};

// Sale Property Owners - implemented
export const SalePropertyOwner = {
	async list(filters) {
		const response = await apiClient.get(`/api/sale-property-owners${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/sale-property-owners/${id}`, { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/sale-property-owners', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/sale-property-owners/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/sale-property-owners/${id}`, { auth: true });
	}
};

// User Subscriptions - implemented
export const UserSubscription = {
	async list(filters) {
		const response = await apiClient.get(`/api/user-subscriptions${qs(filters)}`, { auth: true });
		return response.data || response;
	},
	async get(id) {
		return apiClient.get(`/api/user-subscriptions/${id}`, { auth: true });
	},
	async getMe() {
		return apiClient.get('/api/user-subscriptions/me', { auth: true });
	},
	async create(data) {
		return apiClient.post('/api/user-subscriptions', data, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/user-subscriptions/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/user-subscriptions/${id}`, { auth: true });
	}
};

export const DataBackupRecord = stub('DataBackupRecord');
export const SaleOffer = stub('SaleOffer');
export const TenantLogin = stub('TenantLogin');

// SalesBuilding - stores as Building with custom_fields.type='sales'
export const SalesBuilding = {
	async list(filters) {
		// Filter buildings with type='sales' on the frontend since backend doesn't support custom_fields filtering
		const response = await apiClient.get(`/api/buildings${qs(filters)}`, { auth: true });
		const data = response.data || response;
		// Filter to only sales buildings
		const salesBuildings = Array.isArray(data) ? data.filter(b => b.custom_fields?.type === 'sales') : [];
		return salesBuildings;
	},
	async get(id) {
		return apiClient.get(`/api/buildings/${id}`, { auth: true });
	},
	async create(data) {
		const buildingData = {
			...data,
			custom_fields: { ...data.custom_fields, type: 'sales' }
		};
		return apiClient.post('/api/buildings', buildingData, { auth: true });
	},
	async update(id, data) {
		return apiClient.patch(`/api/buildings/${id}`, data, { auth: true });
	},
	async delete(id) {
		return apiClient.delete(`/api/buildings/${id}`, { auth: true });
	}
};