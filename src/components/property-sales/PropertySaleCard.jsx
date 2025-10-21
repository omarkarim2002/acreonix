
import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  MapPin,
  Bed,
  Bath,
  Maximize,
  Edit,
  Trash2,
  Eye,
  MoreVertical,
  CheckCircle,
  Heart,
  HeartOff,
  Share2,
  Handshake, // New icon for offers
  ArrowRightLeft // New icon for linking rental/sales properties
} from "lucide-react";
import { SaleProperty } from "@/api/entities";
import { useToast } from "@/components/ui/use-toast";
import { createPageUrl } from '@/utils';
import { Link } from "react-router-dom";
import { CurrencyIcon } from '@/components/ui/CurrencyIcon';
import PropertyOffersModal from './PropertyOffersModal'; // New component import

export default function PropertySaleCard({ property, owner, managers, onEdit, onDelete, onMarkAsSold, onAcceptOffer, onRefresh, globalCurrency, convertCurrency, formatCurrency, onCreateRentalListing }) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [showOffersModal, setShowOffersModal] = useState(false); // New state for offers modal
  const { toast } = useToast();

  const statusColors = {
    active: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    sold: 'bg-blue-100 text-blue-800',
    withdrawn: 'bg-red-100 text-red-800',
  };

  const [isFavorited, setIsFavorited] = useState(() => {
    try {
      const savedFavorites = localStorage.getItem('acreonix_sale_favorites');
      if (savedFavorites) {
        const favorites = new Set(JSON.parse(savedFavorites));
        return favorites.has(property.id);
      }
    } catch (error) {
      console.error("Error loading favorite status:", error);
    }
    return false;
  });

  // handleMarkAsSold function removed as per instruction, parent component will handle it via onMarkAsSold prop.

  const handleToggleFavorite = () => {
    try {
      const savedFavorites = localStorage.getItem('acreonix_sale_favorites');
      let favorites = savedFavorites ? new Set(JSON.parse(savedFavorites)) : new Set();

      if (favorites.has(property.id)) {
        favorites.delete(property.id);
        setIsFavorited(false);
        toast({ title: "Removed from favorites" });
      } else {
        favorites.add(property.id);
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
    const shareUrl = `${window.location.origin}${createPageUrl('PublicPropertyView')}?id=${property.id}`;
    navigator.clipboard.writeText(shareUrl);
    toast({ title: "Link copied to clipboard!" });
  };

  const mainImage = property.images && property.images.length > 0 ? property.images[0].url : null;

  // Convert area units for display
  const getAreaDisplay = () => {
    const sqft = property.square_footage;
    const sqm = property.square_meters;

    if (sqft && sqm) {
      return `${sqft.toLocaleString()} sq ft (${sqm.toLocaleString()} sq m)`;
    } else if (sqft) {
      // Convert sq ft to sq m: 1 sq ft = 0.092903 sq m
      const convertedSqm = (sqft * 0.092903).toFixed(0);
      return `${sqft.toLocaleString()} sq ft (${convertedSqm} sq m)`;
    } else if (sqm) {
      // Convert sq m to sq ft: 1 sq m = 10.7639 sq ft
      const convertedSqft = (sqm * 10.7639).toFixed(0);
      return `${convertedSqft} sq ft (${sqm.toLocaleString()} sq m)`;
    }
    return null;
  };

  const convertedPrice = globalCurrency && convertCurrency ? convertCurrency(property.listing_price, property.currency, globalCurrency) : property.listing_price;
  const isOriginalCurrency = globalCurrency === property.currency;

  return (
    <>
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 hover:shadow-xl transition-all duration-300 group">
        <CardHeader className="p-0">
          <div className="relative">
            {mainImage ? (
              <img
                src={mainImage}
                alt={property.name}
                className="w-full h-48 object-cover rounded-t-lg"
              />
            ) : (
              <div className="w-full h-48 bg-gradient-to-br from-slate-100 to-slate-200 rounded-t-lg flex items-center justify-center">
                <div className="text-center">
                  <Maximize className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">No Image</p>
                </div>
              </div>
            )}

            {/* Status Badge */}
            <div className="absolute top-3 left-3">
              <Badge className={statusColors[property.status]}>
                {property.status}
              </Badge>
            </div>

            {owner && (
              <div className="absolute bottom-3 left-3">
                <Badge variant="secondary" className="bg-black/50 text-white">
                  Owner: {owner.name}
                </Badge>
              </div>
            )}

            {/* Quick Actions Dropdown */}
            <div className="absolute top-3 right-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="bg-white/90 backdrop-blur-sm hover:bg-white shadow-md"
                    disabled={isUpdating}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {property.status !== 'sold' && (
                    <>
                      <DropdownMenuItem onClick={() => onMarkAsSold(property.id)} disabled={isUpdating}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Mark as Sold
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  {!property.rental_property_id && (
                    <DropdownMenuItem onClick={() => onCreateRentalListing?.(property)}>
                        <ArrowRightLeft className="w-4 h-4 mr-2" />
                        List for Rent
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleToggleFavorite}>
                    {isFavorited ? (
                      <>
                        <HeartOff className="w-4 h-4 mr-2" />
                        Remove from Favorites
                      </>
                    ) : (
                      <>
                        <Heart className="w-4 h-4 mr-2" />
                        Add to Favorites
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleShare}>
                    <Share2 className="w-4 h-4 mr-2" />
                    Share Property
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to={`${createPageUrl('SalePropertyDetail')}?id=${property.id}`}>
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Title and Price */}
            <div>
              <Link
                to={`${createPageUrl('SalePropertyDetail')}?id=${property.id}`}
                className="text-xl font-bold text-slate-800 hover:text-blue-600 transition-colors block"
              >
                {property.name}
              </Link>
              <div className="flex items-baseline gap-2 mt-1">
                <CurrencyIcon currency={globalCurrency || property.currency} className="w-5 h-5 text-green-600" />
                <span className="text-2xl font-bold text-green-600">
                  {formatCurrency(convertedPrice, globalCurrency || property.currency)}
                </span>
              </div>
              {!isOriginalCurrency && formatCurrency && (
                <p className="text-xs text-slate-500 mt-1">
                  Original: {formatCurrency(property.listing_price, property.currency)}
                </p>
              )}
            </div>

            {/* Address */}
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
              <p className="text-slate-600 text-sm leading-relaxed">{property.address}</p>
            </div>

            {/* Property Details */}
            <div className="grid grid-cols-3 gap-4 py-3 border-t border-slate-100">
              {property.bedrooms && (
                <div className="flex items-center gap-2">
                  <Bed className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">{property.bedrooms}</span>
                </div>
              )}
              {property.bathrooms && (
                <div className="flex items-center gap-2">
                  <Bath className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">{property.bathrooms}</span>
                </div>
              )}
              {getAreaDisplay() && (
                <div className="flex items-center gap-2 col-span-3">
                  <Maximize className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">{getAreaDisplay()}</span>
                </div>
              )}
            </div>

            {/* Property Type */}
            {property.property_type && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="capitalize">
                  {property.property_type.replace('_', ' ')}
                </Badge>
              </div>
            )}

            {/* Assigned Managers */}
            {managers && managers.length > 0 && (
              <div className="border-t border-slate-100 pt-3">
                <p className="text-sm font-medium text-slate-700 mb-2">Assigned Managers:</p>
                <div className="flex flex-wrap gap-1">
                  {managers.map((manager, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {manager.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {property.description && (
              <p className="text-slate-600 text-sm line-clamp-2">
                {property.description}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setShowOffersModal(true)} className="flex-1">
                <Handshake className="w-4 h-4 mr-2" />
                Manage Offers
              </Button>
              <Button variant="outline" size="sm" onClick={() => onEdit(property)} className="flex-1">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(property.id, property.name)}
                className="text-red-600 border-red-200 hover:bg-red-50 flex-1"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {showOffersModal && (
          <PropertyOffersModal
              property={property}
              isOpen={showOffersModal}
              onClose={() => setShowOffersModal(false)}
              onAcceptOffer={onAcceptOffer}
              globalCurrency={globalCurrency}
              formatCurrency={formatCurrency}
          />
      )}
    </>
  );
}
