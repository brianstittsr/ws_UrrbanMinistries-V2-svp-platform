"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  Search,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Bell,
  Send,
  FileWarning,
  UserCheck,
  RefreshCw,
  ChevronRight,
  Mail,
  Phone,
  MessageSquare,
  Filter,
  Link2,
  Copy,
  ExternalLink,
} from "lucide-react";

interface InterviewReview {
  id: string;
  patientId: string;
  sessionId: string;
  patientName: string;
  reviewStatus: "ready_to_approve" | "needs_work" | "pending_review" | "approved" | "denied";
  completedSections: string[];
  missingSections: string[];
  missingDocuments: string[];
  missingFields: string[];
  completenessScore: number;
  eligibilityScore: number;
  reviewedBy?: string;
  reviewNotes?: string;
  approvedBy?: string;
  approvedAt?: { seconds: number };
  deniedBy?: string;
  deniedAt?: { seconds: number };
  denialReason?: string;
  createdAt: { seconds: number };
  updatedAt: { seconds: number };
}

interface PatientReminder {
  id: string;
  patientId: string;
  reviewId: string;
  patientName: string;
  patientPhone?: string;
  patientEmail?: string;
  reminderType: string;
  title: string;
  message: string;
  missingItems: string[];
  deliveryMethod: string;
  status: string;
  sentAt?: { seconds: number };
  acknowledgedAt?: { seconds: number };
  resolvedAt?: { seconds: number };
  createdBy: string;
  createdAt: { seconds: number };
  updatedAt: { seconds: number };
}

const STATUS_CONFIG = {
  ready_to_approve: {
    label: "Ready to Approve",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: CheckCircle,
    iconColor: "text-green-600",
  },
  needs_work: {
    label: "Needs Work",
    color: "bg-amber-100 text-amber-800 border-amber-200",
    icon: AlertTriangle,
    iconColor: "text-amber-600",
  },
  pending_review: {
    label: "Pending Review",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    icon: Clock,
    iconColor: "text-blue-600",
  },
  approved: {
    label: "Approved",
    color: "bg-emerald-100 text-emerald-800 border-emerald-200",
    icon: ThumbsUp,
    iconColor: "text-emerald-600",
  },
  denied: {
    label: "Denied",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: ThumbsDown,
    iconColor: "text-red-600",
  },
};

const REMINDER_STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: { label: "Pending", color: "bg-gray-100 text-gray-800" },
  sent: { label: "Sent", color: "bg-blue-100 text-blue-800" },
  delivered: { label: "Delivered", color: "bg-indigo-100 text-indigo-800" },
  acknowledged: { label: "Acknowledged", color: "bg-amber-100 text-amber-800" },
  resolved: { label: "Resolved", color: "bg-green-100 text-green-800" },
  expired: { label: "Expired", color: "bg-red-100 text-red-800" },
};

const SECTION_LABELS: Record<string, string> = {
  demographics: "Patient Demographics",
  additionalQuestions: "Additional Questions",
  incomeInfo: "Income Information",
  spouseInfo: "Spouse Information",
  housingInfo: "Housing Information",
  householdInfo: "Household Information",
  attestation: "Attestation / Declarations",
  signature: "Signature",
};

