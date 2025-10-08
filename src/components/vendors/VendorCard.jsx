import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Edit, Trash2, Mail, Phone, MapPin, Star } from "lucide-react";
import { motion } from "framer-motion";

export default function VendorCard({ vendor, onEdit, onDelete, isLoading }) {
  if (isLoading) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200"><CardContent className="p-6"><div className="animate-pulse space-y-4"><div className="h-6 bg-slate-200 rounded w-3/4"></div><div className="h-4 bg-slate-200 rounded w-1/2"></div><div className="h-4 bg-slate-200 rounded w-2/3"></div></div></CardContent></Card>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 group">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg"><Users className="w-5 h-5 text-slate-600" /></div>
              <div><CardTitle className="text-slate-800">{vendor.name}</CardTitle>{vendor.company && <p className="text-sm text-slate-500">{vendor.company}</p>}</div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="icon" onClick={() => onEdit(vendor)} className="h-8 w-8"><Edit className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => onDelete(vendor.id)} className="h-8 w-8 text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {vendor.email && <div className="flex items-center gap-2 text-sm text-slate-600"><Mail className="w-4 h-4" /><span>{vendor.email}</span></div>}
            {vendor.phone && <div className="flex items-center gap-2 text-sm text-slate-600"><Phone className="w-4 h-4" /><span>{vendor.phone}</span></div>}
            {vendor.address && <div className="flex items-center gap-2 text-sm text-slate-600"><MapPin className="w-4 h-4" /><span>{vendor.address}</span></div>}
          </div>
          {vendor.specialties && vendor.specialties.length > 0 && (
            <div className="pt-3 border-t"><p className="text-xs font-medium text-slate-500 mb-2">Specialties:</p><div className="flex flex-wrap gap-1">{vendor.specialties.map(s => <Badge key={s} variant="secondary" className="capitalize">{s.replace('_', ' ')}</Badge>)}</div></div>
          )}
          {vendor.notes && <div className="pt-3 border-t"><p className="text-xs text-slate-600 line-clamp-2">{vendor.notes}</p></div>}
        </CardContent>
      </Card>
    </motion.div>
  );
}