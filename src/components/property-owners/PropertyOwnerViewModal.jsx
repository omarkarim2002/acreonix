import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Mail, Phone, Home, FileText, Tag, Calendar, Hash, Globe, Landmark } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const DetailItem = ({ icon, label, value }) => {
    if (!value) return null;
    const Icon = icon;
    return (
        <div className="flex items-start gap-3">
            <Icon className="w-5 h-5 text-slate-500 mt-1 flex-shrink-0" />
            <div>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="font-medium text-slate-800">{value}</p>
            </div>
        </div>
    );
};

export default function PropertyOwnerViewModal({ ownerData, onClose }) {
    if (!ownerData) return null;

    const customFields = ownerData.custom_fields ? Object.entries(ownerData.custom_fields) : [];

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-3 text-2xl">
                        <User className="w-7 h-7 text-blue-600" />
                        {ownerData.name}
                    </DialogTitle>
                    <DialogDescription>
                        Detailed information for property owner.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4 space-y-6 max-h-[70vh] overflow-y-auto pr-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Contact Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-2 gap-4">
                            <DetailItem icon={Mail} label="Email" value={ownerData.email} />
                            <DetailItem icon={Phone} label="Phone" value={ownerData.phone} />
                            <DetailItem icon={Home} label="Address" value={ownerData.address} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Tax & Legal Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-2 gap-4">
                            <DetailItem icon={Globe} label="Country" value={ownerData.country} />
                            <DetailItem icon={Landmark} label="Tax ID" value={ownerData.tax_id} />
                        </CardContent>
                    </Card>
                    
                    {customFields.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Additional Details</CardTitle>
                            </CardHeader>
                            <CardContent className="grid md:grid-cols-2 gap-4">
                                {customFields.map(([key, field]) => {
                                    let Icon = Tag;
                                    if (field.type === 'date') Icon = Calendar;
                                    if (field.type === 'number') Icon = Hash;
                                    return <DetailItem key={key} icon={Icon} label={key} value={field.value} />;
                                })}
                            </CardContent>
                        </Card>
                    )}

                    {ownerData.attachments && ownerData.attachments.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Attachments</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {ownerData.attachments.map((att, index) => (
                                    <a
                                        key={index}
                                        href={att.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                                    >
                                        <FileText className="w-5 h-5 text-blue-600" />
                                        <span className="font-medium text-blue-700 truncate">{att.name}</span>
                                    </a>
                                ))}
                            </CardContent>
                        </Card>
                    )}

                    {ownerData.notes && (
                         <Card>
                            <CardHeader>
                                <CardTitle>Notes</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-slate-700 whitespace-pre-wrap">{ownerData.notes}</p>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <DialogFooter>
                    <Button onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}