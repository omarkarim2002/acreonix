import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/components/utils/currency';
import { Download } from 'lucide-react';
import { jsPDF } from 'jspdf';

const StatementCard = ({ title, data, currency }) => {
  return (
    <Card className="bg-white/80 backdrop-blur-sm shadow-lg flex-1">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <table className="w-full text-sm">
          <tbody>
            {Object.entries(data).map(([key, value]) => (
              <tr key={key} className="border-b last:border-b-0">
                <td className="py-2 pr-4 capitalize font-medium text-slate-700">{key.replace(/_/g, ' ')}</td>
                <td className="py-2 text-right font-semibold text-slate-800">
                  {formatCurrency(value, currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
};

export default function StatementReport({ statements, filters, reportTitle, currency, propertyData, tenantData }) {
    if (!statements) return null;

    const handleExport = () => {
        const doc = new jsPDF();

        // Title
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('Financial Statement Report', 14, 22);

        // Sub-headers
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100);
        doc.text(`Report for: ${reportTitle}`, 14, 32);
        doc.text(`Period: ${filters.startDate || 'Start'} to ${filters.endDate || 'End'}`, 14, 40);
        doc.text(`Currency: ${currency}`, 14, 48);

        let yPosition = 60;

        // Profit & Loss Section
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0);
        doc.text('Profit & Loss Statement', 14, yPosition);
        yPosition += 10;

        // Draw a line under the header
        doc.line(14, yPosition, 200, yPosition);
        yPosition += 8;

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');

        // P&L entries
        Object.entries(statements.pnl).forEach(([key, value]) => {
            const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            const amount = formatCurrency(value, currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            
            doc.text(label, 14, yPosition);
            doc.text(amount, 180, yPosition, { align: 'right' });
            yPosition += 6;
        });

        yPosition += 10;

        // Balance Sheet Section
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('Balance Sheet', 14, yPosition);
        yPosition += 10;

        // Draw a line under the header
        doc.line(14, yPosition, 200, yPosition);
        yPosition += 8;

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');

        // Balance Sheet entries
        Object.entries(statements.balanceSheet).forEach(([key, value]) => {
            const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            const amount = formatCurrency(value, currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            
            doc.text(label, 14, yPosition);
            doc.text(amount, 180, yPosition, { align: 'right' });
            yPosition += 6;
        });

        // Footer
        yPosition += 20;
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, 14, yPosition);
        
        doc.save(`financial_statement_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle>Generated Report</CardTitle>
                        <CardDescription>
                            {reportTitle} from {filters.startDate || 'start'} to {filters.endDate || 'end'} in {currency}.
                        </CardDescription>
                    </div>
                    <Button onClick={handleExport} variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Export to PDF
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                 <div className="flex flex-col md:flex-row gap-8">
                    <StatementCard title="Profit & Loss" data={statements.pnl} currency={currency} />
                    <StatementCard title="Balance Sheet" data={statements.balanceSheet} currency={currency} />
                </div>
            </CardContent>
        </Card>
    );
}