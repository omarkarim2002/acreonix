
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Edit, Trash2, ArrowUpRight as ArrowUpIcon, ArrowDownLeft as ArrowDownIcon, Building2, User } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

const getStatusColor = (status) => {
  switch (status) {
    case 'completed':
      return "bg-green-100 text-green-800";
    case 'pending':
      return "bg-yellow-100 text-yellow-800";
    case 'due':
      return "bg-red-100 text-red-800";
    case 'cancelled':
      return "bg-slate-100 text-slate-700";
    case 'bounced_cheque':
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-slate-100 text-slate-700";
  }
};

export default function TransactionList({
  transactions,
  properties,
  tenants,
  owners, // Added for sales transactions
  financeAccounts,
  isLoading,
  onEdit,
  onDelete,
  onDuplicate,
  onClearCheque,
  onClearExpense,
  onStatusChange,
  onInputChequeNumbers,
  globalCurrency,
  convertCurrency,
  formatCurrency,
  selectedTransactions,
  onSelectTransaction
}) {

  const getPropertyName = (transaction) => {
    const propertyId = transaction.sale_property_id || transaction.property_id;
    const property = properties.find(p => p.id === propertyId);
    return property?.name || 'N/A';
  };

  const getTenantName = (tenantId) => {
    if (!tenantId || !tenants) return null;
    const tenant = tenants.find(t => t.id === tenantId);
    return tenant?.name || null;
  };

  const handleStatusChange = async (transaction, newStatus) => {
    try {
      await onStatusChange(transaction.id, newStatus);
    } catch (error) {
      console.error("Error updating transaction status:", error);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { color: "bg-green-100 text-green-800 border-green-200", label: "Completed" },
      pending: { color: "bg-yellow-100 text-yellow-800 border-yellow-200", label: "Pending" },
      due: { color: "bg-red-100 text-red-800 border-red-200", label: "Due" },
      cancelled: { color: "bg-gray-100 text-gray-800 border-gray-200", label: "Cancelled" },
      bounced_cheque: { color: "bg-blue-100 text-blue-800 border-blue-200", label: "Bounced Cheque" },
      cheque_pending: { color: "bg-orange-100 text-orange-800 border-orange-200", label: "Cheque Pending" }
    };

    const config = statusConfig[status] || { color: "bg-slate-100 text-slate-700 border-slate-200", label: status?.replace(/_/g, ' ') || 'Unknown' };
    return <Badge className={`${config.color} border capitalize`}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-4">
      {isLoading ? (
        Array(3).fill(0).map((_, i) => (
          <Card key={i} className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <Skeleton className="h-6 w-3/4 mb-1" />
                    <Skeleton className="h-6 w-1/4" />
                  </div>
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-4">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-20 rounded-md" />
                  <Skeleton className="h-8 w-24 rounded-md" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-28 rounded-md" />
                  <Skeleton className="h-8 w-20 rounded-md" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      ) : transactions.length === 0 ? (
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardContent className="h-24 flex items-center justify-center text-center text-slate-500">
            No transactions found.
          </CardContent>
        </Card>
      ) : (
        <AnimatePresence>
          {transactions.map((transaction) => {
            const convertedAmount = convertCurrency(
              transaction.amount || 0,
              transaction.currency || 'USD',
              globalCurrency
            );
            const isPastDue = new Date(transaction.date) < new Date() && transaction.status === 'due';
            const isPaid = transaction.status === 'completed';
            const isBounced = transaction.status === 'bounced_cheque';
            const isChequePending = transaction.status === 'cheque_pending';
            const isOriginalCurrency = transaction.currency === globalCurrency;

            return (
              <motion.div
                key={transaction.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className={`bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 ${
                  isBounced ? 'border-l-4 border-l-blue-500' : isPastDue ? 'border-l-4 border-l-red-500' : isPaid ? 'border-l-4 border-l-green-500' : isChequePending ? 'border-l-4 border-l-orange-500' : ''
                }`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-start gap-4 flex-1">
                          <Checkbox
                              checked={selectedTransactions.includes(transaction.id)}
                              onCheckedChange={() => onSelectTransaction(transaction.id)}
                              className="self-center mt-1"
                          />
                          <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-3">
                                {transaction.type === 'income' ? (
                                  <ArrowUpIcon className="w-5 h-5 text-green-600" />
                                ) : (
                                  <ArrowDownIcon className="w-5 h-5 text-red-600" />
                                )}
                                <h3 className="font-semibold text-slate-800 text-lg">
                                  {transaction.description || 'No description'}
                                </h3>
                                {getStatusBadge(transaction.status)}
                                {isPastDue && (
                                  <Badge className="bg-red-100 text-red-800 border-red-200 border">
                                    Overdue
                                  </Badge>
                                )}
                                {isBounced && (
                                  <Badge className="bg-blue-100 text-blue-800 border-blue-200 border">
                                    Bounced
                                  </Badge>
                                )}
                                {isPaid && (
                                  <Badge className="bg-green-100 text-green-800 border-green-200 border">
                                    Paid
                                  </Badge>
                                )}
                                {isChequePending && (
                                  <Badge className="bg-orange-100 text-orange-800 border-orange-200 border">
                                    Cheque Pending
                                  </Badge>
                                )}
                              </div>

                              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <p className="text-slate-500">Property</p>
                                  <p className="font-medium text-slate-800">{getPropertyName(transaction)}</p>
                                </div>
                                <div>
                                  <p className="text-slate-500">Amount</p>
                                  <div className="space-y-1">
                                    <p className={`font-bold text-lg ${
                                      transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                      {transaction.type === 'income' ? '+' : '-'}
                                      {formatCurrency(convertedAmount, globalCurrency)}
                                    </p>
                                    {!isOriginalCurrency && (
                                      <p className="text-xs text-slate-500">
                                        Original: {formatCurrency(transaction.amount || 0, transaction.currency || 'USD')}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div>
                                  <p className="text-slate-500">Due Date</p>
                                  <p className="font-medium text-slate-800">
                                    {transaction.date ? format(new Date(transaction.date), 'MMM d, yyyy') : 'N/A'}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-slate-500">Category</p>
                                  <Badge variant="outline" className="capitalize">
                                    {transaction.category?.replace(/_/g, ' ') || 'N/A'}
                                  </Badge>
                                </div>
                              </div>

                              {/* Show additional details for specific payment methods */}
                              {(transaction.payment_method === 'cheque' || transaction.cheque_due_date || transaction.reference_number) && (
                                <div className="flex flex-wrap items-center gap-4 text-sm pt-2 border-t border-slate-100">
                                  {transaction.payment_method && (
                                      <div>
                                          <p className="text-slate-500">Payment Method</p>
                                          <p className="font-medium text-slate-800 capitalize">{transaction.payment_method?.replace(/_/g, ' ') || 'N/A'}</p>
                                      </div>
                                  )}
                                  {transaction.reference_number && (
                                    <div>
                                      <p className="text-slate-500">Cheque Number</p>
                                      <p className="font-medium text-slate-800">{transaction.reference_number}</p>
                                    </div>
                                  )}
                                  {transaction.cheque_due_date && (
                                    <div>
                                      <p className="text-slate-500">Cheque Due Date</p>
                                      <p className="font-medium text-slate-800">
                                        {format(new Date(transaction.cheque_due_date), 'MMM d, yyyy')}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )}

                              {transaction.tenant_id && (
                                <div className="text-sm">
                                  <p className="text-slate-500">Tenant</p>
                                  <p className="font-medium text-slate-800">{getTenantName(transaction.tenant_id)}</p>
                                </div>
                              )}

                              {transaction.notes && (
                                <div className="p-3 bg-slate-50 rounded-lg text-sm">
                                  <span className="text-slate-500">Notes:</span>
                                  <p className="text-slate-700 mt-1">{transaction.notes}</p>
                                </div>
                              )}
                          </div>
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        {/* Input Cheque Numbers Button */}
                        {transaction.payment_method === 'cheque' && !transaction.reference_number && onInputChequeNumbers && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onInputChequeNumbers(transaction)}
                            className="text-xs"
                          >
                            Input Cheque #
                          </Button>
                        )}

                        {/* Status Change Dropdown */}
                        {(transaction.status === 'pending' || transaction.status === 'due' || transaction.status === 'cheque_pending' || (transaction.status === 'completed' && transaction.payment_method === 'cheque')) && (
                          <Select
                            value={transaction.status}
                            onValueChange={(newStatus) => handleStatusChange(transaction, newStatus)}
                          >
                            <SelectTrigger className="w-36">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {/* Options for general pending/due items */}
                              {(transaction.status === 'pending' || transaction.status === 'due') && (
                                <>
                                  <SelectItem value="completed">Mark as Paid</SelectItem>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="due">Due</SelectItem>
                                  <SelectItem value="cancelled">Cancel</SelectItem>
                                </>
                              )}
                              
                              {/* Options for pending cheques */}
                              {transaction.status === 'cheque_pending' && (
                                <>
                                  <SelectItem value="completed">Mark as Cleared</SelectItem>
                                  <SelectItem value="bounced_cheque">Mark as Bounced</SelectItem>
                                </>
                              )}

                              {/* Option to mark a cleared cheque as bounced */}
                              {transaction.status === 'completed' && transaction.payment_method === 'cheque' && (
                                <SelectItem value="bounced_cheque">Mark as Bounced</SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                        )}
                        <Button variant="outline" size="icon" onClick={() => onEdit(transaction)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="destructive" size="icon" onClick={() => onDelete(transaction.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      )}
    </div>
  );
}
