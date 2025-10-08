import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, Edit, Trash2, Home } from "lucide-react";

export default function SalePropertyOwnerCard({ owner, properties, onEdit, onDelete, onAssignProperties }) {
    return (
        <Card className="flex flex-col">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <User className="w-5 h-5 text-blue-600" />
                            {owner.name}
                        </CardTitle>
                        <p className="text-sm text-slate-500 mt-1">{owner.email}</p>
                        <p className="text-sm text-slate-500">{owner.phone}</p>
                    </div>
                    <Badge variant="secondary">{properties.length} {properties.length === 1 ? 'Property' : 'Properties'}</Badge>
                </div>
            </CardHeader>
            <CardContent className="flex-grow">
                {properties.length > 0 && (
                    <div>
                        <h4 className="font-semibold mb-2 text-sm">Assigned Properties:</h4>
                        <ul className="space-y-1">
                            {properties.map(p => (
                                <li key={p.id} className="text-xs text-slate-600 truncate">
                                    - {p.name}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex gap-2">
                <Button variant="outline" size="sm" onClick={onEdit} className="flex-1">
                    <Edit className="w-4 h-4 mr-2" /> Edit
                </Button>
                <Button variant="outline" size="sm" onClick={onAssignProperties} className="flex-1">
                    <Home className="w-4 h-4 mr-2" /> Assign
                </Button>
                <Button variant="destructive" size="sm" onClick={onDelete} className="flex-1 bg-red-500/10 text-red-600 border-red-500/20 hover:bg-red-500/20">
                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                </Button>
            </CardFooter>
        </Card>
    );
}