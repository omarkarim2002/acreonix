import React, { useState, useEffect } from 'react';
import { LeaseTemplate } from '@/api/entities';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Plus, FileSignature, Trash2, Edit, Loader2, AlertCircle, Upload, CheckCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useToast } from "@/components/ui/use-toast";
import { UploadFile } from "@/api/integrations";
import { InvokeLLM } from "@/api/integrations";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// --- TemplateUploadForm Component ---
function TemplateUploadForm({ template, onSubmit, onCancel }) {
  const { toast } = useToast();
  const [templateName, setTemplateName] = useState('');
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedClauses, setExtractedClauses] = useState([]);
  const [step, setStep] = useState(1); // 1: Upload, 2: Review, 3: Save

  useEffect(() => {
    if (template) {
      setTemplateName(template.template_name || '');
      setExtractedClauses(template.clauses.map(c => ({...c, isSelected: true })) || []);
      setStep(2);
    }
  }, [template]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleProcessFile = async () => {
    if (!file) {
      toast({ title: "No file selected", variant: "destructive" });
      return;
    }
    setIsProcessing(true);
    try {
      const { file_url } = await UploadFile({ file });
      
      const prompt = `You are a legal assistant specializing in real estate. Analyze the following lease document text and extract all distinct clauses. For each clause, provide a concise title and the full text of the clause. Ignore preamble, party details, and signature blocks. Focus only on numbered or clearly defined clauses. Respond in JSON format. The root of the JSON should be an object with a single key "clauses" which is an array of objects. Each object in the array should have "title" and "content" keys.`;

      const json_schema = {
        type: "object",
        properties: {
          clauses: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string", description: "A concise title for the clause, e.g., 'Security Deposit'." },
                content: { type: "string", description: "The full, verbatim text of the clause." }
              },
              required: ["title", "content"]
            }
          }
        },
        required: ["clauses"]
      };

      const result = await InvokeLLM({ prompt, file_urls: [file_url], response_json_schema: json_schema });
      
      if (result && result.clauses) {
        setExtractedClauses(result.clauses.map(c => ({ ...c, isSelected: true })));
        setStep(2);
        toast({ title: "Clauses extracted successfully", description: "Please review the clauses and name your template." });
      } else {
        throw new Error("Failed to extract clauses in the expected format.");
      }
    } catch (error) {
      console.error("Error processing file:", error);
      toast({ title: "Processing Failed", description: "Could not extract clauses from the document. Please try a different file.", variant: "destructive" });
    }
    setIsProcessing(false);
  };
  
  const handleClauseSelection = (index, isSelected) => {
    setExtractedClauses(prev => prev.map((c, i) => i === index ? { ...c, isSelected } : c));
  };

  const handleSaveTemplate = () => {
    if (!templateName) {
      toast({ title: "Template name required", variant: "destructive" });
      return;
    }
    const selectedClauses = extractedClauses
      .filter(c => c.isSelected)
      .map(({ title, content }) => ({ title, content }));

    onSubmit({
      id: template?.id,
      template_name: templateName,
      clauses: selectedClauses,
    });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>{template ? 'Edit' : 'Create'} Lease Template</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <div>
              <Label htmlFor="template-file">Upload Lease Document (PDF, DOCX)</Label>
              <Input id="template-file" type="file" onChange={handleFileChange} accept=".pdf,.docx" />
              <Button onClick={handleProcessFile} disabled={!file || isProcessing} className="mt-4">
                {isProcessing ? <Loader2 className="animate-spin mr-2" /> : <Upload className="mr-2 h-4 w-4" />}
                {isProcessing ? 'Processing...' : 'Extract Clauses with AI'}
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertTitle>Review Extracted Clauses</AlertTitle>
                <AlertDescription>Uncheck any clauses you don't want to include in this template.</AlertDescription>
              </Alert>
              <div className="space-y-2">
                <Label htmlFor="template_name">Template Name</Label>
                <Input id="template_name" value={templateName} onChange={(e) => setTemplateName(e.target.value)} placeholder="e.g., Standard Residential Lease" />
              </div>
              <ScrollArea className="h-72 w-full rounded-md border p-4">
                <div className="space-y-4">
                  {extractedClauses.map((clause, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <Checkbox id={`clause-${index}`} checked={clause.isSelected} onCheckedChange={(checked) => handleClauseSelection(index, checked)} className="mt-1" />
                      <div className="grid gap-1.5 leading-none">
                        <label htmlFor={`clause-${index}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">{clause.title}</label>
                        <p className="text-sm text-muted-foreground">{clause.content.substring(0, 100)}...</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-end gap-3">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          {step === 2 && <Button onClick={handleSaveTemplate}>Save Template</Button>}
        </CardFooter>
      </Card>
    </motion.div>
  );
}

// --- LeaseTemplates Page ---
export default function LeaseTemplates() {
  const [templates, setTemplates] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);
      const templatesData = await LeaseTemplate.list();
      setTemplates(templatesData);
    } catch (error) {
      console.error("Error loading lease templates:", error);
    }
    setIsLoading(false);
  };

  const handleSubmit = async (templateData) => {
    try {
      if (editingTemplate) {
        await LeaseTemplate.update(editingTemplate.id, templateData);
        toast({ title: "Template updated successfully!" });
      } else {
        await LeaseTemplate.create({ ...templateData, created_by_user: currentUser.email });
        toast({ title: "Template created successfully!" });
      }
      setShowForm(false);
      setEditingTemplate(null);
      loadData();
    } catch (error) {
      console.error("Error saving template:", error);
      toast({ title: "Error saving template", variant: "destructive" });
    }
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setShowForm(true);
  };

  const handleDelete = async (templateId) => {
    if (window.confirm("Are you sure you want to delete this template?")) {
      try {
        await LeaseTemplate.delete(templateId);
        loadData();
        toast({ title: "Template deleted" });
      } catch (error) {
        console.error("Error deleting template:", error);
        toast({ title: "Error deleting template", variant: "destructive" });
      }
    }
  };

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">Lease Templates</h1>
            <p className="text-slate-600 font-medium">Manage reusable lease templates.</p>
          </div>
          <Button onClick={() => { setEditingTemplate(null); setShowForm(true); }}>
            <Plus className="w-5 h-5 mr-2" />
            Add Template
          </Button>
        </div>

        <AnimatePresence>
          {showForm && (
            <TemplateUploadForm
              template={editingTemplate}
              onSubmit={handleSubmit}
              onCancel={() => { setShowForm(false); setEditingTemplate(null); }}
            />
          )}
        </AnimatePresence>

        {!showForm && (
          isLoading ? (
            <div className="text-center py-12">Loading templates...</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.length > 0 ? (
                templates.map(template => (
                  <Card key={template.id} className="flex flex-col">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileSignature className="w-5 h-5 text-slate-600" />
                        {template.template_name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <p className="text-sm text-slate-500">Contains {template.clauses?.length || 0} clauses.</p>
                    </CardContent>
                    <CardFooter className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(template)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(template.id)} className="text-red-500 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </CardFooter>
                  </Card>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <FileSignature className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <h3 className="text-xl font-semibold text-slate-600">No lease templates yet</h3>
                  <p className="text-slate-500 mt-2">Click "Add Template" to create your first one.</p>
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}