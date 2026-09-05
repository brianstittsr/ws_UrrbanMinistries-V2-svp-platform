"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, AlertCircle, User, Building, Plus, ArrowRight } from "lucide-react";

interface Referral {
  id: string;
  patientName: string;
  provider: string;
  type: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  createdAt: string;
  lastUpdate: string;
}

const mockReferrals: Referral[] = [
  {
    id: "1",
    patientName: "Maria Rodriguez",
    provider: "WakeMed Dental Clinic",
    type: "Dental",
    status: "in_progress",
    createdAt: "2026-05-01",
    lastUpdate: "2026-05-05",
  },
  {
    id: "2",
    patientName: "John Smith",
    provider: "UNC Physical Therapy",
    type: "Physical Therapy",
    status: "pending",
    createdAt: "2026-05-06",
    lastUpdate: "2026-05-06",
  },
  {
    id: "3",
    patientName: "Ana Garcia",
    provider: "Duke Behavioral Health",
    type: "Mental Health",
    status: "completed",
    createdAt: "2026-04-28",
    lastUpdate: "2026-05-02",
  },
];

export default function ReferralTrackingPage() {
  const [referrals, setReferrals] = useState<Referral[]>(mockReferrals);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newReferral, setNewReferral] = useState({
    patientName: "",
    provider: "",
    type: "",
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case "failed":
        return <Badge className="bg-red-100 text-red-800">Failed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "in_progress":
        return <Clock className="h-5 w-5 text-blue-600" />;
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case "failed":
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return null;
    }
  };

  const handleCreateReferral = () => {
    if (newReferral.patientName && newReferral.provider && newReferral.type) {
      const referral: Referral = {
        id: (referrals.length + 1).toString(),
        patientName: newReferral.patientName,
        provider: newReferral.provider,
        type: newReferral.type,
        status: "pending",
        createdAt: new Date().toISOString().split('T')[0],
        lastUpdate: new Date().toISOString().split('T')[0],
      };
      setReferrals([referral, ...referrals]);
      setNewReferral({ patientName: "", provider: "", type: "" });
      setShowCreateForm(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <Badge className="bg-blue-600 text-white mb-4">Referral Tracking Demo</Badge>
              <h1 className="text-3xl font-bold text-gray-900">Referral Tracking</h1>
              <p className="text-gray-600 mt-2">Closed-loop referral management with automated follow-up</p>
            </div>
            <Button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Referral
            </Button>
          </div>

          {/* Create Referral Form */}
          {showCreateForm && (
            <Card className="mb-8 border-2 border-blue-200">
              <CardHeader>
                <CardTitle>Create New Referral</CardTitle>
                <CardDescription>Enter referral details below</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="patientName">Patient Name *</Label>
                    <Input
                      id="patientName"
                      value={newReferral.patientName}
                      onChange={(e) => setNewReferral({ ...newReferral, patientName: e.target.value })}
                      placeholder="Enter patient name"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="provider">Provider *</Label>
                    <Input
                      id="provider"
                      value={newReferral.provider}
                      onChange={(e) => setNewReferral({ ...newReferral, provider: e.target.value })}
                      placeholder="Enter provider name"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">Referral Type *</Label>
                    <Select
                      value={newReferral.type}
                      onValueChange={(value) => setNewReferral({ ...newReferral, type: value })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dental">Dental</SelectItem>
                        <SelectItem value="physical_therapy">Physical Therapy</SelectItem>
                        <SelectItem value="mental_health">Mental Health</SelectItem>
                        <SelectItem value="specialist">Specialist</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    onClick={handleCreateReferral}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Create Referral
                  </Button>
                  <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Referrals</p>
                    <p className="text-3xl font-bold text-gray-900">{referrals.length}</p>
                  </div>
                  <Building className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Pending</p>
                    <p className="text-3xl font-bold text-yellow-600">
                      {referrals.filter((r) => r.status === "pending").length}
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">In Progress</p>
                    <p className="text-3xl font-bold text-blue-600">
                      {referrals.filter((r) => r.status === "in_progress").length}
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Completed</p>
                    <p className="text-3xl font-bold text-green-600">
                      {referrals.filter((r) => r.status === "completed").length}
                    </p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Referrals Table */}
          <Card>
            <CardHeader>
              <CardTitle>Active Referrals</CardTitle>
              <CardDescription>Track referral status and follow-up</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {referrals.map((referral) => (
                  <div
                    key={referral.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{referral.patientName}</p>
                        <p className="text-sm text-gray-600">{referral.provider}</p>
                        <p className="text-xs text-gray-500">{referral.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="flex items-center gap-2 mb-1">
                          {getStatusIcon(referral.status)}
                          {getStatusBadge(referral.status)}
                        </div>
                        <p className="text-xs text-gray-500">
                          Updated: {referral.lastUpdate}
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        View Details
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
