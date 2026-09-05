"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Users, CheckSquare, MessageSquare, ArrowRight, TrendingUp, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function UrbanMinistriesAdminPage() {
  const stats = [
    {
      title: "Total Patients",
      value: "917",
      change: "+12%",
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Active Referrals",
      value: "156",
      change: "+8%",
      icon: CheckSquare,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Messages Sent",
      value: "2,341",
      change: "+23%",
      icon: MessageSquare,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Kiosk Sessions",
      value: "48",
      change: "+5%",
      icon: Heart,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
  ];

  const recentActivity = [
    {
      id: 1,
      type: "referral",
      description: "New referral created for Maria Rodriguez",
      time: "2 minutes ago",
      status: "pending",
    },
    {
      id: 2,
      type: "message",
      description: "Appointment reminder sent to John Smith",
      time: "15 minutes ago",
      status: "delivered",
    },
    {
      id: 3,
      type: "kiosk",
      description: "Kiosk intake session completed",
      time: "1 hour ago",
      status: "completed",
    },
    {
      id: 4,
      type: "referral",
      description: "Referral status updated: Ana Garcia",
      time: "2 hours ago",
      status: "completed",
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "delivered":
        return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Heart className="h-8 w-8 text-green-600" />
          <h1 className="text-3xl font-bold text-gray-900">Urban Ministries</h1>
          <Badge className="bg-green-600 text-white">NEW</Badge>
        </div>
        <p className="text-gray-600">
          Manage patient intake, referral tracking, and client communications for Open Door Clinic
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">
                    <TrendingUp className="h-3 w-3 inline mr-1" />
                    {stat.change}
                  </p>
                </div>
                <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Access Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-2 hover:border-green-500 transition-colors cursor-pointer">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-green-600" />
              </div>
              <CardTitle className="text-xl">Kiosk Intake</CardTitle>
            </div>
            <CardDescription>
              Manage patient intake sessions and form submissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">48</p>
                <p className="text-sm text-gray-600">Sessions today</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/portal/admin/urban-ministries/kiosk-intake">
                  Manage <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-blue-500 transition-colors cursor-pointer">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <CheckSquare className="h-5 w-5 text-blue-600" />
              </div>
              <CardTitle className="text-xl">Referral Tracking</CardTitle>
            </div>
            <CardDescription>
              Track and manage patient referrals to external providers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">156</p>
                <p className="text-sm text-gray-600">Active referrals</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/portal/admin/urban-ministries/referrals">
                  Track <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 hover:border-purple-500 transition-colors cursor-pointer">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-purple-600" />
              </div>
              <CardTitle className="text-xl">Communications</CardTitle>
            </div>
            <CardDescription>
              Manage message templates and client communications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">2,341</p>
                <p className="text-sm text-gray-600">Messages sent</p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/portal/admin/urban-ministries/communications">
                  Manage <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest updates across Urban Ministries workflows</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center">
                    {getStatusIcon(activity.status)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{activity.description}</p>
                    <p className="text-sm text-gray-600">{activity.time}</p>
                  </div>
                </div>
                <Badge variant="outline" className="capitalize">
                  {activity.type}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Public Links */}
      <Card>
        <CardHeader>
          <CardTitle>Public Access Links</CardTitle>
          <CardDescription>Direct links to public-facing Urban Ministries features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/kiosk-intake">
                <Users className="h-4 w-4 mr-2" />
                Kiosk Intake
                <ArrowRight className="h-4 w-4 ml-auto" />
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/referral-tracking">
                <CheckSquare className="h-4 w-4 mr-2" />
                Referral Tracking
                <ArrowRight className="h-4 w-4 ml-auto" />
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/communications">
                <MessageSquare className="h-4 w-4 mr-2" />
                Communications
                <ArrowRight className="h-4 w-4 ml-auto" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
