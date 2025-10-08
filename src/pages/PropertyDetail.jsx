
import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Property } from '@/api/entities';
import { PropertyOwner } from '@/api/entities';
import { Building } from '@/api/entities';
import { PropertyManager } from '@/api/entities';
import { Tenant } from '@/api/entities';
import { Transaction } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
    ArrowLeft,
    Edit,
    Trash2,
    Building2,
    User as UserIcon,
    DollarSign,
    Calendar,
    Bed,
    Bath,
    Maximize,
    FileText,
    Receipt,
    Plus,
    Save,
    X
} from 'lucide-react';
import { formatCurrency } from '@/components/utils/currency';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';
import TransactionForm from '@/components/transactions/TransactionForm';

const InfoSection = ({ icon: Icon, title, children, className = "" }) => (
    <Card className={`bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg ${className}`}>
        <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-slate-800">
                <Icon className="w-5 h-5 text-slate-600" />
                {title}
            </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
            {children}
        </CardContent>
    </Card>
);

const InfoItem = ({ label, value }) => (
    <div className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0">
        <span className="text-sm text-slate-500">{label}</span>
        <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">{value || 'N/A'}</span>
        </div>
    </div>
);

const TransactionItem = ({ transaction, currency }) => {
    const isIncome = transaction.type === 'income';
    return (
        <div className="flex justify-between items-center p-3 rounded-lg hover:bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isIncome ? 'bg-green-100' : 'bg-red-100'}`}>
                    <DollarSign className={`w-5 h-5 ${isIncome ? 'text-green-600' : 'text-red-600'}`} />
                </div>
                <div>
                    <p className="font-medium text-slate-800">{transaction.description || "Transaction"}</p>
                    <p className="text-sm text-slate-500">{transaction.category} • {format(new Date(transaction.date), 'MMM dd, yyyy')}</p>
                </div>
            </div>
            <div className="text-right">
                <p className={`font-bold ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
                    {isIncome ? '+' : '-'} {formatCurrency(transaction.amount, transaction.currency || currency)}
                </p>
                <p className="text-xs text-slate-500 capitalize">{transaction.status}</p>
            </div>
        </div>
    );
};

export default function PropertyDetail() {
    const [property, setProperty] = useState(null);
    const [owner, setOwner] = useState(null);
    const [building, setBuilding] = useState(null);
    const [manager, setManager] = useState(null);
    const [tenants, setTenants] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [transactionsLoading, setTransactionsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});
    const [propertyOwnersForEdit, setPropertyOwnersForEdit] = useState([]);
    const [buildingsForEdit, setBuildingsForEdit] = useState([]);
    const [showTransactionForm, setShowTransactionForm] = useState(false);
    const [allTenants, setAllTenants] = useState([]);
    
    const location = useLocation();
    const navigate = useNavigate();
    const { toast } = useToast();

    const loadTransactions = useCallback(async (propertyId) => {
        setTransactionsLoading(true);
        try {
            const transactionsData = await Transaction.filter(
                { property_id: propertyId },
                '-date',
                10 // Load last 10 transactions
            );
            setTransactions(transactionsData || []);
        } catch (error) {
            console.error("Error loading transactions:", error);
        }
        setTransactionsLoading(false);
    }, []);

    const loadPropertyData = useCallback(async (propertyId) => {
        setIsLoading(true);
        try {
            const user = await User.me();
            setCurrentUser(user);

            const [propertyData, ownersData, buildingsData, managersData, tenantsData, allTenantsData] = await Promise.all([
                Property.filter({ id: propertyId }),
                PropertyOwner.list(),
                Building.list(),
                PropertyManager.list(),
                Tenant.filter({ property_id: propertyId }),
                Tenant.list(), // For the transaction form
            ]);

            if (propertyData.length === 0) {
                toast({
                    title: "Property not found",
                    description: "The requested property could not be found.",
                    variant: "destructive"
                });
                navigate(createPageUrl('Properties'));
                return;
            }

            const prop = propertyData[0];
            setProperty(prop);
            
            // Initialize form data with consistent structure for editing
            const monthlyRent = prop.annual_rent ? prop.annual_rent / 12 : 0;
            setFormData({
                ...prop,
                monthly_rent: monthlyRent,
                // Ensure IDs are strings for Select component
                building_id: prop.building_id ? String(prop.building_id) : '',
                owner_id: prop.owner_id ? String(prop.owner_id) : '',
            });

            const propertyOwner = ownersData.find(o => o.id === prop.owner_id);
            setOwner(propertyOwner);

            const propertyBuilding = buildingsData.find(b => b.id === prop.building_id);
            setBuilding(propertyBuilding);

            const propertyManager = managersData.find(m => m.id === prop.manager_id);
            setManager(propertyManager);

            setTenants(tenantsData || []);
            setAllTenants(allTenantsData || []);
            
            loadTransactions(propertyId);
        } catch (error) {
            console.error("Error loading property data:", error);
            toast({
                title: "Error",
                description: "Failed to load property details.",
                variant: "destructive"
            });
        }
        setIsLoading(false);
    }, [toast, navigate, loadTransactions]);

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const propertyId = searchParams.get('id');
        if (propertyId) {
            loadPropertyData(propertyId);
        } else {
            navigate(createPageUrl('Properties'));
        }
    }, [location, navigate, loadPropertyData]);

    const handleEdit = async () => {
        setIsEditing(true);
        try {
            const [ownersData, buildingsData] = await Promise.all([
                PropertyOwner.list(),
                Building.list(),
            ]);
            setPropertyOwnersForEdit(ownersData || []);
            setBuildingsForEdit(buildingsData || []);
        } catch (error) {
            console.error("Error loading editing data:", error);
            toast({ title: "Error", description: "Failed to load data for editing.", variant: "destructive" });
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        if (property) {
            const monthlyRent = property.annual_rent ? property.annual_rent / 12 : 0;
            setFormData({
                ...property,
                monthly_rent: monthlyRent,
                building_id: property.building_id ? String(property.building_id) : '',
                owner_id: property.owner_id ? String(property.owner_id) : '',
            }); // Reset form data to original property values
        }
    };

    const handleFormChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        try {
            // Convert monthly rent to annual rent
            const monthlyRent = parseFloat(formData.monthly_rent) || 0;
            const annualRent = monthlyRent * 12;

            // Prepare update data with consistent structure
            const updatedData = {
                ...formData,
                annual_rent: annualRent,
                monthly_rent: undefined, // Remove this field as it's not stored
                // Handle numeric fields properly
                bedrooms: formData.bedrooms ? parseInt(formData.bedrooms, 10) : null,
                bathrooms: formData.bathrooms ? parseFloat(formData.bathrooms) : null,
                square_footage: formData.square_footage ? parseInt(formData.square_footage, 10) : null,
                max_tenants: formData.max_tenants ? parseInt(formData.max_tenants, 10) : null,
                service_charge_amount: formData.service_charge_amount ? parseFloat(formData.service_charge_amount) : null,
                ground_rent_amount: formData.ground_rent_amount ? parseFloat(formData.ground_rent_amount) : null,
                // Handle foreign key fields properly - Ensure they are strings or null
                building_id: formData.building_id ? String(formData.building_id) : null,
                owner_id: formData.owner_id ? String(formData.owner_id) : null,
            };

            // Remove any undefined values
            Object.keys(updatedData).forEach(key => {
                if (updatedData[key] === undefined) {
                    delete updatedData[key];
                }
            });

            await Property.update(property.id, updatedData);

            toast({ 
                title: "Success", 
                description: "Property updated successfully." 
            });
            
            setIsEditing(false);
            
            // Reload property data to reflect changes
            loadPropertyData(property.id);
            
        } catch (error) {
            console.error("Error updating property:", error);
            toast({ 
                title: "Error", 
                description: `Failed to update property. ${error.message || ''}`, 
                variant: "destructive" 
            });
        }
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this property? This action cannot be undone.")) return;
        try {
            await Property.delete(property.id);
            toast({
                title: "Success",
                description: "Property deleted successfully."
            });
            navigate(createPageUrl('Properties'));
        } catch (error) {
            console.error("Error deleting property:", error);
            toast({
                title: "Error",
                description: "Failed to delete property.",
                variant: "destructive"
            });
        }
    };

    const handleTransactionSubmit = async (data) => {
        try {
            await Transaction.create({ ...data, property_id: property.id });
            toast({ title: "Success", description: "Transaction created successfully." });
            setShowTransactionForm(false);
            loadTransactions(property.id); // Refresh recent transactions
        } catch (error) {
            console.error("Failed to save transaction:", error);
            toast({ title: "Error", description: "Failed to save the transaction.", variant: "destructive" });
        }
    };

    if (isLoading) {
        return (
            <div className="p-6 md:p-8">
                <div className="max-w-6xl mx-auto">
                    <div className="animate-pulse space-y-6">
                        <div className="h-8 bg-slate-200 rounded w-1/3"></div>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="h-64 bg-slate-200 rounded"></div>
                            <div className="h-64 bg-slate-200 rounded"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!property) {
        return (
            <div className="p-6 md:p-8">
                <div className="max-w-6xl mx-auto text-center">
                    <h1 className="text-2xl font-bold text-slate-800">Property not found</h1>
                    <Button asChild className="mt-4">
                        <Link to={createPageUrl('Properties')}>
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Properties
                        </Link>
                    </Button>
                </div>
            </div>
        );
    }

    const statusColors = {
        occupied: 'bg-green-100 text-green-800',
        vacant: 'bg-yellow-100 text-yellow-800',
        maintenance: 'bg-red-100 text-red-800',
    };

    const ownershipTypeDisplay = {
        owned: 'Owned by you',
        managing: 'Managed by you',
        shared_to_me: 'Shared with you'
    };

    const displayMonthlyRent = isEditing ? parseFloat(formData.monthly_rent) || 0 : (property.annual_rent ? property.annual_rent / 12 : 0);
    const displayAnnualRent = isEditing ? (parseFloat(formData.monthly_rent) || 0) * 12 : property.annual_rent;

    return (
        <div className="p-6 md:p-8 min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" asChild>
                            <Link to={createPageUrl('Properties')}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back to Properties
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">
                                {isEditing ? (
                                    <Input
                                        value={formData.name || ''}
                                        onChange={(e) => handleFormChange('name', e.target.value)}
                                        className="text-3xl font-bold p-0 h-auto border-none focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
                                        placeholder="Property Name"
                                    />
                                ) : (
                                    property.name
                                )}
                            </h1>
                            <p className="text-slate-600">
                                {isEditing ? (
                                    <Input
                                        value={formData.address || ''}
                                        onChange={(e) => handleFormChange('address', e.target.value)}
                                        className="text-base p-0 h-auto border-none focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent mt-1"
                                        placeholder="Property Address"
                                    />
                                ) : (
                                    property.address
                                )}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {isEditing ? (
                            <>
                                <Button onClick={handleSave}>
                                    <Save className="w-4 h-4 mr-2" />
                                    Save Changes
                                </Button>
                                <Button variant="outline" onClick={handleCancel}>
                                    <X className="w-4 h-4 mr-2" />
                                    Cancel
                                </Button>
                            </>
                        ) : (
                            <>
                                <Badge className={`${statusColors[property.status]} capitalize`}>{property.status}</Badge>
                                <Badge variant="outline" className="capitalize">{property.property_type}</Badge>
                                <Button onClick={handleEdit}>
                                    <Edit className="w-4 h-4 mr-2" />
                                    Edit Property
                                </Button>
                                <Button variant="destructive" onClick={handleDelete}>
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Basic Information */}
                        <InfoSection icon={Building2} title="Property Details">
                            <div className="grid md:grid-cols-2 gap-x-6">
                                {isEditing ? (
                                    <>
                                        <div className="space-y-1 py-2">
                                            <Label htmlFor="building-select">Building</Label>
                                            <Select value={formData.building_id ? String(formData.building_id) : ''} onValueChange={(v) => handleFormChange('building_id', v)}>
                                                <SelectTrigger id="building-select"><SelectValue placeholder="Select building..."/></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value={null}>None</SelectItem> {/* Option for null */}
                                                    {buildingsForEdit.map(b => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1 py-2">
                                            <Label htmlFor="owner-select">Owner</Label>
                                            <Select value={formData.owner_id ? String(formData.owner_id) : ''} onValueChange={(v) => handleFormChange('owner_id', v)}>
                                                <SelectTrigger id="owner-select"><SelectValue placeholder="Select owner..."/></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value={null}>None</SelectItem> {/* Option for null */}
                                                    {propertyOwnersForEdit.map(o => <SelectItem key={o.id} value={String(o.id)}>{o.name}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1 py-2"><Label>Manager</Label><p className="font-semibold text-slate-800">{manager?.name || 'N/A'}</p></div>
                                        <div className="space-y-1 py-2"><Label>Ownership Type</Label><p className="font-semibold text-slate-800">{ownershipTypeDisplay[property.ownership_type]}</p></div>
                                        <div className="space-y-1 py-2"><Label>Bedrooms</Label><Input type="number" value={formData.bedrooms || ''} onChange={e => handleFormChange('bedrooms', e.target.value)} /></div>
                                        <div className="space-y-1 py-2"><Label>Bathrooms</Label><Input type="number" step="0.5" value={formData.bathrooms || ''} onChange={e => handleFormChange('bathrooms', e.target.value)} /></div>
                                        <div className="space-y-1 py-2"><Label>Square Footage</Label><Input type="number" value={formData.square_footage || ''} onChange={e => handleFormChange('square_footage', e.target.value)} /></div>
                                        <div className="space-y-1 py-2"><Label>Max Tenants</Label><Input type="number" value={formData.max_tenants || ''} onChange={e => handleFormChange('max_tenants', e.target.value)} /></div>
                                    </>
                                ) : (
                                    <>
                                        <InfoItem label="Building" value={building?.name} />
                                        <InfoItem label="Owner" value={owner?.name} />
                                        <InfoItem label="Manager" value={manager?.name} />
                                        <InfoItem label="Ownership Type" value={ownershipTypeDisplay[property.ownership_type]} />
                                        <InfoItem label="Bedrooms" value={property.bedrooms} />
                                        <InfoItem label="Bathrooms" value={property.bathrooms} />
                                        <InfoItem label="Square Footage" value={property.square_footage ? `${property.square_footage.toLocaleString()} sqft` : null} />
                                        <InfoItem label="Max Tenants" value={property.max_tenants} />
                                    </>
                                )}
                            </div>
                        </InfoSection>

                        {/* Financial Information */}
                        <InfoSection icon={DollarSign} title="Financial Details">
                            <div className="grid md:grid-cols-2 gap-x-6">
                                {isEditing ? (
                                    <>
                                        <div className="space-y-1 py-2">
                                            <Label>Monthly Rent</Label>
                                            <Input type="number" value={formData.monthly_rent || ''} onChange={e => handleFormChange('monthly_rent', e.target.value)} />
                                        </div>
                                        <div className="space-y-1 py-2">
                                            <Label>Annual Rent</Label>
                                            <p className="font-semibold pt-2 text-slate-800">{formatCurrency(displayAnnualRent, formData.currency)}</p>
                                        </div>
                                        <div className="space-y-1 py-2">
                                            <Label>Service Charge</Label>
                                            <div className="flex gap-2">
                                                <Input type="number" value={formData.service_charge_amount || ''} onChange={e => handleFormChange('service_charge_amount', e.target.value)} />
                                                <Select value={formData.service_charge_frequency || ''} onValueChange={v => handleFormChange('service_charge_frequency', v)}>
                                                    <SelectTrigger><SelectValue placeholder="Frequency"/></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="monthly">Monthly</SelectItem>
                                                        <SelectItem value="quarterly">Quarterly</SelectItem>
                                                        <SelectItem value="bi-annually">Bi-Annually</SelectItem>
                                                        <SelectItem value="annually">Annually</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <div className="space-y-1 py-2">
                                            <Label>Ground Rent</Label>
                                            <div className="flex gap-2">
                                                <Input type="number" value={formData.ground_rent_amount || ''} onChange={e => handleFormChange('ground_rent_amount', e.target.value)} />
                                                <Select value={formData.ground_rent_frequency || ''} onValueChange={v => handleFormChange('ground_rent_frequency', v)}>
                                                    <SelectTrigger><SelectValue placeholder="Frequency"/></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="monthly">Monthly</SelectItem>
                                                        <SelectItem value="quarterly">Quarterly</SelectItem>
                                                        <SelectItem value="bi-annually">Bi-Annually</SelectItem>
                                                        <SelectItem value="annually">Annually</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <div className="space-y-1 py-2">
                                            <Label>Currency</Label>
                                            <Select value={formData.currency} onValueChange={v => handleFormChange('currency', v)}>
                                                <SelectTrigger><SelectValue/></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="USD">USD</SelectItem>
                                                    <SelectItem value="GBP">GBP</SelectItem>
                                                    <SelectItem value="EUR">EUR</SelectItem>
                                                    <SelectItem value="AED">AED</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <InfoItem label="Monthly Rent" value={formatCurrency(displayMonthlyRent, property.currency)} />
                                        <InfoItem label="Annual Rent" value={formatCurrency(property.annual_rent, property.currency)} />
                                        <InfoItem label="Service Charge" value={property.service_charge_amount ? `${formatCurrency(property.service_charge_amount, property.currency)} / ${property.service_charge_frequency}` : null} />
                                        <InfoItem label="Ground Rent" value={property.ground_rent_amount ? `${formatCurrency(property.ground_rent_amount, property.currency)} / ${property.ground_rent_frequency}` : null} />
                                        <InfoItem label="Currency" value={property.currency} />
                                    </>
                                )}
                            </div>
                        </InfoSection>

                        {/* Tenants */}
                        <InfoSection icon={UserIcon} title={`Tenants (${tenants.length})`}>
                            {tenants.length > 0 ? (
                                <div className="space-y-3">
                                    {tenants.map(tenant => (
                                        <div key={tenant.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                                            <div>
                                                <p className="font-medium text-slate-800">{tenant.name}</p>
                                                <p className="text-sm text-slate-500">{tenant.email}</p>
                                            </div>
                                            <Badge className={tenant.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}>
                                                {tenant.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-6 text-slate-500">
                                    <UserIcon className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                                    <p>No tenants assigned to this property</p>
                                    <Button asChild className="mt-2" size="sm">
                                        <Link to={createPageUrl('Tenants')}>
                                            <Plus className="w-4 h-4 mr-2" />
                                            Add Tenant
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </InfoSection>

                        {/* Description */}
                        <InfoSection icon={FileText} title="Description">
                            {isEditing ? (
                                <Textarea
                                    value={formData.description || ''}
                                    onChange={e => handleFormChange('description', e.target.value)}
                                    rows={5}
                                    placeholder="Enter property description..."
                                />
                            ) : (
                                <p className="text-slate-700 whitespace-pre-wrap">{property.description || "No description provided."}</p>
                            )}
                        </InfoSection>
                    </div>

                    {/* Right Column - Transactions */}
                    <div className="space-y-6">
                        <Card className="h-full flex flex-col bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <CardTitle className="flex items-center gap-2 text-slate-800">
                                    <Receipt className="w-5 h-5 text-slate-600" />
                                    Recent Transactions
                                </CardTitle>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link to={createPageUrl(`Transactions?property_id=${property.id}`)}>
                                            <Receipt className="w-4 h-4 mr-2" />
                                            View All
                                        </Link>
                                    </Button>
                                    <Button size="sm" onClick={() => setShowTransactionForm(true)}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-grow pt-0">
                                {transactionsLoading ? (
                                    <div className="space-y-3">
                                        {Array(3).fill(0).map((_, i) => (
                                            <div key={i} className="animate-pulse h-16 bg-slate-100 rounded-lg"></div>
                                        ))}
                                    </div>
                                ) : transactions.length > 0 ? (
                                    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                                        {transactions.map(tx => (
                                            <TransactionItem key={tx.id} transaction={tx} currency={property.currency} />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-10 text-slate-500">
                                        <Receipt className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                                        <p>No recent transactions found.</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
            {showTransactionForm && (
                <TransactionForm
                    transaction={null}
                    properties={[property]}
                    tenants={allTenants}
                    financeAccounts={[]} // Assuming financeAccounts are not needed or handled elsewhere for now
                    onSubmit={handleTransactionSubmit}
                    onCancel={() => setShowTransactionForm(false)}
                    isOpen={showTransactionForm}
                />
            )}
        </div>
    );
}
