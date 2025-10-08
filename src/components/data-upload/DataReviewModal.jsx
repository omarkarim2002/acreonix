
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, X, Loader2 } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

export default function DataReviewModal({ isOpen, onClose, data, entityType, onConfirm, isLoading }) {
  // Fix: Move useState call before the conditional return to adhere to React Hooks rules.
  // Hooks must be called at the top level of a component.
  const [localData, setLocalData] = useState(data);

  if (!isOpen) return null;

  const headers = data.length > 0 ? Object.keys(data[0]) : [];

  const handleConfirm = () => {
    onConfirm(localData);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-white shadow-2xl rounded-xl">
        <CardHeader className="border-b">
          <CardTitle className="flex justify-between items-center">
            <span className="text-xl">Review Extracted Data</span>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </CardTitle>
          <p className="text-slate-600">
            The AI has extracted <Badge variant="secondary">{data.length} records</Badge> to be imported as <Badge variant="secondary">{entityType}</Badge>. Please review the data below before confirming the import.
          </p>
        </CardHeader>
        
        <CardContent className="flex-grow p-0 overflow-hidden">
          <ScrollArea className="h-[60vh]">
            <Table>
              <TableHeader className="sticky top-0 bg-slate-50 z-10">
                <TableRow>
                  {headers.map((header) => (
                    <TableHead key={header} className="whitespace-nowrap capitalize">
                      {header.replace(/_/g, ' ')}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {localData.map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {headers.map((header) => (
                      <TableCell key={`${rowIndex}-${header}`} className="text-sm whitespace-nowrap">
                        {typeof row[header] === 'boolean' ? (
                          row[header] ? <Check className="w-4 h-4 text-green-600" /> : <X className="w-4 h-4 text-red-600" />
                        ) : (
                          row[header] !== null && row[header] !== undefined ? String(row[header]) : <span className="text-slate-400">N/A</span>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
        
        <CardFooter className="flex justify-end gap-3 pt-6 border-t">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Importing...
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                Confirm and Import {localData.length} Records
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
