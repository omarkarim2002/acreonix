import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Archive, Download, Loader2, ListChecks, History, Upload } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";
import { createDataBackup } from '@/api/functions';
import { DataBackupRecord } from '@/api/entities';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function DataBackup() {
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupHistory, setBackupHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadBackupHistory();
  }, []);

  const loadBackupHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const history = await DataBackupRecord.list('-created_date', 10);
      setBackupHistory(history);
    } catch (error) {
      console.error("Error loading backup history:", error);
      toast({
        title: "Error",
        description: "Could not load backup history.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleCreateBackup = async () => {
    setIsBackingUp(true);
    toast({
      title: "Backup in Progress",
      description: "We're gathering your data. This may take a few moments...",
    });

    try {
      const response = await createDataBackup();
      
      const blob = new Blob([response.data], { type: 'application/zip' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      
      const contentDisposition = response.headers['content-disposition'];
      let fileName = `acreonix_backup_${new Date().toISOString().split('T')[0]}.zip`;
      if (contentDisposition) {
        const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
        if (fileNameMatch.length === 2)
          fileName = fileNameMatch[1];
      }
      
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Backup Complete",
        description: "Your data has been successfully downloaded.",
        variant: "success",
      });
      // Refresh history
      loadBackupHistory();

    } catch (error) {
      console.error("Error creating backup:", error);
      toast({
        title: "Backup Failed",
        description: "An error occurred while creating your backup. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsBackingUp(false);
    }
  };

  return (
    <div className="p-6 md:p-8 min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <Archive className="w-12 h-12 mx-auto text-slate-400 mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
            Data Backup & Restore
          </h1>
          <p className="text-slate-600 mt-2 max-w-2xl mx-auto">
            Create a full backup of your application data. To restore, use the CSV files from your backup ZIP on the Data Upload page.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Download className="w-5 h-5 text-slate-600" />
                    Create New Backup
                </CardTitle>
                <CardDescription>
                  Generate a complete backup of your data as a single ZIP file containing multiple CSVs.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button
                  onClick={handleCreateBackup}
                  disabled={isBackingUp}
                  size="lg"
                  className="w-full bg-gradient-to-r from-slate-800 to-slate-700 hover:from-slate-700 hover:to-slate-600 shadow-lg"
                >
                  {isBackingUp ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Create & Download Backup'
                  )}
                </Button>
                <p className="text-xs text-slate-500 mt-3">
                  This may take several minutes for large accounts.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Upload className="w-5 h-5 text-slate-600" />
                    Restore from Backup
                </CardTitle>
                <CardDescription>
                  Upload the CSV files from your backup ZIP to restore your data.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Link to={createPageUrl('DataUpload')}>
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full"
                    >
                      Go to Data Upload Page
                    </Button>
                </Link>
                <p className="text-xs text-slate-500 mt-3">
                  Data will be added, not replaced. This is the safest way to restore your information.
                </p>
              </CardContent>
            </Card>
        </div>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5 text-slate-600" />
                Recent Backups
            </CardTitle>
            <CardDescription>
              Here is a log of your 10 most recent backup activities.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingHistory ? (
              <div className="text-center p-4">
                <Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" />
                <p className="text-sm text-slate-500 mt-2">Loading history...</p>
              </div>
            ) : backupHistory.length > 0 ? (
              <ul className="space-y-3">
                {backupHistory.map((record) => (
                  <li key={record.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border">
                    <div>
                      <p className="font-medium text-slate-800">{record.file_name}</p>
                      <p className="text-xs text-slate-500">
                        {format(new Date(record.created_date), 'MMMM d, yyyy, h:mm a')}
                      </p>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      record.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {record.status}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-slate-500 py-4">No backup history found.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}