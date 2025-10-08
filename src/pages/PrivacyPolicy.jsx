import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shield, Eye, Lock, Users, Globe } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function PrivacyPolicy() {
  return (
    <div className="p-6 md:p-8 min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link to={createPageUrl("AccountSettings")}>
            <Button variant="ghost" size="sm" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Account Settings
            </Button>
          </Link>
        </div>

        <div className="text-center mb-8">
          <Shield className="w-12 h-12 mx-auto text-blue-600 mb-4" />
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Privacy Policy</h1>
          <p className="text-slate-600">Effective Date: January 1, 2025</p>
          <p className="text-slate-600 text-sm mt-2">Last Updated: January 1, 2025</p>
        </div>

        {/* Introduction */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <Eye className="w-5 h-5 text-blue-600" />
              Introduction
            </CardTitle>
          </CardHeader>
          <CardContent className="prose prose-slate max-w-none">
            <p className="text-slate-700 leading-relaxed">
              Acreonix ("we," "our," or "us") is committed to protecting your privacy and ensuring the security of your personal information. 
              This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our property management platform.
            </p>
            <p className="text-slate-700 leading-relaxed">
              We comply with the General Data Protection Regulation (GDPR), California Consumer Privacy Act (CCPA), and other applicable data protection laws. 
              By using Acreonix, you consent to the practices described in this policy.
            </p>
          </CardContent>
        </Card>

        {/* Data Collection */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <Users className="w-5 h-5 text-green-600" />
              Information We Collect
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold text-slate-800 mb-2">Personal Information</h3>
              <ul className="list-disc list-inside text-slate-700 space-y-1 ml-4">
                <li>Name, email address, and contact information</li>
                <li>Business information (company name, address, license numbers)</li>
                <li>Profile pictures and user-generated content</li>
                <li>Payment information (processed securely by third-party providers)</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 mb-2">Property and Tenant Data</h3>
              <ul className="list-disc list-inside text-slate-700 space-y-1 ml-4">
                <li>Property details (addresses, descriptions, financial information)</li>
                <li>Tenant information (names, contact details, lease agreements)</li>
                <li>Financial records (transactions, rent payments, expenses)</li>
                <li>Maintenance requests and property documentation</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 mb-2">Usage and Technical Data</h3>
              <ul className="list-disc list-inside text-slate-700 space-y-1 ml-4">
                <li>IP addresses, browser type, and device information</li>
                <li>Usage patterns, feature interactions, and session data</li>
                <li>Error logs and performance metrics</li>
                <li>Cookies and similar tracking technologies</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* How We Use Data */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <Lock className="w-5 h-5 text-purple-600" />
              How We Use Your Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">Service Provision</h3>
                <ul className="list-disc list-inside text-slate-700 space-y-1 text-sm ml-4">
                  <li>Provide and maintain the Acreonix platform</li>
                  <li>Process transactions and payments</li>
                  <li>Generate reports and analytics</li>
                  <li>Enable communication between users</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">Legal Basis (GDPR)</h3>
                <ul className="list-disc list-inside text-slate-700 space-y-1 text-sm ml-4">
                  <li><strong>Contract:</strong> To fulfill our service agreement</li>
                  <li><strong>Legitimate Interest:</strong> Platform improvement and security</li>
                  <li><strong>Consent:</strong> Marketing communications (opt-in)</li>
                  <li><strong>Legal Obligation:</strong> Compliance with laws</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Sharing */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <Globe className="w-5 h-5 text-orange-600" />
              Data Sharing and Third Parties
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-slate-700">We do not sell your personal information. We may share data in the following circumstances:</p>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">Service Providers</h3>
                <ul className="list-disc list-inside text-slate-700 space-y-1 text-sm ml-4">
                  <li>Cloud hosting providers (AWS, Google Cloud)</li>
                  <li>Payment processors (Stripe, PayPal)</li>
                  <li>Email service providers</li>
                  <li>Calendar integration services (Google, Microsoft)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">Legal Requirements</h3>
                <ul className="list-disc list-inside text-slate-700 space-y-1 text-sm ml-4">
                  <li>Court orders and legal processes</li>
                  <li>Government investigations</li>
                  <li>Protection of rights and safety</li>
                  <li>Business transfers (mergers, acquisitions)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Your Rights */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-800">Your Rights Under GDPR and Other Laws</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <h4 className="font-semibold text-slate-800">Access</h4>
                    <p className="text-sm text-slate-600">Request a copy of your personal data we hold</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <h4 className="font-semibold text-slate-800">Rectification</h4>
                    <p className="text-sm text-slate-600">Correct inaccurate or incomplete information</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <h4 className="font-semibold text-slate-800">Erasure</h4>
                    <p className="text-sm text-slate-600">Request deletion of your personal data</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <h4 className="font-semibold text-slate-800">Portability</h4>
                    <p className="text-sm text-slate-600">Export your data in a structured format</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <h4 className="font-semibold text-slate-800">Restriction</h4>
                    <p className="text-sm text-slate-600">Limit how we process your information</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-teal-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <h4 className="font-semibold text-slate-800">Objection</h4>
                    <p className="text-sm text-slate-600">Object to processing based on legitimate interests</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-slate-700">
                <strong>To exercise these rights:</strong> Contact us at <a href="mailto:privacy@acreonix.com" className="text-blue-600 hover:underline">privacy@acreonix.com</a> or use the account settings in your dashboard. 
                We will respond within 30 days as required by GDPR.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-800">Data Security</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">Technical Measures</h3>
                <ul className="list-disc list-inside text-slate-700 space-y-1 text-sm ml-4">
                  <li>End-to-end encryption in transit and at rest</li>
                  <li>Regular security audits and penetration testing</li>
                  <li>Multi-factor authentication</li>
                  <li>Access controls and role-based permissions</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">Organizational Measures</h3>
                <ul className="list-disc list-inside text-slate-700 space-y-1 text-sm ml-4">
                  <li>Employee training on data protection</li>
                  <li>Data processing agreements with vendors</li>
                  <li>Incident response procedures</li>
                  <li>Regular backup and disaster recovery testing</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cookies */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-800">Cookies and Tracking</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-slate-700">We use cookies and similar technologies to enhance your experience:</p>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-slate-800 mb-2">Essential</h4>
                  <p className="text-sm text-slate-600">Required for basic functionality (login, security)</p>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-slate-800 mb-2">Performance</h4>
                  <p className="text-sm text-slate-600">Help us understand how you use our platform</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-semibold text-slate-800 mb-2">Preferences</h4>
                  <p className="text-sm text-slate-600">Remember your settings and customizations</p>
                </div>
              </div>
              <p className="text-sm text-slate-600">You can control cookie settings in your browser preferences.</p>
            </div>
          </CardContent>
        </Card>

        {/* International Transfers */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-800">International Data Transfers</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-700 mb-4">
              Your data may be processed in countries outside your residence. We ensure adequate protection through:
            </p>
            <ul className="list-disc list-inside text-slate-700 space-y-1 ml-4">
              <li>Standard Contractual Clauses approved by the European Commission</li>
              <li>Adequacy decisions for certain countries</li>
              <li>Binding Corporate Rules for international transfers</li>
              <li>Your explicit consent where required</li>
            </ul>
          </CardContent>
        </Card>

        {/* Data Retention */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-800">Data Retention</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-slate-700">We retain your information only as long as necessary:</p>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-slate-800 mb-2">Account Data</h3>
                  <p className="text-sm text-slate-600">Until account deletion + 30 days for recovery</p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 mb-2">Financial Records</h3>
                  <p className="text-sm text-slate-600">7 years for tax and legal compliance</p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 mb-2">Usage Logs</h3>
                  <p className="text-sm text-slate-600">12 months for security and performance analysis</p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 mb-2">Marketing Data</h3>
                  <p className="text-sm text-slate-600">Until you withdraw consent</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-800">Contact Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">Data Controller</h3>
                <p className="text-slate-700">Acreonix Ltd.</p>
                <p className="text-slate-700">123 Business Street</p>
                <p className="text-slate-700">London, UK</p>
                <p className="text-slate-700 mt-2">
                  Email: <a href="mailto:privacy@acreonix.com" className="text-blue-600 hover:underline">privacy@acreonix.com</a>
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-2">Data Protection Officer</h3>
                <p className="text-slate-700">
                  Email: <a href="mailto:dpo@acreonix.com" className="text-blue-600 hover:underline">dpo@acreonix.com</a>
                </p>
                <p className="text-slate-700 mt-4">
                  <strong>Supervisory Authority:</strong><br />
                  Information Commissioner's Office (ICO)<br />
                  <a href="https://ico.org.uk" className="text-blue-600 hover:underline">ico.org.uk</a>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Updates */}
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-800">Policy Updates</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-700">
              We may update this Privacy Policy periodically to reflect changes in our practices or legal requirements. 
              We will notify you of significant changes via email or prominent notice in the application at least 30 days before they take effect.
            </p>
            <p className="text-slate-700 mt-4">
              Your continued use of Acreonix after the effective date constitutes acceptance of the updated policy.
            </p>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center py-8">
          <p className="text-slate-500 text-sm">
            This Privacy Policy was last updated on January 1, 2025
          </p>
          <Link to={createPageUrl("AccountSettings")} className="inline-flex items-center gap-2 mt-4">
            <Button variant="outline" className="bg-white">
              <ArrowLeft className="w-4 h-4" />
              Return to Account Settings
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}