import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Building2,
  TrendingUp,
  Award,
  Globe,
  Edit,
  Home,
  Star
} from "lucide-react";

export default function SalesManagerViewModal({ manager, salesCompanies, assignedProperties, onClose, onEdit }) {
  if (!manager) return null;

  const company = salesCompanies?.find(c => c.id === manager.company_id);
  const propertyCount = assignedProperties?.length || 0;

  const priorityColors = {
    low: "bg-blue-100 text-blue-800",
    medium: "bg-yellow-100 text-yellow-800",
    high: "bg-red-100 text-red-800"
  };

  const categoryColors = {
    work: "bg-indigo-100 text-indigo-800",
    personal: "bg-purple-100 text-purple-800",
    shopping: "bg-pink-100 text-pink-800",
    health: "bg-green-100 text-green-800",
    learning: "bg-amber-100 text-amber-800"
  };

  return (
    <Dialog open={!!manager} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            {manager.profile_image_url ? (
              <img
                src={manager.profile_image_url}
                alt={manager.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-slate-200"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-slate-800">{manager.name}</h2>
              {company ? (
                <Badge variant="outline" className="text-blue-700 border-blue-200 bg-blue-50">
                  <Building2 className="w-3 h-3 mr-1" />
                  {company.company_name}
                </Badge>
              ) : (
                <Badge variant="outline" className="text-green-700 border-green-200 bg-green-50">
                  Independent Agent
                </Badge>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Contact Information */}
          <div className="bg-slate-50 p-4 rounded-lg">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Contact Information
            </h3>
            <div className="space-y-2">
              {manager.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700">{manager.email}</span>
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
                  <span className="text-slate-700">{manager.territory}</span>
                </div>
              )}

              {manager.license_number && (
                <div className="flex items-center gap-2 text-sm">
                  <Award className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-700">License: {manager.license_number}</span>
                </div>
              )}
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Home className="w-5 h-5 text-blue-600" />
                <span className="text-2xl font-bold text-slate-800">{propertyCount}</span>
              </div>
              <p className="text-sm text-slate-600">Assigned Properties</p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span className="text-2xl font-bold text-slate-800">
                  {manager.commission_rate ? `${manager.commission_rate}%` : 'N/A'}
                </span>
              </div>
              <p className="text-sm text-slate-600">Commission Rate</p>
            </div>
          </div>

          {/* Professional Details */}
          {(manager.experience_years || manager.specialties?.length > 0 || manager.languages?.length > 0 || manager.certifications?.length > 0) && (
            <div className="bg-slate-50 p-4 rounded-lg">
              <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Award className="w-4 h-4" />
                Professional Details
              </h3>
              
              {manager.experience_years && (
                <div className="mb-3">
                  <p className="text-sm text-slate-600">Experience:</p>
                  <p className="font-medium text-slate-800">{manager.experience_years} years</p>
                </div>
              )}

              {manager.specialties && manager.specialties.length > 0 && (
                <div className="mb-3">
                  <p className="text-sm text-slate-600 mb-2">Specialties:</p>
                  <div className="flex flex-wrap gap-1">
                    {manager.specialties.map((specialty, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {manager.languages && manager.languages.length > 0 && (
                <div className="mb-3">
                  <p className="text-sm text-slate-600 mb-2">Languages:</p>
                  <div className="flex flex-wrap gap-1">
                    {manager.languages.map((language, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {language}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {manager.certifications && manager.certifications.length > 0 && (
                <div className="mb-3">
                  <p className="text-sm text-slate-600 mb-2">Certifications:</p>
                  <div className="flex flex-wrap gap-1">
                    {manager.certifications.map((cert, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {cert}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Biography */}
          {manager.bio && (
            <div className="bg-slate-50 p-4 rounded-lg">
              <h3 className="font-semibold text-slate-800 mb-3">Professional Bio</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{manager.bio}</p>
            </div>
          )}

          {/* Assigned Properties */}
          {assignedProperties && assignedProperties.length > 0 && (
            <div className="bg-slate-50 p-4 rounded-lg">
              <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Home className="w-4 h-4" />
                Assigned Properties ({assignedProperties.length})
              </h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {assignedProperties.map((property, index) => (
                  <div key={index} className="flex items-center justify-between bg-white p-2 rounded border">
                    <span className="text-sm font-medium text-slate-800">{property.name}</span>
                    <Badge className="text-xs bg-green-100 text-green-800">
                      {property.status || 'Active'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Social Media */}
          {manager.social_media && Object.values(manager.social_media).some(link => link) && (
            <div className="bg-slate-50 p-4 rounded-lg">
              <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Social Media
              </h3>
              <div className="flex gap-3">
                {manager.social_media.linkedin && (
                  <a href={manager.social_media.linkedin} target="_blank" rel="noopener noreferrer" 
                     className="text-blue-600 hover:text-blue-800 transition-colors">
                    <Globe className="w-5 h-5" />
                  </a>
                )}
                {manager.social_media.twitter && (
                  <a href={manager.social_media.twitter} target="_blank" rel="noopener noreferrer"
                     className="text-blue-400 hover:text-blue-600 transition-colors">
                    <Globe className="w-5 h-5" />
                  </a>
                )}
                {manager.social_media.facebook && (
                  <a href={manager.social_media.facebook} target="_blank" rel="noopener noreferrer"
                     className="text-blue-700 hover:text-blue-900 transition-colors">
                    <Globe className="w-5 h-5" />
                  </a>
                )}
                {manager.social_media.instagram && (
                  <a href={manager.social_media.instagram} target="_blank" rel="noopener noreferrer"
                     className="text-pink-600 hover:text-pink-800 transition-colors">
                    <Globe className="w-5 h-5" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Notes */}
          {manager.notes && (
            <div className="bg-slate-50 p-4 rounded-lg">
              <h3 className="font-semibold text-slate-800 mb-3">Notes</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{manager.notes}</p>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={() => onEdit(manager)}>
            <Edit className="w-4 h-4 mr-2" />
            Edit Manager
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}