import React, { useState, useEffect } from "react";
import { LeaseTemplate } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, Trash2, Eye, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ui/use-toast";
import { UploadFile, ExtractDataFromUploadedFile, InvokeLLM } from "@/api/integrations";

export default function LeaseTemplateUpload() {
  const [templates, setTemplates] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [newTemplate, setNewTemplate] = useState({
    template_name: '',
    description: ''
  });
  const [uploadedFile, setUploadedFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [templatesData, user] = await Promise.all([
        LeaseTemplate.list('-created_date'),
        User.me()
      ]);
      setTemplates(templatesData);
      setCurrentUser(user);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({ title: "Invalid File", description: "Please upload a PDF file.", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      setUploadedFile({
        name: file.name,
        url: file_url,
        type: file.type
      });
      toast({ title: "File Uploaded", description: "PDF uploaded successfully. Ready to analyze." });
    } catch (error) {
      console.error("Error uploading file:", error);
      toast({ title: "Upload Failed", description: "Could not upload the file.", variant: "destructive" });
    }
    setIsUploading(false);
  };

  const analyzePDF = async () => {
    if (!uploadedFile) return;

    setIsAnalyzing(true);
    try {
      // Use AI to analyze the PDF and extract lease structure
      const analysisPrompt = `Analyze this lease agreement PDF and extract its structure and key sections. 
      
      Please identify:
      1. Main sections and their order (e.g., Parties, Property Details, Lease Terms, etc.)
      2. Key fields within each section
      3. Legal clauses and their wording patterns
      4. Document formatting and layout style
      5. Standard language used for different lease provisions
      
      Return a structured analysis that can be used to create a template for generating similar lease agreements.`;

      const analysis = await InvokeLLM({
        prompt: analysisPrompt,
        file_urls: [uploadedFile.url],
        response_json_schema: {
          type: "object",
          properties: {
            document_structure: {
              type: "object",
              properties: {
                parties: { type: "object", additionalProperties: true },
                property_details: { type: "object", additionalProperties: true },
                lease_terms: { type: "object", additionalProperties: true },
                financial_terms: { type: "object", additionalProperties: true },
                rules_and_restrictions: { type: "object", additionalProperties: true },
                maintenance_and_repairs: { type: "object", additionalProperties: true },
                legal_clauses: { type: "object", additionalProperties: true }
              }
            },
            standard_language: {
              type: "object",
              additionalProperties: { type: "string" }
            },
            formatting_style: {
              type: "object",
              properties: {
                header_style: { type: "string" },
                section_numbering: { type: "string" },
                paragraph_style: { type: "string" }
              }
            },
            recommended_fields: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field_name: { type: "string" },
                  section: { type: "string" },
                  required: { type: "boolean" },
                  description: { type: "string" }
                }
              }
            }
          }
        }
      });

      setAnalysisResult(analysis);
      toast({ title: "Analysis Complete", description: "PDF structure has been analyzed successfully!" });
    } catch (error) {
      console.error("Error analyzing PDF:", error);
      toast({ title: "Analysis Failed", description: "Could not analyze the PDF structure.", variant: "destructive" });
    }
    setIsAnalyzing(false);
  };

  const createTemplateFromAnalysis = async () => {
    if (!analysisResult || !newTemplate.template_name) {
      toast({ title: "Missing Information", description: "Please provide a template name and analyze a PDF first.", variant: "destructive" });
      return;
    }

    try {
      const templateData = {
        template_name: newTemplate.template_name,
        created_by_user: currentUser?.email,
        template_fields: analysisResult.document_structure || {},
        custom_fields: analysisResult.recommended_fields || [],
        analysis_data: {
          standard_language: analysisResult.standard_language,
          formatting_style: analysisResult.formatting_style,
          source_document: uploadedFile.name
        },
        is_default: templates.length === 0 // Make first template default
      };

      await LeaseTemplate.create(templateData);
      
      toast({ title: "Template Created", description: "Lease template has been created from your PDF analysis!" });
      
      // Reset form
      setNewTemplate({ template_name: '', description: '' });
      setUploadedFile(null);
      setAnalysisResult(null);
      
      loadData();
    } catch (error) {
      console.error("Error creating template:", error);
      toast({ title: "Creation Failed", description: "Could not create the template.", variant: "destructive" });
    }
  };

  const deleteTemplate = async (templateId) => {
    if (window.confirm("Are you sure you want to delete this template?")) {
      try {
        await LeaseTemplate.delete(templateId);
        toast({ title: "Template Deleted", description: "Template has been removed." });
        loadData();
      } catch (error) {
        console.error("Error deleting template:", error);
      }
    }
  };

  return (
    <div className="p-6 md:p-8 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
              Lease Template Upload
            </h1>
            <p className="text-slate-600 font-medium">
              Upload example lease PDFs to create AI-powered templates
            </p>
          </div>
        </div>

        {/* Upload Section */}
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <Upload className="w-5 h-5" />
              Upload Lease Template
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="template_name">Template Name *</Label>
                <Input
                  id="template_name"
                  value={newTemplate.template_name}
                  onChange={(e) => setNewTemplate(prev => ({ ...prev, template_name: e.target.value }))}
                  placeholder="Standard Residential Lease"
                  className="bg-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newTemplate.description}
                  onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Description of this lease template..."
                  className="bg-white"
                  rows={3}
                />
              </div>

              <div className="space-y-4">
                <div className="border-2 border-dashed border-blue-300 rounded-lg p-6 text-center bg-white/50">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="pdf-upload"
                    disabled={isUploading}
                  />
                  <label
                    htmlFor="pdf-upload"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <FileText className="w-12 h-12 text-blue-500" />
                    <p className="text-blue-700 font-medium">
                      {isUploading ? 'Uploading...' : 'Click to upload lease PDF'}
                    </p>
                    <p className="text-blue-600 text-sm">
                      Upload an example lease agreement for AI analysis
                    </p>
                  </label>
                </div>

                {uploadedFile && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-4 rounded-lg border border-blue-200"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-500" />
                        <span className="font-medium text-slate-800">{uploadedFile.name}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          onClick={analyzePDF}
                          disabled={isAnalyzing}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          {isAnalyzing ? 'Analyzing...' : 'Analyze PDF'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setUploadedFile(null)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {analysisResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-green-50 p-4 rounded-lg border border-green-200"
                  >
                    <h4 className="font-semibold text-green-800 mb-2">Analysis Complete!</h4>
                    <p className="text-green-700 text-sm mb-3">
                      The PDF has been analyzed and {analysisResult.recommended_fields?.length || 0} fields have been identified.
                    </p>
                    <Button 
                      onClick={createTemplateFromAnalysis}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Template
                    </Button>
                  </motion.div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Existing Templates */}
        <Card className="bg-white/90 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-600" />
              Existing Templates
              {templates.length > 0 && (
                <span className="text-sm font-normal text-slate-500">({templates.length})</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {templates.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-slate-500">No templates created yet</p>
                <p className="text-slate-400 text-sm">Upload your first lease PDF to get started</p>
              </div>
            ) : (
              <div className="space-y-3">
                {templates.map(template => (
                  <motion.div
                    key={template.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-slate-500" />
                      <div>
                        <h4 className="font-semibold text-slate-800">{template.template_name}</h4>
                        <p className="text-sm text-slate-600">
                          Created by {template.created_by_user}
                          {template.is_default && (
                            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                              Default
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => deleteTemplate(template.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}