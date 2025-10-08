import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Star, 
  Edit, 
  Trash2, 
  Building2,
  TrendingUp,
  Award,
  Globe,
  UserMinus,
  Eye,
  Home
} from "lucide-react";
import { motion } from "framer-motion";

export default function SalesManagerCard({ 
  manager, 
  salesCompanies,
  assignedProperties,
  onEdit, 
  onDelete, 
  onViewDetails,
  onUnassignFromProperty
}) {
  const [showUnassignOptions, setShowUnassignOptions] = useState(false);
  
  const company = salesCompanies?.find(c => c.id === manager.company_id);
  const propertyCount = assignedProperties?.length || 0;

  const handleUnassignClick = () => {
    setShowUnassignOptions(!showUnassignOptions);
  };

  const handleUnassignFromProperty = async (propertyId) => {
    await onUnassignFromProperty(manager.id, propertyId);
    setShowUnassignOptions(false);
  };

  const handleUnassignFromAll = async () => {
    const promises = assignedProperties.map(prop => 
      onUnassignFromProperty(manager.id, prop.id)
    );
    await Promise.all(promises);
    setShowUnassignOptions(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="group h-full bg-white/80 backdrop-blur-sm border-slate-200 hover:shadow-xl hover:border-slate-300 transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex flex-col h-full">
            {/* Header with Profile */}
            <div className="flex items-start gap-4 mb-4">
              <div className="relative">
                {manager.profile_image_url ? (
                  <img
                    src={manager.profile_image_url}
                    alt={manager.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-slate-200"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                    <User className="w-8 h-8 text-white" />
                  </div>
                )}
                {!manager.is_active && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-slate-800 mb-1 truncate">
                  {manager.name}
                </h3>
                {company ? (
                  <div className="flex items-center gap-2 mb-2">
                    <Building2 className="w-4 h-4 text-blue-600" />
                    <Badge variant="outline" className="text-blue-700 border-blue-200 bg-blue-50">
                      {company.company_name}
                    </Badge>
                  </div>
                ) : (
                  <Badge variant="outline" className="text-green-700 border-green-200 bg-green-50 mb-2">
                    Independent Agent
                  </Badge>
                )}
                {manager.license_number && (
                  <p className="text-sm text-slate-600">License: {manager.license_number}</p>
                )}
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-2 mb-4">
              {manager.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700 truncate">{manager.email}</span>
                </div>
              )}
              
              {manager.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700">{manager.phone}</span>
                </div>
              )}
              
              {manager.territory && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700 truncate">{manager.territory}</span>
                </div>
              )}
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-slate-50 rounded-lg">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Home className="w-4 h-4 text-blue-600" />
                  <span className="text-lg font-bold text-slate-800">{propertyCount}</span>
                </div>
                <p className="text-xs text-slate-600">Assigned Properties</p>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-lg font-bold text-slate-800">
                    {manager.commission_rate ? `${manager.commission_rate}%` : 'N/A'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">Commission Rate</p>
              </div>
            </div>

            {/* Experience and Specialties */}
            <div className="flex-1 mb-4">
              {manager.experience_years && (
                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-4 h-4 text-amber-600" />
                  <span className="text-sm text-slate-700">{manager.experience_years} years experience</span>
                </div>
              )}
              
              {manager.specialties && manager.specialties.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-slate-500 mb-2">Specialties:</p>
                  <div className="flex flex-wrap gap-1">
                    {manager.specialties.slice(0, 3).map((specialty, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {specialty}
                      </Badge>
                    ))}
                    {manager.specialties.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{manager.specialties.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Social Media Links */}
            {manager.social_media && Object.values(manager.social_media).some(link => link) && (
              <div className="mb-4">
                <div className="flex gap-2 justify-center">
                  {manager.social_media.linkedin && (
                    <a href={manager.social_media.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                  {manager.social_media.twitter && (
                    <a href={manager.social_media.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-600">
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                  {manager.social_media.facebook && (
                    <a href={manager.social_media.facebook} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:text-blue-900">
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                  {manager.social_media.instagram && (
                    <a href={manager.social_media.instagram} target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:text-pink-800">
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Property Unassignment Section */}
            {propertyCount > 0 && (
              <div className="mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleUnassignClick}
                  className="w-full text-orange-600 border-orange-200 hover:bg-orange-50"
                >
                  <UserMinus className="w-4 h-4 mr-2" />
                  Manage Property Assignments
                </Button>
                
                {showUnassignOptions && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 p-3 bg-orange-50 rounded-lg border border-orange-200"
                  >
                    <p className="text-sm font-medium text-orange-800 mb-2">Assigned Properties:</p>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {assignedProperties.map(property => (
                        <div key={property.id} className="flex items-center justify-between text-sm">
                          <span className="text-slate-700 truncate flex-1">{property.name}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUnassignFromProperty(property.id)}
                            className="text-red-600 hover:text-red-800 hover:bg-red-50 p-1 h-auto"
                          >
                            <UserMinus className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 pt-2 border-t border-orange-200">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleUnassignFromAll}
                        className="w-full text-red-600 border-red-200 hover:bg-red-50"
                      >
                        Remove from All Properties
                      </Button>
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2 mt-auto">
              <Button variant="outline" size="sm" onClick={() => onViewDetails(manager)} className="flex-1">
                <Eye className="w-4 h-4 mr-1" />
                View
              </Button>
              <Button variant="outline" size="sm" onClick={() => onEdit(manager)} className="flex-1">
                <Edit className="w-4 h-4 mr-1" />
                Edit
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onDelete(manager.id, manager.name)}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}