import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, MessageSquare, Users, CheckCircle, Clock, Shield } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <Badge className="bg-green-600 text-white px-4 py-2 text-sm">
            Urban Ministries Automation Platform
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
            Renewing Lives.<br />Restoring Hope.
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Transforming how we serve Wake County's uninsured adults through automated intake, referral tracking, and client communications.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white px-8 py-6 text-lg">
              <Link href="/kiosk-intake">Start Kiosk Intake</Link>
            </Button>
            <Button size="lg" variant="outline" className="px-8 py-6 text-lg">
              <Link href="/referral-tracking">Track Referrals</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
            Our Core Features
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Kiosk Intake */}
            <Card className="border-2 hover:border-green-500 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="text-xl">Kiosk Intake</CardTitle>
                <CardDescription>
                  Multi-modal patient intake with English, Spanish, pictures, and voice support
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>English & Spanish support</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Picture-based navigation</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Voice input/output</span>
                </div>
                <Button variant="outline" className="w-full mt-4" asChild>
                  <Link href="/kiosk-intake">Try Kiosk Intake</Link>
                </Button>
              </CardContent>
            </Card>

            {/* Referral Tracking */}
            <Card className="border-2 hover:border-green-500 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <CheckCircle className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-xl">Referral Tracking</CardTitle>
                <CardDescription>
                  Closed-loop referral management with automated follow-up and status tracking
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="h-4 w-4 text-blue-600" />
                  <span>Real-time status updates</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="h-4 w-4 text-blue-600" />
                  <span>Automated follow-up alerts</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="h-4 w-4 text-blue-600" />
                  <span>Provider network integration</span>
                </div>
                <Button variant="outline" className="w-full mt-4" asChild>
                  <Link href="/referral-tracking">Track Referrals</Link>
                </Button>
              </CardContent>
            </Card>

            {/* Client Communications */}
            <Card className="border-2 hover:border-green-500 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <MessageSquare className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="text-xl">Client Communications</CardTitle>
                <CardDescription>
                  Automated reminders, appointment confirmations, and personalized messaging
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="h-4 w-4 text-purple-600" />
                  <span>Automated renewal reminders</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="h-4 w-4 text-purple-600" />
                  <span>Appointment confirmations</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="h-4 w-4 text-purple-600" />
                  <span>Message templates</span>
                </div>
                <Button variant="outline" className="w-full mt-4" asChild>
                  <Link href="/communications">Send Messages</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section className="container mx-auto px-4 py-16 bg-green-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
            Our Impact
          </h2>
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-green-600 mb-2">917</div>
              <div className="text-gray-600">Patients Served</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600 mb-2">90%</div>
              <div className="text-gray-600">Non-English Speakers</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600 mb-2">63</div>
              <div className="text-gray-600">Free Clinics Network</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600 mb-2">40+</div>
              <div className="text-gray-600">Years of Service</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl font-bold text-gray-900">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-gray-600">
            Access our kiosk intake system, track referrals, and manage client communications—all in one platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white px-8 py-6 text-lg">
              <Link href="/kiosk-intake">Start Now</Link>
            </Button>
            <Button size="lg" variant="outline" className="px-8 py-6 text-lg">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
