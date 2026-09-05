"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { QRCodeSVG } from "qrcode.react";
import { Users, Clock, FileText, Shield, CheckCircle, XCircle, Search, Eye, Smartphone, Link2, Copy, Printer, Loader2 } from "lucide-react";

export default function KioskAdminPage() {
  const [patients, setPatients] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [queue, setQueue] = useState([]);
  const [spaApplications, setSpaApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Signature link dialog state
  const [signatureDialogOpen, setSignatureDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [signatureUrl, setSignatureUrl] = useState<string | null>(null);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  // Generate Forms dialog state
  const [formsDialogOpen, setFormsDialogOpen] = useState(false);
  const [generatingForms, setGeneratingForms] = useState(false);
  const [formsResult, setFormsResult] = useState<{
    total: number;
    successful: number;
    failed: number;
    forms: { templateName: string; success: boolean; pdfData: string | null }[];
  } | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [patientsRes, sessionsRes, queueRes, spaRes] = await Promise.all([
        fetch("/api/kiosk/patients"),
        fetch("/api/kiosk/sessions"),
        fetch("/api/kiosk/queue"),
        fetch("/api/kiosk/spa-application"),
      ]);

      const patientsData = await patientsRes.json();
      const sessionsData = await sessionsRes.json();
      const queueData = await queueRes.json();
      const spaData = await spaRes.json();

      setPatients(patientsData.data || []);
      setSessions(sessionsData.data || []);
      setQueue(queueData.data || []);
      setSpaApplications(spaData.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter((patient: any) =>
    `${patient.firstName} ${patient.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.phone?.includes(searchQuery)
  );

  const handleGenerateSignatureLink = async (patient: any) => {
    setSelectedPatient(patient);
    setGeneratingLink(true);
    try {
      const res = await fetch("/api/kiosk/signature-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: patient.id,
          patientName: `${patient.firstName} ${patient.lastName}`,
          language: patient.preferredLanguage || "english",
          createdBy: "staff",
        }),
      });

      const data = await res.json();
      if (res.ok && data.data?.signatureUrl) {
        setSignatureUrl(data.data.signatureUrl);
        setSignatureDialogOpen(true);
      } else {
        alert(data.error || "Failed to generate signature link");
      }
    } catch (err) {
      alert("Failed to generate signature link");
    } finally {
      setGeneratingLink(false);
    }
  };

  const copySignatureLink = () => {
    if (signatureUrl) {
      navigator.clipboard.writeText(signatureUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    }
  };

  const handleGenerateForms = async (applicationId: string) => {
    setGeneratingForms(true);
    setFormsResult(null);
    setFormsDialogOpen(true);
    try {
      const res = await fetch("/api/kiosk/generate-forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId, category: "all" }),
      });
      const data = await res.json();
      if (res.ok && data.data) {
        setFormsResult(data.data);
      } else {
        alert(data.error || "Failed to generate forms");
        setFormsDialogOpen(false);
      }
    } catch (err) {
      alert("Failed to generate forms");
      setFormsDialogOpen(false);
    } finally {
      setGeneratingForms(false);
    }
  };

  const downloadForm = (form: { templateName: string; pdfData: string | null }) => {
    if (!form.pdfData) return;
    // pdfData is base64-encoded PDF bytes
    const binary = atob(form.pdfData);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${form.templateName.replace(/[^a-z0-9]+/gi, "-")}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const waitingQueue = queue.filter((item: any) => item.status === "waiting");
  const inServiceQueue = queue.filter((item: any) => item.status === "in_service");

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Kiosk Intake Management</h1>
          <p className="text-muted-foreground">Manage patient intake, queue, and eligibility</p>
        </div>
        <Button onClick={fetchData} variant="outline">
          Refresh Data
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Patients</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{patients.length}</div>
            <div className="text-xs text-muted-foreground mt-1">Registered patients</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{sessions.filter((s: any) => s.status === "in_progress").length}</div>
            <div className="text-xs text-muted-foreground mt-1">Currently in progress</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Waiting Queue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{waitingQueue.length}</div>
            <div className="text-xs text-muted-foreground mt-1">Patients waiting</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">In Service</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{inServiceQueue.length}</div>
            <div className="text-xs text-muted-foreground mt-1">Being served now</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="patients" className="space-y-4">
        <TabsList>
          <TabsTrigger value="patients">
            <Users className="h-4 w-4 mr-2" />
            Patients
          </TabsTrigger>
          <TabsTrigger value="queue">
            <Clock className="h-4 w-4 mr-2" />
            Queue
          </TabsTrigger>
          <TabsTrigger value="sessions">
            <FileText className="h-4 w-4 mr-2" />
            Sessions
          </TabsTrigger>
          <TabsTrigger value="spa-applications">
            <Shield className="h-4 w-4 mr-2" />
            SPA Applications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="patients" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Registered Patients</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search patients..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 w-64"
                    />
                  </div>
                </div>
              </div>
              <CardDescription>
                View and manage all registered patients from kiosk intake
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Insurance</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Registered</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        No patients found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPatients.map((patient: any) => (
                      <TableRow key={patient.id}>
                        <TableCell className="font-medium">
                          {patient.firstName} {patient.lastName}
                        </TableCell>
                        <TableCell>{patient.phone}</TableCell>
                        <TableCell className="capitalize">{patient.preferredLanguage}</TableCell>
                        <TableCell className="capitalize">{patient.insuranceStatus || "N/A"}</TableCell>
                        <TableCell>
                          <Badge variant={patient.status === "active" ? "default" : "secondary"}>
                            {patient.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {patient.createdAt ? new Date(patient.createdAt.seconds * 1000).toLocaleDateString() : "N/A"}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleGenerateSignatureLink(patient)}
                              disabled={generatingLink}
                              title="Generate signature link"
                            >
                              <Smartphone className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="queue" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Waiting Queue
                </CardTitle>
                <CardDescription>
                  Patients waiting to be served
                </CardDescription>
              </CardHeader>
              <CardContent>
                {waitingQueue.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    No patients waiting
                  </div>
                ) : (
                  <div className="space-y-3">
                    {waitingQueue.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                            <span className="font-bold text-green-600">#{item.queueNumber}</span>
                          </div>
                          <div>
                            <p className="font-medium">Queue #{item.queueNumber}</p>
                            <p className="text-sm text-muted-foreground">
                              Est. wait: {item.estimatedWaitTime} min
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary">{item.serviceType}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  In Service
                </CardTitle>
                <CardDescription>
                  Patients currently being served
                </CardDescription>
              </CardHeader>
              <CardContent>
                {inServiceQueue.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    No patients in service
                  </div>
                ) : (
                  <div className="space-y-3">
                    {inServiceQueue.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="font-bold text-blue-600">#{item.queueNumber}</span>
                          </div>
                          <div>
                            <p className="font-medium">Queue #{item.queueNumber}</p>
                            <p className="text-sm text-muted-foreground">
                              Started: {item.serviceStartedAt ? new Date(item.serviceStartedAt.seconds * 1000).toLocaleTimeString() : "N/A"}
                            </p>
                          </div>
                        </div>
                        <Badge variant="default">{item.serviceType}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Intake Sessions</CardTitle>
              <CardDescription>
                Track all kiosk intake sessions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Session ID</TableHead>
                    <TableHead>Patient ID</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        No sessions found
                      </TableCell>
                    </TableRow>
                  ) : (
                    sessions.map((session: any) => (
                      <TableRow key={session.id}>
                        <TableCell className="font-mono text-xs">{session.sessionId.slice(0, 12)}...</TableCell>
                        <TableCell className="font-mono text-xs">{session.patientId.slice(0, 8)}...</TableCell>
                        <TableCell className="capitalize">{session.selectedLanguage}</TableCell>
                        <TableCell>
                          {session.currentStep} / {session.totalSteps}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              session.status === "completed"
                                ? "default"
                                : session.status === "in_progress"
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {session.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {session.startedAt ? new Date(session.startedAt.seconds * 1000).toLocaleDateString() : "N/A"}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="spa-applications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                SPA Enhanced Applications
              </CardTitle>
              <CardDescription>
                Complete interview applications with digital signatures
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient Name</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Sections</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {spaApplications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No SPA applications found
                      </TableCell>
                    </TableRow>
                  ) : (
                    spaApplications.map((app: any) => (
                      <TableRow key={app.id}>
                        <TableCell className="font-medium">
                          {app.demographics?.firstName} {app.demographics?.lastName || "Unknown"}
                        </TableCell>
                        <TableCell className="capitalize">{app.language}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {app.completedSections?.length || 0}/7 sections
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              app.status === "completed"
                                ? "default"
                                : app.status === "in_progress"
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {app.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {app.createdAt ? new Date(app.createdAt.seconds * 1000).toLocaleDateString() : "N/A"}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" title="View application">
                              <Eye className="h-4 w-4" />
                            </Button>
                            {app.signatureDataUrl && (
                              <Button variant="ghost" size="sm" title="View signature">
                                <FileText className="h-4 w-4" />
                              </Button>
                            )}
                            {app.status === "completed" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                title="Generate completed PDF forms"
                                onClick={() => handleGenerateForms(app.id)}
                                disabled={generatingForms}
                              >
                                <Printer className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Signature Link Dialog */}
      <Dialog open={signatureDialogOpen} onOpenChange={setSignatureDialogOpen}>
        <DialogContent>          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-blue-600" />
              Phone Signature Link
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>{selectedPatient?.firstName} {selectedPatient?.lastName}</strong> can sign on their phone by scanning this QR code or opening the link below.
              </p>
            </div>
            {signatureUrl && (
              <div className="flex justify-center">
                <div className="bg-white p-2 border-2 border-gray-200 rounded-lg">
                  <QRCodeSVG value={signatureUrl} size={192} />
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Input
                value={signatureUrl || ""}
                readOnly
                className="flex-1 text-xs font-mono"
                placeholder="Generating link..."
              />
              <Button
                variant="outline"
                size="sm"
                onClick={copySignatureLink}
                disabled={!signatureUrl}
              >
                {linkCopied ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            {signatureUrl && (
              <Button
                variant="outline"
                className="w-full"
                asChild
              >
                <a href={signatureUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2">
                  <Link2 className="h-4 w-4" />
                  Open Signature Page
                </a>
              </Button>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSignatureDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Generate Forms Dialog */}
      <Dialog open={formsDialogOpen} onOpenChange={setFormsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Printer className="h-5 w-5 text-blue-600" />
              Generate Completed Forms
            </DialogTitle>
          </DialogHeader>
          {generatingForms ? (
            <div className="flex flex-col items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-3" />
              <p className="text-sm text-muted-foreground">Generating PDFs...</p>
            </div>
          ) : formsResult ? (
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">
                {formsResult.successful} of {formsResult.total} forms generated successfully.
              </p>
              <div className="max-h-64 overflow-y-auto space-y-2">
                {formsResult.forms.map((form) => (
                  <div
                    key={form.templateName}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {form.success ? (
                        <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                      )}
                      <span className="text-sm truncate">{form.templateName}</span>
                    </div>
                    {form.success && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadForm(form)}
                      >
                        Download
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-4">No results.</p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormsDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
