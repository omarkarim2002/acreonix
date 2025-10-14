
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { CalendarIcon, User } from "lucide-react";
import { format, parseISO } from "date-fns";

const rentalIncomeCategories = [
    { value: 'rent_received', label: 'Rent Received' },
    { value: 'management_income', label: 'Management Income' },
    { value: 'other', label: 'Other Income' },
];

const rentalExpenseCategories = [
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'utilities', label: 'Utilities' },
    { value: 'insurance', label: 'Insurance' },
    { value: 'taxes', label: 'Taxes' },
    { value: 'repairs', label: 'Repairs' },
    { value: 'advertising', label: 'Advertising' },
    { value: 'legal', label: 'Legal' },
    { value: 'mortgage_payment', label: 'Mortgage Payment' },
    { value: 'service_charge', label: 'Service Charge' },
    { value: 'ground_rent', label: 'Ground Rent' },
    { value: 'other', label: 'Other Expense' },
];

const salesIncomeCategories = [
    { value: 'sale_proceeds', label: 'Sale Proceeds' },
    { value: 'other', label: 'Other Income' },
];

const salesExpenseCategories = [
    { value: 'agent_commission', label: 'Agent Commission' },
    { value: 'closing_costs', label: 'Closing Costs' },
    { value: 'staging_costs', label: 'Staging Costs' },
    { value: 'repairs', label: 'Repairs' },
    { value: 'legal', label: 'Legal Fees' },
    { value: 'advertising', label: 'Advertising' },
    { value: 'other', label: 'Other Expense' },
];

