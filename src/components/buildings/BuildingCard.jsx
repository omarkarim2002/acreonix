
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, MapPin, Settings, Trash2, Users, Eye } from 'lucide-react';

export default function BuildingCard({ building, properties, onEdit, onDelete, onAssignProperties, onView }) {
    const propertyCount = properties?.length || 0;
    
    return (
        <Card className="group hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg overflow-hidden">
            <div className="relative">
                {building.image_url && (
                    <div className="h-48 overflow-hidden">
                        <img
                            src={building.image_url}
                            alt={building.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                    </div>
                )}
                <div className={`${building.image_url ? 'absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent' : ''} p-6`}>
                    <CardHeader className={`p-0 ${building.image_url ? 'absolute bottom-0 left-0 right-0 text-white' : ''}`}>
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <CardTitle className="text-xl mb-2 group-hover:text-blue-600 transition-colors">
                                    {building.name}
                                </CardTitle>
                                {building.address && (
                                    <div className={`flex items-center gap-2 text-sm ${building.image_url ? 'text-slate-200' : 'text-slate-600'}`}>
                                        <MapPin className="w-4 h-4" />
                                        <span>{building.address}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardHeader>
                </div>
            </div>
            
            <CardContent className={`${building.image_url ? 'pt-4' : 'pt-0'} p-6`}>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-slate-500" />
                        <span className="text-sm text-slate-600">Properties:</span>
                        <Badge variant="secondary">
                            {propertyCount} {propertyCount === 1 ? 'property' : 'properties'}
                        </Badge>
                    </div>
                </div>

                {properties && properties.length > 0 && (
                    <div className="mb-4">
                        <p className="text-xs text-slate-500 mb-2">Recent Properties:</p>
                        <div className="space-y-1">
                            {properties.slice(0, 2).map((property) => (
                                <div key={property.id} className="text-sm text-slate-700 truncate">
                                    • {property.name}
                                </div>
                            ))}
                            {properties.length > 2 && (
                                <div className="text-xs text-slate-500">
                                    and {properties.length - 2} more...
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="flex gap-2">
                     <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onView(building)}
                        className="flex-1"
                    >
                        <Eye className="w-4 h-4 mr-2" />
                        View
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onAssignProperties(building)}
                    >
                        <Users className="w-4 h-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEdit(building)}
                    >
                        <Settings className="w-4 h-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onDelete(building)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
