"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Plus, Download, Trash2, Edit, RefreshCw, Upload, CheckCircle, XCircle, Eye } from "lucide-react";
import { TemplateFieldMappingEditor } from "@/components/kiosk/template-field-mapping-editor";

export default function KioskTemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seedDialogOpen, setSeedDialogOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [applicationId, setApplicationId] = useState("");

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await fetch("/api/kiosk/form-templates");
      const data = await response.json();
      setTemplates(data.data || []);
    } catch (error) {
      console.error("Error fetching templates:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedTemplates = async () => {
    setSeeding(true);
    try {
      const response = await fetch("/api/kiosk/form-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "seed",
          createdBy: "admin",
        }),
      });
      const data = await response.json();
      if (response.ok) {
        await fetchTemplates();
        setSeedDialogOpen(false);
      } else {
        alert(data.error || "Failed to seed templates");
      }
    } catch (error) {
      console.error("Error seeding templates:", error);
      alert("Failed to seed templates");
    } finally {
      setSeeding(false);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm("Are you sure you want to delete this template?")) return;

    try {
      const response = await fetch(`/api/kiosk/form-templates/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        await fetchTemplates();
      } else {
        alert("Failed to delete template");
      }
    } catch (error) {
      console.error("Error deleting template:", error);
      alert("Failed to delete template");
    }
  };

  const handleGenerateForms = async () => {
    if (!applicationId) {
      alert("Please enter an application ID");
      return;
    }

    setGenerating(true);
    try {
      const response = await fetch("/api/kiosk/generate-forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId,
          category: "all",
        }),
      });
      const data = await response.json();
      if (response.ok) {
        alert(`Generated ${data.data.successful} of ${data.data.total} forms`);
        setGenerateDialogOpen(false);
      } else {
        alert(data.error || "Failed to generate forms");
      }
    } catch (error) {
      console.error("Error generating forms:", error);
      alert("Failed to generate forms");
    } finally {
      setGenerating(false);
    }
  };

  const handleEditTemplate = (template: any) => {
    setSelectedTemplate(template);
    setEditDialogOpen(true);
  };

  const handleSaveTemplate = async (template: any) => {
    try {
      const response = await fetch(`/api/kiosk/form-templates/${template.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(template),
      });
      
      if (response.ok) {
        await fetchTemplates();
        setEditDialogOpen(false);
        setSelectedTemplate(null);
      } else {
        alert("Failed to save template");
      }
    } catch (error) {
      console.error("Error saving template:", error);
      alert("Failed to save template");
    }
  };

  const handlePreviewTemplate = (template: any) => {
    // In a real implementation, this would generate a preview PDF
    alert(`Preview functionality would show populated PDF for ${template.name}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Form Template Management</h1>
        <p className="text-muted-foreground">
          Manage PDF form templates for patient application generation
        </p>
      </div>

      <Tabs defaultValue="templates">
        <TabsList>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="generate">Generate Forms</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4">
          {/* Actions */}
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <Button onClick={() => setSeedDialogOpen(true)}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Seed Default Templates
              </Button>
              <Button variant="outline">
                <Upload className="h-4 w-4 mr-2" />
                Upload Template
              </Button>
            </div>
            <Button variant="outline" onClick={fetchTemplates}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          {/* Templates Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Templates</CardTitle>
              <CardDescription>
                {templates.length} template{templates.length !== 1 ? "s" : ""} loaded
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">Loading...</div>
              ) : templates.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No templates found. Click "Seed Default Templates" to load the default set.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Pages</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {templates.map((template: any) => (
                      <TableRow key={template.id}>
                        <TableCell className="font-medium">{template.name}</TableCell>
                        <TableCell>
                          <Badge variant={template.category === "required" ? "default" : "secondary"}>
                            {template.category}
                          </Badge>
                        </TableCell>
                        <TableCell>{template.pageCount}</TableCell>
                        <TableCell>
                          <Badge variant={template.status === "active" ? "default" : "outline"}>
                            {template.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={() => handleEditTemplate(template)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handlePreviewTemplate(template)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteTemplate(template.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generate" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Generate Forms</CardTitle>
              <CardDescription>
                Generate populated PDF forms for a patient application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Application ID</label>
                <Input
                  placeholder="Enter application ID"
                  value={applicationId}
                  onChange={(e) => setApplicationId(e.target.value)}
                />
              </div>
              <Button onClick={handleGenerateForms} disabled={generating}>
                <Download className="h-4 w-4 mr-2" />
                {generating ? "Generating..." : "Generate Forms"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Seed Templates Dialog */}
      <Dialog open={seedDialogOpen} onOpenChange={setSeedDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Seed Default Templates</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600 mb-4">
              This will load the default set of 15 form templates into the database. These templates are
              pre-configured with field mappings for common patient forms.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Includes:</strong> 5 required templates (Medication Authorization, UNC Application, RightCare Agreement)
                and 10 optional templates (PA Enrollment, Medi Screening, Self-Attestations, etc.)
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSeedDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSeedTemplates} disabled={seeding}>
              {seeding ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Seeding...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Seed Templates
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Template Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Template: {selectedTemplate?.name}</DialogTitle>
          </DialogHeader>
          {selectedTemplate && (
            <TemplateFieldMappingEditor
              template={selectedTemplate}
              onSave={handleSaveTemplate}
              onCancel={() => {
                setEditDialogOpen(false);
                setSelectedTemplate(null);
              }}
              onPreview={handlePreviewTemplate}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
