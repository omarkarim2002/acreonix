
import React, { useState, useEffect, useCallback } from "react";
import { SaleProperty } from "@/api/entities";
import { SalesManager } from "@/api/entities";
import { SalesAssignment } from "@/api/entities"; // Fixed syntax error here
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  MapPin, 
  Bed, 
  Bath, 
  Maximize, 
  Calendar,
  Building2,
  Share2,
  ExternalLink,
  Heart,
  HeartOff,
  Users,
  Eye,
  Layers // Added Layers icon
} from "lucide-react";
import { useCurrency } from '@/components/contexts/CurrencyContext';
import { formatCurrency, convertCurrency } from '@/components/utils/currency';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import PropertySaleForm from '../components/property-sales/PropertySaleForm';
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";

export default function SalePropertyDetail() {
  const [property, setProperty] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [salesManagers, setSalesManagers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [assignedManagers, setAssignedManagers] = useState([]);
  const [isFavorited, setIsFavorited] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { globalCurrency } = useCurrency();

  const urlParams = new URLSearchParams(window.location.search);
  const propertyId = urlParams.get('id');

  const statusColors = {
    active: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    sold: 'bg-blue-100 text-blue-800',
    withdrawn: 'bg-red-100 text-red-800',
  };

  const loadFavoriteStatus = useCallback(() => {
    try {
      const savedFavorites = localStorage.getItem('acreonix_sale_favorites');
      if (savedFavorites) {
        const favorites = new Set(JSON.parse(savedFavorites));
        setIsFavorited(favorites.has(propertyId));
      } else {
        setIsFavorited(false); // Default to false if no favorites saved
      }
    } catch (error) {
      console.error("Error loading favorite status:", error);
      setIsFavorited(false); // Ensure state is reset on error
    }
  }, [propertyId]);

  const loadPropertyData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Attempt to load current user
      const user = await User.me();
      setCurrentUser(user);

      // Attempt to load property data with user context (RLS)
      const [propertyData, managersData, assignmentsData] = await Promise.all([
        SaleProperty.filter({ id: propertyId }),
        SalesManager.list(),
        SalesAssignment.list(),
      ]);

      if (propertyData.length > 0) {
        setProperty(propertyData[0]);
        setSalesManagers(managersData);
        setAssignments(assignmentsData);
        
        // Get assigned managers for this property
        const propertyAssignments = assignmentsData.filter(a => a.sale_property_id === propertyId);
        const managers = propertyAssignments.map(assignment => {
          return managersData.find(m => m.id === assignment.sales_manager_id);
        }).filter(Boolean);
        setAssignedManagers(managers);

        // Check if property is favorited
        loadFavoriteStatus();
      } else {
        // Try fetching as a public property if user is not logged in or doesn't have access
        try {
            const publicProperty = await SaleProperty.filter({ id: propertyId, rls: 'public' });
            if (publicProperty.length > 0) {
                setProperty(publicProperty[0]);
                setCurrentUser(null); // Explicitly set user to null as this is a public view fallback
                setSalesManagers([]); // Clear manager data for public view
                setAssignments([]); // Clear assignment data for public view
                setAssignedManagers([]); // Clear assigned managers for public view
                loadFavoriteStatus(); // Still try to load favorite status for public properties
            } else {
                navigate(createPageUrl('PropertySales'));
            }
        } catch (publicError) {
             console.error("Error loading public property data:", publicError);
             navigate(createPageUrl('PropertySales'));
        }
      }
    } catch (error) {
      // This catch block handles errors from User.me() or initial SaleProperty.filter/lists
      console.error("Error loading property data (initial attempt):", error);
      // Fallback: Try fetching as a public property if initial attempt failed (e.g., user not logged in, RLS denied)
       try {
            const publicProperty = await SaleProperty.filter({ id: propertyId, rls: 'public' });
            if (publicProperty.length > 0) {
                setProperty(publicProperty[0]);
                setCurrentUser(null); // Explicitly set user to null as this is a public view fallback
                setSalesManagers([]); // Clear manager data for public view
                setAssignments([]); // Clear assignment data for public view
                setAssignedManagers([]); // Clear assigned managers for public view
                loadFavoriteStatus(); // Still try to load favorite status for public properties
            } else {
                navigate(createPageUrl('PropertySales'));
            }
        } catch (publicError) {
             console.error("Error loading public property data:", publicError);
             navigate(createPageUrl('PropertySales'));
        }
    }
    setIsLoading(false);
  }, [propertyId, navigate, loadFavoriteStatus]);

  const toggleFavorite = () => {
    try {
      const savedFavorites = localStorage.getItem('acreonix_sale_favorites');
      let favorites = savedFavorites ? new Set(JSON.parse(savedFavorites)) : new Set();
      
      if (favorites.has(propertyId)) {
        favorites.delete(propertyId);
        setIsFavorited(false);
        toast({ title: "Removed from favorites" });
      } else {
        favorites.add(propertyId);
        setIsFavorited(true);
        toast({ title: "Added to favorites" });
      }
      
      localStorage.setItem('acreonix_sale_favorites', JSON.stringify([...favorites]));
    } catch (error) {
      console.error("Error updating favorites:", error);
      toast({
        title: "Error",
        description: "Could not update favorites",
        variant: "destructive"
      });
    }
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}${createPageUrl('PublicPropertyView')}?id=${propertyId}`;
    navigator.clipboard.writeText(shareUrl);
    toast({ title: "Link copied to clipboard!" });
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleDelete = async () => {
    try {
      await SaleProperty.delete(propertyId);
      toast({ title: "Property deleted successfully" });
      navigate(createPageUrl('PropertySales'));
    } catch (error) {
      console.error("Error deleting property:", error);
      toast({
        title: "Error",
        description: "Could not delete property",
        variant: "destructive"
      });
    }
  };

  const handleSubmit = async (propertyData, selectedManagerIds) => {
    try {
      await SaleProperty.update(propertyId, propertyData);
      
      // Update manager assignments
      const existingAssignments = assignments.filter(a => a.sale_property_id === propertyId);
      const existingManagerIds = existingAssignments.map(a => a.sales_manager_id);

      const managersToAdd = selectedManagerIds.filter(id => !existingManagerIds.includes(id));
      const assignmentsToRemove = existingAssignments.filter(a => !selectedManagerIds.includes(a.sales_manager_id));

      await Promise.all([
        ...managersToAdd.map(managerId => SalesAssignment.create({ 
          sale_property_id: propertyId, 
          sales_manager_id: managerId, 
          created_by_user: currentUser.email 
        })),
        ...assignmentsToRemove.map(assignment => SalesAssignment.delete(assignment.id))
      ]);

      toast({ title: "Property updated successfully" });
      setIsEditing(false);
      loadPropertyData();
    } catch (error) {
      console.error("Error updating property:", error);
      toast({
        title: "Error",
        description: "Could not update property",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    if (propertyId) {
      loadPropertyData();
    }
  }, [propertyId, loadPropertyData]);

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen">
        <div className="max-w-7xl mx-auto space-y-8">
          <Skeleton className="h-8 w-64" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-96 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="p-6 md:p-8 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800 mb-4">Property not found</h1>
          <Button onClick={() => navigate(createPageUrl('PropertySales'))}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Property Sales
          </Button>
        </div>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="p-6 md:p-8 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <PropertySaleForm
            property={property}
            onSubmit={handleSubmit}
            onCancel={() => setIsEditing(false)}
            assignments={assignments}
          />
        </div>
      </div>
    );
  }

  const mainImage = property.images && property.images.length > 0 ? property.images[0] : null;

  const convertedPrice = globalCurrency ? convertCurrency(property.listing_price, property.currency, globalCurrency) : property.listing_price;
  const isOriginalCurrency = globalCurrency === property.currency;

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            {currentUser && (
              <Button 
                variant="outline" 
                onClick={() => navigate(createPageUrl('PropertySales'))}
                className="bg-white border-slate-200 hover:bg-slate-50"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Sales
              </Button>
            )}
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                {property.name}
              </h1>
              <div className="flex items-center gap-2">
                <Badge className={statusColors[property.status]}>
                  {property.status}
                </Badge>
                <span className="text-slate-600">•</span>
                <span className="text-slate-600 text-sm">
                  Listed {property.listing_date ? new Date(property.listing_date).toLocaleDateString() : 'Recently'}
                </span>
              </div>
            </div>
          </div>
          
          {currentUser && (
            <div className="flex gap-3 flex-wrap">
              <Button variant="outline" onClick={toggleFavorite} className="bg-white border-slate-200">
                {isFavorited ? (
                  <Heart className="w-4 h-4 mr-2 fill-red-500 text-red-500" />
                ) : (
                  <HeartOff className="w-4 h-4 mr-2" />
                )}
                {isFavorited ? 'Remove from Favorites' : 'Add to Favorites'}
              </Button>
              <Button variant="outline" onClick={handleShare} className="bg-white border-slate-200">
                <Share2 className="w-4 h-4 mr-2" />
                Share Property
              </Button>
              {property.virtual_tour_url && (
                <Button variant="outline" asChild className="bg-white border-slate-200">
                  <a href={property.virtual_tour_url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Virtual Tour
                  </a>
                </Button>
              )}
              <Button onClick={handleEdit} className="bg-blue-600 hover:bg-blue-700">
                <Edit className="w-4 h-4 mr-2" />
                Edit Property
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowDeleteConfirm(true)}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Images and Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property Images */}
            <Card className="overflow-hidden">
              <div className="relative h-96 bg-slate-100">
                {mainImage ? (
                  <img
                    src={mainImage.url}
                    alt={property.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Building2 className="w-16 h-16 text-slate-400" />
                  </div>
                )}
                {property.images && property.images.length > 1 && (
                  <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1 rounded-md text-sm">
                    {property.images.length} Photos
                  </div>
                )}
              </div>
              
              {/* Image Gallery - Show additional images if available */}
              {property.images && property.images.length > 1 && (
                <CardContent className="p-4">
                  <div className="grid grid-cols-4 gap-2">
                    {property.images.slice(1, 5).map((image, index) => (
                      <div key={index} className="aspect-square bg-slate-100 rounded-lg overflow-hidden">
                        <img
                          src={image.url}
                          alt={image.name || `Property image ${index + 2}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Property Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  Property Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Key Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                  {property.bedrooms && (
                    <div>
                      <div className="flex items-center justify-center gap-1 text-slate-600 mb-2">
                        <Bed className="w-5 h-5" />
                        <span className="text-lg font-semibold">{property.bedrooms}</span>
                      </div>
                      <p className="text-sm text-slate-500">Bedrooms</p>
                    </div>
                  )}
                  
                  {property.bathrooms && (
                    <div>
                      <div className="flex items-center justify-center gap-1 text-slate-600 mb-2">
                        <Bath className="w-5 h-5" />
                        <span className="text-lg font-semibold">{property.bathrooms}</span>
                      </div>
                      <p className="text-sm text-slate-500">Bathrooms</p>
                    </div>
                  )}

                  {property.square_footage && (
                    <div>
                      <div className="flex items-center justify-center gap-1 text-slate-600 mb-2">
                        <Maximize className="w-5 h-5" />
                        <span className="text-lg font-semibold">{property.square_footage.toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-slate-500">
                        Sq Ft 
                        {property.square_meters && ` (${Math.round(property.square_meters).toLocaleString()} sq m)`}
                      </p>
                    </div>
                  )}

                  {property.year_built && (
                    <div>
                      <div className="flex items-center justify-center gap-1 text-slate-600 mb-2">
                        <Calendar className="w-5 h-5" />
                        <span className="text-lg font-semibold">{property.year_built}</span>
                      </div>
                      <p className="text-sm text-slate-500">Year Built</p>
                    </div>
                  )}
                </div>

                {/* Description */}
                {property.description && (
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-3">Description</h4>
                    <p className="text-slate-600 leading-relaxed">{property.description}</p>
                  </div>
                )}

                {/* Features */}
                {property.features && property.features.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-3">Features</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {property.features.map((feature, index) => (
                        <Badge key={index} variant="outline" className="justify-start">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Floor Plans */}
            {property.floorplans && property.floorplans.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-indigo-600" />
                    Floor Plans
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {property.floorplans.map((plan, index) => (
                      <a href={plan.url} key={index} target="_blank" rel="noopener noreferrer" className="block group">
                        <div className="bg-slate-100 rounded-lg overflow-hidden border border-slate-200 group-hover:border-blue-500 transition-all">
                          <img
                            src={plan.url}
                            alt={plan.name || `Floor plan ${index + 1}`}
                            className="w-full h-48 object-contain p-2"
                          />
                        </div>
                        <p className="text-center text-sm mt-2 text-slate-600 group-hover:text-blue-600">
                          {plan.name || `Floor Plan ${index + 1}`}
                        </p>
                      </a>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Map View */}
            {property.coordinates && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-red-600" />
                    Location
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                    <iframe
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${property.coordinates.longitude-0.01},${property.coordinates.latitude-0.01},${property.coordinates.longitude+0.01},${property.coordinates.latitude+0.01}&layer=mapnik&marker=${property.coordinates.latitude},${property.coordinates.longitude}`}
                      className="w-full h-full rounded-lg"
                      frameBorder="0"
                      scrolling="no"
                      marginHeight="0"
                      marginWidth="0"
                      title="Property Location"
                    ></iframe>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <MapPin className="w-4 h-4" />
                    <span>
                      {property.address}
                      {property.city && `, ${property.city}`}
                      {property.country && `, ${property.country}`}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Price and Contact */}
          <div className="space-y-6">
            {/* Price Card */}
            <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center gap-2 text-green-600 mb-2">
                  <CurrencyIcon currency={globalCurrency || property.currency} className="w-6 h-6" />
                  <span className="text-3xl font-bold">
                    {formatCurrency(convertedPrice, globalCurrency || property.currency)}
                  </span>
                </div>
                {!isOriginalCurrency && (
                  <p className="text-xs text-slate-500 mb-2">
                    Original: {formatCurrency(property.listing_price, property.currency)}
                  </p>
                )}
                {property.square_footage && (
                  <p className="text-sm text-slate-600">
                    {formatCurrency(convertedPrice / property.square_footage, globalCurrency || property.currency)} per sq ft
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Sales Managers */}
            {currentUser && assignedManagers.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-600" />
                    Sales Team
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {assignedManagers.map((manager) => (
                    <div key={manager.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-800">{manager.name}</h4>
                        {manager.email && (
                          <p className="text-sm text-slate-600">{manager.email}</p>
                        )}
                        {manager.phone && (
                          <p className="text-sm text-slate-600">{manager.phone}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {!currentUser && (
              <Card>
                <CardHeader><CardTitle>Interested?</CardTitle></CardHeader>
                <CardContent>
                    <p className="text-slate-600 mb-4">To inquire about this property, please sign in or create an account.</p>
                    <Button asChild className="w-full bg-blue-600 hover:bg-blue-700">
                      <Link to={createPageUrl('Dashboard')}>Sign In</Link>
                    </Button>
                </CardContent>
              </Card>
            )}

            {/* Property Info */}
            <Card>
              <CardHeader>
                <CardTitle>Property Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-600">Property Type:</span>
                  <span className="font-medium capitalize">{property.property_type}</span>
                </div>
                {property.lot_size && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">Lot Size:</span>
                    <span className="font-medium">{property.lot_size.toLocaleString()} sq ft</span>
                  </div>
                )}
                {property.parking_spaces && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">Parking:</span>
                    <span className="font-medium">{property.parking_spaces} spaces</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-600">Status:</span>
                  <Badge className={statusColors[property.status]}>
                    {property.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Delete Property</h3>
                <p className="text-slate-600 mb-6">
                  Are you sure you want to delete "{property.name}"? This action cannot be undone.
                </p>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={handleDelete}>
                    Delete Property
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
