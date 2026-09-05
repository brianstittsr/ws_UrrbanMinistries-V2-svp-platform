"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, Send, Clock, CheckCircle, Mail, Phone, FileText, Plus, Filter } from "lucide-react";

interface Message {
  id: string;
  recipient: string;
  subject: string;
  type: "email" | "sms";
  status: "sent" | "delivered" | "failed";
  sentAt: string;
  template?: string;
}

interface Template {
  id: string;
  name: string;
  subject: string;
  type: "email" | "sms";
  category: "reminder" | "appointment" | "welcome" | "follow_up";
}

const mockMessages: Message[] = [
  {
    id: "1",
    recipient: "maria.rodriguez@email.com",
    subject: "Appointment Reminder",
    type: "email",
    status: "delivered",
    sentAt: "2026-05-08 10:30 AM",
    template: "Appointment Reminder",
  },
  {
    id: "2",
    recipient: "+1 (919) 555-0123",
    subject: "Renewal Reminder",
    type: "sms",
    status: "sent",
    sentAt: "2026-05-08 09:15 AM",
    template: "Renewal Reminder",
  },
  {
    id: "3",
    recipient: "john.smith@email.com",
    subject: "Document Required",
    type: "email",
    status: "delivered",
    sentAt: "2026-05-07 14:45 PM",
    template: "Document Request",
  },
];

const mockTemplates: Template[] = [
  {
    id: "1",
    name: "Appointment Reminder",
    subject: "Upcoming Appointment Reminder",
    type: "email",
    category: "appointment",
  },
  {
    id: "2",
    name: "Renewal Reminder",
    subject: "Your Renewal is Due Soon",
    type: "email",
    category: "reminder",
  },
  {
    id: "3",
    name: "Welcome Message",
    subject: "Welcome to Urban Ministries",
    type: "email",
    category: "welcome",
  },
  {
    id: "4",
    name: "Document Request",
    subject: "Additional Documentation Required",
    type: "email",
    category: "follow_up",
  },
];

export default function CommunicationsPage() {
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [templates, setTemplates] = useState<Template[]>(mockTemplates);
  const [showComposeForm, setShowComposeForm] = useState(false);
  const [composeForm, setComposeForm] = useState({
    recipient: "",
    subject: "",
    content: "",
    type: "email" as "email" | "sms",
    templateId: "",
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return <Badge className="bg-green-100 text-green-800">Delivered</Badge>;
      case "sent":
        return <Badge className="bg-blue-100 text-blue-800">Sent</Badge>;
      case "failed":
        return <Badge className="bg-red-100 text-red-800">Failed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    return type === "email" ? (
      <Mail className="h-4 w-4" />
    ) : (
      <Phone className="h-4 w-4" />
    );
  };

  const handleSendMessage = () => {
    if (composeForm.recipient && composeForm.subject && composeForm.content) {
      const newMessage: Message = {
        id: (messages.length + 1).toString(),
        recipient: composeForm.recipient,
        subject: composeForm.subject,
        type: composeForm.type,
        status: "sent",
        sentAt: new Date().toLocaleString(),
        template: templates.find((t) => t.id === composeForm.templateId)?.name,
      };
      setMessages([newMessage, ...messages]);
      setComposeForm({
        recipient: "",
        subject: "",
        content: "",
        type: "email",
        templateId: "",
      });
      setShowComposeForm(false);
    }
  };

  const loadTemplate = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      setComposeForm({
        ...composeForm,
        subject: template.subject,
        type: template.type,
        templateId: templateId,
        content: `Dear {{firstName}},\n\n${template.subject}\n\nBest regards,\nUrban Ministries Team`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <Badge className="bg-purple-600 text-white mb-4">Client Communications Demo</Badge>
              <h1 className="text-3xl font-bold text-gray-900">Client Communications</h1>
              <p className="text-gray-600 mt-2">Automated reminders, appointment confirmations, and messaging</p>
            </div>
            <Button
              onClick={() => setShowComposeForm(!showComposeForm)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Compose Message
            </Button>
          </div>

          {/* Compose Form */}
          {showComposeForm && (
            <Card className="mb-8 border-2 border-purple-200">
              <CardHeader>
                <CardTitle>Compose New Message</CardTitle>
                <CardDescription>Create and send a new message to clients</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="type">Message Type</Label>
                      <Select
                        value={composeForm.type}
                        onValueChange={(value: "email" | "sms") => setComposeForm({ ...composeForm, type: value })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="sms">SMS</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="template">Template (Optional)</Label>
                      <Select value={composeForm.templateId} onValueChange={loadTemplate}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select template" />
                        </SelectTrigger>
                        <SelectContent>
                          {templates.map((template) => (
                            <SelectItem key={template.id} value={template.id}>
                              {template.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="recipient">Recipient *</Label>
                    <Input
                      id="recipient"
                      value={composeForm.recipient}
                      onChange={(e) => setComposeForm({ ...composeForm, recipient: e.target.value })}
                      placeholder="email@example.com or phone number"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="subject">Subject *</Label>
                    <Input
                      id="subject"
                      value={composeForm.subject}
                      onChange={(e) => setComposeForm({ ...composeForm, subject: e.target.value })}
                      placeholder="Message subject"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="content">Message Content *</Label>
                    <Textarea
                      id="content"
                      value={composeForm.content}
                      onChange={(e) => setComposeForm({ ...composeForm, content: e.target.value })}
                      placeholder="Enter your message..."
                      rows={6}
                      className="mt-1"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Use {"{{firstName}}"}, {"{{lastName}}"}, {"{{appointmentDate}}"} for personalization
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSendMessage}
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Send Message
                    </Button>
                    <Button variant="outline" onClick={() => setShowComposeForm(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Main Content */}
          <Tabs defaultValue="messages" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="messages">Messages</TabsTrigger>
              <TabsTrigger value="templates">Templates</TabsTrigger>
            </TabsList>

            {/* Messages Tab */}
            <TabsContent value="messages" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Message History</CardTitle>
                      <CardDescription>View sent messages and their delivery status</CardDescription>
                    </div>
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-2" />
                      Filter
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                            {getTypeIcon(message.type)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{message.subject}</p>
                            <p className="text-sm text-gray-600">{message.recipient}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-gray-500">{message.sentAt}</span>
                              {message.template && (
                                <Badge variant="outline" className="text-xs">
                                  {message.template}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          {getStatusBadge(message.status)}
                          <Button variant="outline" size="sm">
                            Resend
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Templates Tab */}
            <TabsContent value="templates" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Message Templates</CardTitle>
                      <CardDescription>Reusable templates for common communications</CardDescription>
                    </div>
                    <Button variant="outline" size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      New Template
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {templates.map((template) => (
                      <Card key={template.id} className="border hover:border-purple-300 transition-colors">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <FileText className="h-5 w-5 text-purple-600" />
                              <CardTitle className="text-lg">{template.name}</CardTitle>
                            </div>
                            <Badge variant="outline">{template.type}</Badge>
                          </div>
                          <CardDescription>{template.subject}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1"
                              onClick={() => {
                                loadTemplate(template.id);
                                setShowComposeForm(true);
                              }}
                            >
                              Use Template
                            </Button>
                            <Button variant="outline" size="sm">
                              Edit
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
