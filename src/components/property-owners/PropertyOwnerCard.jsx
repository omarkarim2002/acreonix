import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Mail, Phone, Home, Edit, Trash2, Building, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function PropertyOwnerCard({ owner, properties, onEdit, onDelete, onView, onAssignProperties }) {
    const ownerProperties = properties.filter(p => p.owner_id === owner.id);

    return (
        <Card className="flex flex-col h-full bg-white/80 backdrop-blur-sm border-slate-200 hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="flex-row items-start justify-between gap-4">
                <div className="flex-1">
                    <CardTitle className="text-xl font-bold text-slate-800">{owner.name}</CardTitle>
                    {owner.email && <p className="text-sm text-slate-500">{owner.email}</p>}
                </div>
                <User className="w-8 h-8 text-slate-300" />
            </CardHeader>
            <CardContent className="space-y-3 flex-1">
                {owner.phone && (
                    <div className="flex items-center gap-3 text-sm">
                        <Phone className="w-4 h-4 text-slate-500" />
                        <span className="text-slate-700">{owner.phone}</span>
                    </div>
                )}
                {owner.address && (
                    <div className="flex items-start gap-3 text-sm">
                        <Home className="w-4 h-4 text-slate-500 mt-0.5" />
                        <span className="text-slate-700">{owner.address}</span>
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4 border-t pt-4">
                <div className="w-full">
                    <h4 className="text-sm font-semibold text-slate-600 mb-2">Assigned Properties ({ownerProperties.length})</h4>
                    <div className="flex flex-wrap gap-2">
                        {ownerProperties.length > 0 ? (
                            ownerProperties.slice(0, 3).map(prop => (
                                <Badge key={prop.id} variant="secondary" className="flex items-center gap-1">
                                    <Building className="w-3 h-3" />
                                    {prop.name}
                                </Badge>
                            ))
                        ) : (
                            <p className="text-xs text-slate-500">No properties assigned.</p>
                        )}
                        {ownerProperties.length > 3 && <Badge variant="outline">+{ownerProperties.length - 3} more</Badge>}
                    </div>
                </div>
                <div className="w-full grid grid-cols-2 gap-2">
                    <Button variant="outline" size="sm" className="col-span-2" onClick={() => onView(owner)}>
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => onEdit(owner)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => onAssignProperties(owner)}>
                        <Home className="w-4 h-4 mr-2" />
                        Assign
                    </Button>
                    <Button variant="destructive-outline" size="sm" className="col-span-2" onClick={() => onDelete(owner)}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Owner
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}