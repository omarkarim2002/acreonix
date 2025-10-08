import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { MapPin, Bed, Bath, Square, Calendar, User, Phone, Mail, X } from "lucide-react";
import { format } from "date-fns";
import { useCurrency } from "@/components/contexts/CurrencyContext";
import { convertCurrency, formatCurrency } from "@/components/utils/currency";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import "leaflet/dist/leaflet.css";

// Fix for default markers in react-leaflet
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const statusColors = {
  active: "bg-green-100 text-green-800 border-green-200",
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  sold: "bg-blue-100 text-blue-800 border-blue-200",
  withdrawn: "bg-red-100 text-red-800 border-red-200"
};

export default function PropertyDetailModal({ property, onClose }) {
  const { globalCurrency } = useCurrency();
  const [mapError, setMapError] = useState(false);
  
  const convertedPrice = convertCurrency(property.listing_price || 0, property.currency, globalCurrency);

  // Simple geocoding simulation - in a real app, you'd use a proper geocoding service
  const getCoordinates = (address, city) => {
    // This is a simplified example - in production, use a proper geocoding API
    const cityCoords = {
      'new york': [40.7128, -74.0060],
      'london': [51.5074, -0.1278],
      'paris': [48.8566, 2.3522],
      'tokyo': [35.6762, 139.6503],
      'dubai': [25.2048, 55.2708],
      'los angeles': [34.0522, -118.2437],
      'miami': [25.7617, -80.1918],
      'toronto': [43.6532, -79.3832],
      'sydney': [-33.8688, 151.2093],
      'singapore': [1.3521, 103.8198],
    };
    
    const cityKey = city?.toLowerCase();
    return cityCoords[cityKey] || [40.7128, -74.0060]; // Default to NYC
  };

  const coordinates = getCoordinates(property.address, property.city);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full h-[90vh] flex flex-col">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle className="text-2xl font-bold text-slate-800">{property.name}</DialogTitle>
              <DialogDescription className="flex items-center gap-2 mt-1">
                <MapPin className="w-4 h-4" />
                {property.address}
                {property.city && `, ${property.city}`}
              </DialogDescription>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge className={`${statusColors[property.status]} border font-medium`}>
                {property.status}
              </Badge>
              <div className="flex items-center gap-2">
                <CurrencyIcon currency={globalCurrency} className="w-5 h-5 text-blue-600" />
                <span className="text-2xl font-bold text-blue-600">
                  {formatCurrency(convertedPrice, globalCurrency, { maximumFractionDigits: 0 })}
                </span>
              </div>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-grow">
          <div className="space-y-6 p-1">
            {/* Property Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {property.bedrooms !== null && property.bedrooms !== undefined && (
                <div className="text-center p-3 bg-slate-50 rounded-lg">
                  <Bed className="w-6 h-6 mx-auto mb-1 text-slate-600" />
                  <p className="font-semibold">{property.bedrooms}</p>
                  <p className="text-xs text-slate-500">Bedroom{property.bedrooms !== 1 ? 's' : ''}</p>
                </div>
              )}
              {property.bathrooms !== null && property.bathrooms !== undefined && (
                <div className="text-center p-3 bg-slate-50 rounded-lg">
                  <Bath className="w-6 h-6 mx-auto mb-1 text-slate-600" />
                  <p className="font-semibold">{property.bathrooms}</p>
                  <p className="text-xs text-slate-500">Bathroom{property.bathrooms !== 1 ? 's' : ''}</p>
                </div>
              )}
              {(property.square_footage || property.square_meters) && (
                <div className="text-center p-3 bg-slate-50 rounded-lg">
                  <Square className="w-6 h-6 mx-auto mb-1 text-slate-600" />
                  <p className="font-semibold">
                    {property.square_footage 
                      ? property.square_footage.toLocaleString()
                      : property.square_meters.toLocaleString()
                    }
                  </p>
                  <p className="text-xs text-slate-500">
                    {property.square_footage ? 'Sq Ft' : 'Sq M'}
                  </p>
                </div>
              )}
              {property.year_built && (
                <div className="text-center p-3 bg-slate-50 rounded-lg">
                  <Calendar className="w-6 h-6 mx-auto mb-1 text-slate-600" />
                  <p className="font-semibold">{property.year_built}</p>
                  <p className="text-xs text-slate-500">Year Built</p>
                </div>
              )}
            </div>

            {/* Description */}
            {property.description && (
              <div>
                <h3 className="text-lg font-semibold text-slate-700 mb-3">Description</h3>
                <p className="text-slate-600 whitespace-pre-line">{property.description}</p>
              </div>
            )}

            {/* Features */}
            {property.features && property.features.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-slate-700 mb-3">Features & Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {property.features.map((feature, index) => (
                    <Badge key={index} variant="secondary" className="text-sm">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Additional Details */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-700 mb-3">Property Details</h3>
                <div className="space-y-2 text-sm">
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
                      <span className="font-medium">{property.parking_spaces} space{property.parking_spaces !== 1 ? 's' : ''}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-600">Listed Date:</span>
                    <span className="font-medium">
                      {property.listing_date ? format(new Date(property.listing_date), 'MMM d, yyyy') : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Agent Information */}
              {(property.agent_name || property.agent_contact) && (
                <div>
                  <h3 className="text-lg font-semibold text-slate-700 mb-3">Agent Information</h3>
                  <div className="space-y-2 text-sm">
                    {property.agent_name && (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-slate-600" />
                        <span className="font-medium">{property.agent_name}</span>
                      </div>
                    )}
                    {property.agent_contact && (
                      <div className="flex items-center gap-2">
                        {property.agent_contact.includes('@') ? (
                          <>
                            <Mail className="w-4 h-4 text-slate-600" />
                            <a href={`mailto:${property.agent_contact}`} className="text-blue-600 hover:underline">
                              {property.agent_contact}
                            </a>
                          </>
                        ) : (
                          <>
                            <Phone className="w-4 h-4 text-slate-600" />
                            <a href={`tel:${property.agent_contact}`} className="text-blue-600 hover:underline">
                              {property.agent_contact}
                            </a>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Map */}
            <div>
              <h3 className="text-lg font-semibold text-slate-700 mb-3">Location</h3>
              <div className="h-64 rounded-lg overflow-hidden border border-slate-200">
                {!mapError ? (
                  <MapContainer
                    center={coordinates}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                    onError={() => setMapError(true)}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={coordinates}>
                      <Popup>
                        <div className="text-sm">
                          <p className="font-semibold">{property.name}</p>
                          <p className="text-slate-600">{property.address}</p>
                        </div>
                      </Popup>
                    </Marker>
                  </MapContainer>
                ) : (
                  <div className="flex items-center justify-center h-full bg-slate-100 text-slate-500">
                    <div className="text-center">
                      <MapPin className="w-12 h-12 mx-auto mb-2" />
                      <p>Map could not be loaded</p>
                      <p className="text-xs">{property.address}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Pricing Details */}
            {property.currency !== globalCurrency && (
              <div>
                <h3 className="text-lg font-semibold text-slate-700 mb-3">Pricing Details</h3>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-600">Original Price:</span>
                    <span className="font-bold">
                      {formatCurrency(property.listing_price || 0, property.currency, { maximumFractionDigits: 0 })} {property.currency}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Converted Price ({globalCurrency}):</span>
                    <span className="font-bold text-blue-600">
                      {formatCurrency(convertedPrice, globalCurrency, { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}