export default function TransactionForm({
  transaction,
  properties = [],
  tenants = [],
  financeAccounts = [],
  onSubmit,
  onCancel,
  defaultType,
  isOpen = false,
  context = 'rental' // New prop: 'rental' or 'sale'
}) {
  const getInitialState = () => {
    let initialType = 'expense';
    let initialCategory = context === 'rental' ? 'maintenance' : 'agent_commission';

    // Apply defaultType for rental context if provided
    if (context === 'rental') {
      if (defaultType === 'management_income') {
        initialType = 'income';
        initialCategory = 'management_income';
      } else if (defaultType === 'rent_received') {
        initialType = 'income';
        initialCategory = 'rent_received';
      }
    }

    return {
      property_id: '', // Used for both rental.property_id and sale.sale_property_id internally
      type: initialType,
      category: initialCategory,
      finance_account_id: '',
      description: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      currency: 'USD',
      payment_method: 'bank_transfer',
      cheque_due_date: '',
      status: 'completed',
      vat_rate: 0,
      reference_number: '',
      notes: '',
      tenant_id: ''
    };
  };

  const [formData, setFormData] = useState(getInitialState());

  useEffect(() => {
    if (isOpen) {
      if (transaction) {
        const initialFormState = {
          ...getInitialState(), // Start with a fresh state based on current context
          ...transaction, // Overlay existing transaction data
          // Specific overrides/formatting
          date: transaction.date ? format(parseISO(transaction.date), 'yyyy-MM-dd') : new Date().toISOString().split('T')[0],
          cheque_due_date: transaction.cheque_due_date ? format(parseISO(transaction.cheque_due_date), 'yyyy-MM-dd') : '',
          vat_rate: transaction.vat_rate !== undefined ? transaction.vat_rate : 0,
          tenant_id: transaction.tenant_id || '', // Ensure tenant_id is an empty string if null/undefined
        };

        // Handle property ID based on context for existing transactions
        if (context === 'rental' && transaction.property_id) {
          initialFormState.property_id = transaction.property_id;
        } else if (context === 'sale' && transaction.sale_property_id) {
          initialFormState.property_id = transaction.sale_property_id; // Map sale_property_id to property_id in formData
        } else {
            // If the transaction's property type doesn't match the context
            // or if property_id/sale_property_id is missing, clear it.
            initialFormState.property_id = '';
        }

        setFormData(initialFormState);
      } else {
        setFormData(getInitialState()); // Reset to default state for new transaction
      }
    }
  }, [transaction, isOpen, context, defaultType]);

  const handleChange = (field, value) => {
    setFormData(prevData => {
      const newFormData = { ...prevData, [field]: value };
      
      if (field === 'type') {
        if (value === 'income') {
            newFormData.category = context === 'rental' ? 'rent_received' : 'sale_proceeds';
        } else { // expense
            newFormData.category = context === 'rental' ? 'maintenance' : 'agent_commission';
        }
        // Tenant ID is only relevant for rental income
        if (context === 'rental') {
          newFormData.tenant_id = ''; // Clear tenant_id if type changes or context is rental
        }
      }

      // If property changes for rental context, clear tenant_id
      if (field === 'property_id' && context === 'rental') {
        newFormData.tenant_id = '';
      }

      // When payment method is changed to cheque, set status to pending.
      // If changed away from cheque, revert to a sensible default.
      if (field === 'payment_method') {
        if (value === 'cheque') {
          newFormData.status = 'cheque_pending';
        } else if (prevData.payment_method === 'cheque') { // Only revert if it was cheque before
          newFormData.status = 'completed';
        }
      }
      return newFormData;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const submissionData = { ...formData };
    if (context === 'sale') {
        submissionData.sale_property_id = submissionData.property_id; // Map property_id to sale_property_id
        delete submissionData.property_id; // Remove property_id as it's not relevant for sale on backend
    } else { // rental context
        // Ensure tenant_id is only sent for income type in rental context
        if (submissionData.type === 'expense') {
            delete submissionData.tenant_id;
        }
    }
    await onSubmit(submissionData);
  };

  let currentIncomeCategories, currentExpenseCategories;
  if (context === 'sale') {
    currentIncomeCategories = salesIncomeCategories;
    currentExpenseCategories = salesExpenseCategories;
  } else { // context === 'rental'
    currentIncomeCategories = rentalIncomeCategories;
    currentExpenseCategories = rentalExpenseCategories;
  }

  const categories = formData.type === 'income' ? currentIncomeCategories : currentExpenseCategories;

  // Safe array filtering with default empty arrays
  const safeProperties = Array.isArray(properties) ? properties : [];
  const safeTenants = Array.isArray(tenants) ? tenants : [];
  const safeFinanceAccounts = Array.isArray(financeAccounts) ? financeAccounts : [];

  const filteredTenants = formData.property_id && safeTenants.length > 0
    ? safeTenants.filter(t => t && t.property_id === formData.property_id)
    : [];

  const filteredFinanceAccounts = safeFinanceAccounts.filter(acc => {
    if (!acc) return false;
    if (formData.type === 'income') return acc.account_type === 'revenue' || acc.account_type === 'asset';
    if (formData.type === 'expense') return acc.account_type === 'expense' || acc.account_type === 'liability' || acc.account_type === 'asset';
    return true;
  });

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onCancel}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-800">
            {transaction ? "Edit" : "Add New"} {context === 'sale' ? "Sales" : "Rental"} Transaction
          </DialogTitle>
        </DialogHeader>
        
        <form id="transaction-form" onSubmit={handleSubmit} className="space-y-6 max-h-[80vh] overflow-y-auto p-1 pr-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700" htmlFor="property_id">Property *</Label>
              <Select
                value={formData.property_id} // formData.property_id is now the single source of truth for selected property ID
                onValueChange={(value) => handleChange('property_id', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a property" />
                </SelectTrigger>
                <SelectContent>
                  {safeProperties.map(prop => (
                    <SelectItem key={prop.id} value={prop.id}>
                      {prop.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700" htmlFor="finance_account_id">Finance Account (Optional)</Label>
              <Select
                value={formData.finance_account_id || ""}
                onValueChange={(value) => handleChange('finance_account_id', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Assign to a financial account" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>None</SelectItem>
                  {filteredFinanceAccounts.map(acc => (
                    <SelectItem key={acc.id} value={acc.id}>
                      {acc.account_name} ({acc.account_number})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select
                      value={formData.type}
                      onValueChange={(value) => handleChange('type', value)}
                  >
                      <SelectTrigger>
                          <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                          <SelectItem value="income">Income</SelectItem>
                          <SelectItem value="expense">Expense</SelectItem>
                      </SelectContent>
                  </Select>
              </div>

              <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                      value={formData.category}
                      onValueChange={(value) => handleChange('category', value)}
                  >
                      <SelectTrigger>
                          <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                          {categories.map(cat => (
                              <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
              </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">Date Received *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.date ? format(new Date(formData.date + 'T00:00:00'), 'PPP') : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.date ? new Date(formData.date + 'T00:00:00') : undefined}
                      onSelect={(date) => {
                        if (date) {
                          const year = date.getFullYear();
                          const month = String(date.getMonth() + 1).padStart(2, '0');
                          const day = String(date.getDate()).padStart(2, '0');
                          handleChange('date', `${year}-${month}-${day}`);
                        }
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">Amount *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => handleChange('amount', e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">Currency</Label>
                <Select value={formData.currency} onValueChange={(value) => handleChange('currency', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="AED">AED (د.إ)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">Payment Method</Label>
                <Select value={formData.payment_method} onValueChange={(value) => handleChange('payment_method', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">Status</Label>
                <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="due">Due</SelectItem>
                    <SelectItem value="cheque_pending">Cheque Pending</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.payment_method === 'cheque' && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-slate-700">Cheque Due Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.cheque_due_date ? format(new Date(formData.cheque_due_date + 'T00:00:00'), 'PPP') : <span>When will cheque clear?</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.cheque_due_date ? new Date(formData.cheque_due_date + 'T00:00:00') : undefined}
                        onSelect={(date) => {
                          if (date) {
                            const year = date.getFullYear();
                            const month = String(date.getMonth() + 1).padStart(2, '0');
                            const day = String(date.getDate()).padStart(2, '0');
                            handleChange('cheque_due_date', `${year}-${month}-${day}`);
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                    </Popover>
                </div>
              )}
          </div>

          {context === 'rental' && formData.type === 'income' && (
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700 flex items-center gap-2" htmlFor="tenant_id">
                <User className="w-4 h-4" />
                Allocate to Tenant (Optional)
              </Label>
              <Select
                value={formData.tenant_id || ""}
                onValueChange={(value) => handleChange('tenant_id', value)}
                disabled={!formData.property_id || filteredTenants.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder={!formData.property_id ? "Select a property first" : (filteredTenants.length === 0 ? "No tenants for this property" : "Select a tenant...")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>None / Not Allocated</SelectItem>
                  {filteredTenants.map(tenant => (
                    <SelectItem key={tenant.id} value={tenant.id}>
                      {tenant.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="e.g., Monthly Rent - April"
                  required
              />
          </div>

          <div className="space-y-2">
              <Label htmlFor="vat_rate">VAT Rate (%)</Label>
              <Input
                  id="vat_rate"
                  type="number"
                  value={formData.vat_rate}
                  onChange={(e) => handleChange('vat_rate', parseFloat(e.target.value) || 0)}
                  placeholder="e.g., 5, 10, 15"
                  min="0"
                  max="100"
                  step="0.1"
              />
          </div>

          <div className="space-y-2">
              <Label htmlFor="reference_number">Reference Number</Label>
              <Input
                  id="reference_number"
                  value={formData.reference_number}
                  onChange={(e) => handleChange('reference_number', e.target.value)}
                  placeholder="e.g., Cheque #123, Invoice #456"
              />
          </div>

          <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  placeholder="Additional details about the transaction"
                  rows={3}
              />
          </div>
        </form>

        <DialogFooter className="pt-6">
            <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
            </Button>
            <Button type="submit" form="transaction-form" className="bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600">
                {transaction ? 'Update Transaction' : 'Create Transaction'}
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