export default function InterviewReviewDashboardPage() {
  const [reviews, setReviews] = useState<InterviewReview[]>([]);
  const [reminders, setReminders] = useState<PatientReminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  // Dialog states
  const [selectedReview, setSelectedReview] = useState<InterviewReview | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [denyDialogOpen, setDenyDialogOpen] = useState(false);

  // Form states
  const [reviewNotes, setReviewNotes] = useState("");
  const [denialReason, setDenialReason] = useState("");
  const [reminderForm, setReminderForm] = useState({
    title: "",
    message: "",
    reminderType: "missing_document" as string,
    deliveryMethod: "portal" as string,
    missingItems: [] as string[],
    newItem: "",
  });
  const [uploadLink, setUploadLink] = useState<string | null>(null);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [reviewsRes, remindersRes] = await Promise.all([
        fetch("/api/kiosk/reviews"),
        fetch("/api/kiosk/reminders"),
      ]);
      const reviewsData = await reviewsRes.json();
      const remindersData = await remindersRes.json();
      setReviews(reviewsData.data || []);
      setReminders(remindersData.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Filtered reviews
  const filteredReviews = reviews.filter((r) =>
    r.patientName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Categorized counts
  const readyCount = reviews.filter((r) => r.reviewStatus === "ready_to_approve").length;
  const needsWorkCount = reviews.filter((r) => r.reviewStatus === "needs_work").length;
  const pendingCount = reviews.filter((r) => r.reviewStatus === "pending_review").length;
  const approvedCount = reviews.filter((r) => r.reviewStatus === "approved").length;
  const deniedCount = reviews.filter((r) => r.reviewStatus === "denied").length;
  const activeReminders = reminders.filter((r) => r.status !== "resolved" && r.status !== "expired").length;

  // Actions
  const handleApprove = async () => {
    if (!selectedReview) return;
    try {
      await fetch(`/api/kiosk/reviews/${selectedReview.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewStatus: "approved",
          reviewNotes,
          approvedBy: "staff",
        }),
      });
      setApproveDialogOpen(false);
      setReviewNotes("");
      fetchData();
    } catch (error) {
      console.error("Error approving:", error);
    }
  };

  const handleDeny = async () => {
    if (!selectedReview) return;
    try {
      await fetch(`/api/kiosk/reviews/${selectedReview.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewStatus: "denied",
          denialReason,
          deniedBy: "staff",
        }),
      });
      setDenyDialogOpen(false);
      setDenialReason("");
      fetchData();
    } catch (error) {
      console.error("Error denying:", error);
    }
  };

  const handleSendReminder = async () => {
    if (!selectedReview) return;
    try {
      // Include upload link in the message if generated
      let finalMessage = reminderForm.message;
      if (uploadLink) {
        finalMessage += `\n\n📎 Upload your documents here:\n${uploadLink}`;
      }

      await fetch("/api/kiosk/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: selectedReview.patientId,
          reviewId: selectedReview.id,
          patientName: selectedReview.patientName,
          title: reminderForm.title,
          message: finalMessage,
          reminderType: reminderForm.reminderType,
          deliveryMethod: reminderForm.deliveryMethod,
          missingItems: reminderForm.missingItems,
          createdBy: "staff",
        }),
      });
      setReminderDialogOpen(false);
      setReminderForm({
        title: "",
        message: "",
        reminderType: "missing_document",
        deliveryMethod: "portal",
        missingItems: [],
        newItem: "",
      });
      setUploadLink(null);
      setLinkCopied(false);
      fetchData();
    } catch (error) {
      console.error("Error sending reminder:", error);
    }
  };

  const handleGenerateUploadLink = async () => {
    if (!selectedReview) return;
    setGeneratingLink(true);
    try {
      // Extract document names from missing items
      const requestedDocuments = selectedReview.missingDocuments.length > 0
        ? selectedReview.missingDocuments
        : reminderForm.missingItems
            .filter((item) => item.toLowerCase().includes("document"))
            .map((item) => item.replace(/^Missing document:\s*/i, ""));

      // Fallback: if no specific documents, use generic
      const docs = requestedDocuments.length > 0 ? requestedDocuments : ["Required Document"];

      const res = await fetch("/api/kiosk/upload-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: selectedReview.patientId,
          reviewId: selectedReview.id,
          patientName: selectedReview.patientName,
          requestedDocuments: docs,
          createdBy: "staff",
        }),
      });

      const data = await res.json();
      if (res.ok && data.data?.uploadUrl) {
        setUploadLink(data.data.uploadUrl);
      }
    } catch (error) {
      console.error("Error generating upload link:", error);
    } finally {
      setGeneratingLink(false);
    }
  };

  const copyUploadLink = () => {
    if (uploadLink) {
      navigator.clipboard.writeText(uploadLink);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    }
  };

  const handleUpdateReminderStatus = async (reminderId: string, status: string) => {
    try {
      await fetch(`/api/kiosk/reminders/${reminderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      fetchData();
    } catch (error) {
      console.error("Error updating reminder:", error);
    }
  };

  const openReminderWithDefaults = (review: InterviewReview) => {
    setSelectedReview(review);
    const items = [
      ...review.missingSections.map((s) => `Missing section: ${SECTION_LABELS[s] || s}`),
      ...review.missingDocuments.map((d) => `Missing document: ${d}`),
      ...review.missingFields.map((f) => `Missing field: ${f}`),
    ];
    setReminderForm({
      title: `Action needed for your application`,
      message: `Hello ${review.patientName},\n\nWe need the following information to complete your application:\n\n${items.map((i) => `- ${i}`).join("\n")}\n\nPlease contact Urban Ministries or visit us to provide these items.\n\nThank you.`,
      reminderType: review.missingDocuments.length > 0 ? "missing_document" : "missing_information",
      deliveryMethod: "portal",
      missingItems: items,
      newItem: "",
    });
    setReminderDialogOpen(true);
  };

  const formatDate = (ts: { seconds: number } | undefined) => {
    if (!ts) return "N/A";
    return new Date(ts.seconds * 1000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Interview Review Dashboard</h1>
          <p className="text-muted-foreground">
            Triage patient interviews — approve ready applications, manage incomplete ones
          </p>
        </div>
        <Button onClick={fetchData} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Ready</p>
                <p className="text-2xl font-bold text-green-600">{readyCount}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Needs Work</p>
                <p className="text-2xl font-bold text-amber-600">{needsWorkCount}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-amber-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-blue-600">{pendingCount}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-emerald-600">{approvedCount}</p>
              </div>
              <ThumbsUp className="h-8 w-8 text-emerald-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Denied</p>
                <p className="text-2xl font-bold text-red-600">{deniedCount}</p>
              </div>
              <ThumbsDown className="h-8 w-8 text-red-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Active Reminders</p>
                <p className="text-2xl font-bold text-purple-600">{activeReminders}</p>
              </div>
              <Bell className="h-8 w-8 text-purple-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">
            <Filter className="h-4 w-4 mr-2" />
            Triage Overview
          </TabsTrigger>
          <TabsTrigger value="ready">
            <CheckCircle className="h-4 w-4 mr-2" />
            Ready to Approve ({readyCount})
          </TabsTrigger>
          <TabsTrigger value="needs_work">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Needs Work ({needsWorkCount})
          </TabsTrigger>
          <TabsTrigger value="reminders">
            <Bell className="h-4 w-4 mr-2" />
            Reminders ({activeReminders})
          </TabsTrigger>
        </TabsList>

        {/* === TRIAGE OVERVIEW TAB === */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>All Interviews</CardTitle>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by patient name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 w-64"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Completeness</TableHead>
                    <TableHead>Missing Items</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReviews.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No interviews found. Reviews will appear here as patients complete the kiosk interview.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReviews.map((review) => {
                      const config = STATUS_CONFIG[review.reviewStatus];
                      const StatusIcon = config.icon;
                      const totalMissing =
                        review.missingSections.length +
                        review.missingDocuments.length +
                        review.missingFields.length;
                      return (
                        <TableRow key={review.id}>
                          <TableCell className="font-medium">{review.patientName}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={config.color}>
                              <StatusIcon className={`h-3 w-3 mr-1 ${config.iconColor}`} />
                              {config.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 min-w-[120px]">
                              <Progress value={review.completenessScore} className="h-2 flex-1" />
                              <span className="text-xs font-medium w-8">{review.completenessScore}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {totalMissing > 0 ? (
                              <Badge variant="secondary" className="bg-amber-50 text-amber-700">
                                {totalMissing} item{totalMissing !== 1 ? "s" : ""}
                              </Badge>
                            ) : (
                              <span className="text-green-600 text-sm">Complete</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(review.createdAt)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedReview(review);
                                  setDetailOpen(true);
                                }}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {review.reviewStatus === "ready_to_approve" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-green-600 hover:text-green-700"
                                  onClick={() => {
                                    setSelectedReview(review);
                                    setApproveDialogOpen(true);
                                  }}
                                >
                                  <ThumbsUp className="h-4 w-4" />
                                </Button>
                              )}
                              {review.reviewStatus === "needs_work" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-purple-600 hover:text-purple-700"
                                  onClick={() => openReminderWithDefaults(review)}
                                >
                                  <Bell className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* === READY TO APPROVE TAB === */}
        <TabsContent value="ready" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Ready to Approve
              </CardTitle>
              <CardDescription>
                These interviews are complete with all required information and documents. Quick-approve or review details.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {reviews.filter((r) => r.reviewStatus === "ready_to_approve").length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <UserCheck className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No interviews ready for approval right now.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews
                    .filter((r) => r.reviewStatus === "ready_to_approve")
                    .map((review) => (
                      <div
                        key={review.id}
                        className="flex items-center justify-between p-4 border rounded-lg bg-green-50/50 hover:bg-green-50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <p className="font-semibold">{review.patientName}</p>
                            <p className="text-sm text-muted-foreground">
                              {review.completedSections.length} sections complete &middot; Score: {review.completenessScore}%
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedReview(review);
                              setDetailOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Review
                          </Button>
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => {
                              setSelectedReview(review);
                              setApproveDialogOpen(true);
                            }}
                          >
                            <ThumbsUp className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* === NEEDS WORK TAB === */}
        <TabsContent value="needs_work" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                Needs Work
              </CardTitle>
              <CardDescription>
                These interviews are missing information or documents. Send reminders to patients about what&apos;s needed.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {reviews.filter((r) => r.reviewStatus === "needs_work").length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileWarning className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No interviews currently need additional work.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews
                    .filter((r) => r.reviewStatus === "needs_work")
                    .map((review) => {
                      const patientReminders = reminders.filter(
                        (rem) => rem.reviewId === review.id && rem.status !== "resolved"
                      );
                      return (
                        <div
                          key={review.id}
                          className="p-4 border rounded-lg bg-amber-50/50"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4">
                              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center mt-0.5">
                                <AlertTriangle className="h-5 w-5 text-amber-600" />
                              </div>
                              <div>
                                <p className="font-semibold">{review.patientName}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Progress value={review.completenessScore} className="h-2 w-24" />
                                  <span className="text-xs text-muted-foreground">{review.completenessScore}%</span>
                                </div>
                                {/* Missing items summary */}
                                <div className="mt-2 space-y-1">
                                  {review.missingSections.length > 0 && (
                                    <p className="text-sm text-amber-700">
                                      <span className="font-medium">Missing sections:</span>{" "}
                                      {review.missingSections.map((s) => SECTION_LABELS[s] || s).join(", ")}
                                    </p>
                                  )}
                                  {review.missingDocuments.length > 0 && (
                                    <p className="text-sm text-amber-700">
                                      <span className="font-medium">Missing documents:</span>{" "}
                                      {review.missingDocuments.join(", ")}
                                    </p>
                                  )}
                                  {review.missingFields.length > 0 && (
                                    <p className="text-sm text-amber-700">
                                      <span className="font-medium">Missing fields:</span>{" "}
                                      {review.missingFields.join(", ")}
                                    </p>
                                  )}
                                </div>
                                {/* Active reminders for this patient */}
                                {patientReminders.length > 0 && (
                                  <div className="mt-2 flex items-center gap-1">
                                    <Bell className="h-3 w-3 text-purple-500" />
                                    <span className="text-xs text-purple-600">
                                      {patientReminders.length} active reminder{patientReminders.length !== 1 ? "s" : ""}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedReview(review);
                                  setDetailOpen(true);
                                }}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                Details
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                className="bg-purple-100 hover:bg-purple-200 text-purple-700"
                                onClick={() => openReminderWithDefaults(review)}
                              >
                                <Bell className="h-4 w-4 mr-1" />
                                Send Reminder
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* === REMINDERS TAB === */}
        <TabsContent value="reminders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-purple-600" />
                Patient Reminders
              </CardTitle>
              <CardDescription>
                Track all reminders sent to patients about missing information and follow-up actions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {reminders.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Bell className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No reminders have been sent yet.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Delivery</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Sent</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reminders.map((reminder) => {
                      const statusCfg = REMINDER_STATUS_CONFIG[reminder.status] || {
                        label: reminder.status,
                        color: "bg-gray-100 text-gray-800",
                      };
                      return (
                        <TableRow key={reminder.id}>
                          <TableCell className="font-medium">{reminder.patientName}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {reminder.reminderType.replace(/_/g, " ")}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate">{reminder.title}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm">
                              {reminder.deliveryMethod === "email" && <Mail className="h-3 w-3" />}
                              {reminder.deliveryMethod === "sms" && <MessageSquare className="h-3 w-3" />}
                              {reminder.deliveryMethod === "phone_call" && <Phone className="h-3 w-3" />}
                              <span className="capitalize">{reminder.deliveryMethod.replace(/_/g, " ")}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={statusCfg.color}>
                              {statusCfg.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(reminder.sentAt || reminder.createdAt)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              {reminder.status === "pending" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-blue-600"
                                  onClick={() => handleUpdateReminderStatus(reminder.id, "sent")}
                                >
                                  <Send className="h-4 w-4" />
                                </Button>
                              )}
                              {(reminder.status === "sent" || reminder.status === "delivered") && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-green-600"
                                  onClick={() => handleUpdateReminderStatus(reminder.id, "resolved")}
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* === DETAIL DIALOG === */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Interview Review — {selectedReview?.patientName}</DialogTitle>
            <DialogDescription>
              Full details of the patient interview and completeness status
            </DialogDescription>
          </DialogHeader>
          {selectedReview && (
            <div className="space-y-4">
              {/* Status + Score */}
              <div className="flex items-center gap-3">
                <Badge variant="outline" className={STATUS_CONFIG[selectedReview.reviewStatus].color}>
                  {STATUS_CONFIG[selectedReview.reviewStatus].label}
                </Badge>
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-sm text-muted-foreground">Completeness:</span>
                  <Progress value={selectedReview.completenessScore} className="h-3 flex-1" />
                  <span className="text-sm font-bold">{selectedReview.completenessScore}%</span>
                </div>
              </div>

              {/* Completed Sections */}
              <div>
                <h4 className="font-medium mb-2">Completed Sections</h4>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(SECTION_LABELS).map(([key, label]) => {
                    const completed = selectedReview.completedSections.includes(key);
                    return (
                      <div
                        key={key}
                        className={`flex items-center gap-2 p-2 rounded text-sm ${
                          completed ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                        }`}
                      >
                        {completed ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        {label}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Missing Items */}
              {(selectedReview.missingDocuments.length > 0 || selectedReview.missingFields.length > 0) && (
                <div>
                  <h4 className="font-medium mb-2">Missing Items</h4>
                  <div className="space-y-1">
                    {selectedReview.missingDocuments.map((d, i) => (
                      <div key={`doc-${i}`} className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 p-2 rounded">
                        <FileWarning className="h-4 w-4" />
                        Document: {d}
                      </div>
                    ))}
                    {selectedReview.missingFields.map((f, i) => (
                      <div key={`field-${i}`} className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 p-2 rounded">
                        <AlertTriangle className="h-4 w-4" />
                        Field: {f}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Review Notes */}
              {selectedReview.reviewNotes && (
                <div>
                  <h4 className="font-medium mb-1">Staff Notes</h4>
                  <p className="text-sm bg-gray-50 p-3 rounded">{selectedReview.reviewNotes}</p>
                </div>
              )}

              {/* Active Reminders for this patient */}
              {reminders.filter((r) => r.reviewId === selectedReview.id).length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Reminders Sent</h4>
                  <div className="space-y-2">
                    {reminders
                      .filter((r) => r.reviewId === selectedReview.id)
                      .map((rem) => (
                        <div key={rem.id} className="flex items-center justify-between p-2 border rounded text-sm">
                          <div>
                            <p className="font-medium">{rem.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {rem.deliveryMethod} &middot; {formatDate(rem.createdAt)}
                            </p>
                          </div>
                          <Badge variant="secondary" className={REMINDER_STATUS_CONFIG[rem.status]?.color || ""}>
                            {REMINDER_STATUS_CONFIG[rem.status]?.label || rem.status}
                          </Badge>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter className="flex gap-2">
            {selectedReview?.reviewStatus === "needs_work" && (
              <Button
                variant="secondary"
                onClick={() => {
                  setDetailOpen(false);
                  if (selectedReview) openReminderWithDefaults(selectedReview);
                }}
              >
                <Bell className="h-4 w-4 mr-1" />
                Send Reminder
              </Button>
            )}
            {(selectedReview?.reviewStatus === "ready_to_approve" ||
              selectedReview?.reviewStatus === "pending_review") && (
              <>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setDetailOpen(false);
                    setDenyDialogOpen(true);
                  }}
                >
                  <ThumbsDown className="h-4 w-4 mr-1" />
                  Deny
                </Button>
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    setDetailOpen(false);
                    setApproveDialogOpen(true);
                  }}
                >
                  <ThumbsUp className="h-4 w-4 mr-1" />
                  Approve
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* === APPROVE DIALOG === */}
      <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Interview — {selectedReview?.patientName}</DialogTitle>
            <DialogDescription>
              Confirm approval of this patient&apos;s interview for care eligibility.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Notes (optional)</label>
              <Textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Add any notes about this approval..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveDialogOpen(false)}>
              Cancel
            </Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={handleApprove}>
              <ThumbsUp className="h-4 w-4 mr-1" />
              Confirm Approval
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* === DENY DIALOG === */}
      <Dialog open={denyDialogOpen} onOpenChange={setDenyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deny Interview — {selectedReview?.patientName}</DialogTitle>
            <DialogDescription>
              Provide a reason for denying this patient&apos;s application.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Denial Reason</label>
              <Textarea
                value={denialReason}
                onChange={(e) => setDenialReason(e.target.value)}
                placeholder="Explain why this interview is being denied..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDenyDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeny} disabled={!denialReason.trim()}>
              <ThumbsDown className="h-4 w-4 mr-1" />
              Confirm Denial
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* === SEND REMINDER DIALOG === */}
      <Dialog open={reminderDialogOpen} onOpenChange={setReminderDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Send Reminder — {selectedReview?.patientName}</DialogTitle>
            <DialogDescription>
              Notify the patient about what information is still needed for their application.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Reminder Type</label>
                <Select
                  value={reminderForm.reminderType}
                  onValueChange={(v) => setReminderForm((prev) => ({ ...prev, reminderType: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="missing_document">Missing Document</SelectItem>
                    <SelectItem value="missing_information">Missing Information</SelectItem>
                    <SelectItem value="signature_needed">Signature Needed</SelectItem>
                    <SelectItem value="follow_up">Follow Up</SelectItem>
                    <SelectItem value="appointment">Appointment</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Delivery Method</label>
                <Select
                  value={reminderForm.deliveryMethod}
                  onValueChange={(v) => setReminderForm((prev) => ({ ...prev, deliveryMethod: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="portal">Portal</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="phone_call">Phone Call</SelectItem>
                    <SelectItem value="in_person">In Person</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Title</label>
              <Input
                value={reminderForm.title}
                onChange={(e) => setReminderForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Reminder title..."
              />
            </div>
            <div>
              <label className="text-sm font-medium">Message</label>
              <Textarea
                value={reminderForm.message}
                onChange={(e) => setReminderForm((prev) => ({ ...prev, message: e.target.value }))}
                placeholder="Message to the patient..."
                rows={6}
              />
            </div>
            {/* Missing items list */}
            <div>
              <label className="text-sm font-medium">Missing Items Checklist</label>
              <div className="mt-1 space-y-1">
                {reminderForm.missingItems.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm bg-amber-50 p-2 rounded">
                    <ChevronRight className="h-3 w-3 text-amber-500" />
                    <span className="flex-1">{item}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-red-400 hover:text-red-600"
                      onClick={() =>
                        setReminderForm((prev) => ({
                          ...prev,
                          missingItems: prev.missingItems.filter((_, idx) => idx !== i),
                        }))
                      }
                    >
                      <XCircle className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Input
                  value={reminderForm.newItem}
                  onChange={(e) => setReminderForm((prev) => ({ ...prev, newItem: e.target.value }))}
                  placeholder="Add another item..."
                  className="flex-1"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && reminderForm.newItem.trim()) {
                      e.preventDefault();
                      setReminderForm((prev) => ({
                        ...prev,
                        missingItems: [...prev.missingItems, prev.newItem.trim()],
                        newItem: "",
                      }));
                    }
                  }}
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!reminderForm.newItem.trim()}
                  onClick={() =>
                    setReminderForm((prev) => ({
                      ...prev,
                      missingItems: [...prev.missingItems, prev.newItem.trim()],
                      newItem: "",
                    }))
                  }
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Document Upload Link Section */}
            <div className="border rounded-lg p-3 bg-indigo-50/50">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium flex items-center gap-1.5">
                  <Link2 className="h-4 w-4 text-indigo-600" />
                  Remote Document Upload Link
                </label>
                {!uploadLink && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGenerateUploadLink}
                    disabled={generatingLink}
                    className="text-indigo-600 border-indigo-200 hover:bg-indigo-100"
                  >
                    {generatingLink ? (
                      <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                    ) : (
                      <Link2 className="h-3 w-3 mr-1" />
                    )}
                    Generate Link
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground mb-2">
                Generate a link the patient can use on their phone to scan and upload documents remotely. AI will validate image quality.
              </p>
              {uploadLink && (
                <div className="flex items-center gap-2 mt-2">
                  <Input
                    value={uploadLink}
                    readOnly
                    className="flex-1 text-xs bg-white font-mono"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyUploadLink}
                    className={linkCopied ? "text-green-600 border-green-200" : ""}
                  >
                    {linkCopied ? (
                      <CheckCircle className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                  >
                    <a href={uploadLink} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReminderDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSendReminder}
              disabled={!reminderForm.title.trim() || !reminderForm.message.trim()}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Send className="h-4 w-4 mr-1" />
              Send Reminder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
