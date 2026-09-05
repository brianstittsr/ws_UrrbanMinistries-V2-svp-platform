# Kiosk Interview System - Admin Guide

## Table of Contents
1. [System Overview](#system-overview)
2. [Dashboard Navigation](#dashboard-navigation)
3. [Application Management](#application-management)
4. [Document Review](#document-review)
5. [Template Management](#template-management)
6. [Patient Reminders](#patient-reminders)
7. [Reports and Analytics](#reports-and-analytics)
8. [Troubleshooting](#troubleshooting)

## System Overview

### Purpose
The Kiosk Admin System provides clinical staff with tools to manage patient applications, review documents, determine eligibility, and generate completed forms.

### Access Requirements
- **Staff Account** - Valid clinic login credentials
- **Permissions** - Assigned role (Admin, Clinical Staff, Front Desk)
- **Training** - Complete system training before use
- **Browser** - Chrome, Firefox, Safari, or Edge

### Key Features
- **Application Triage** - Review and approve/deny applications
- **Document Analysis** - AI-powered document processing
- **Form Generation** - Automatic PDF form creation
- **Template Management** - Configure form templates
- **Patient Communication** - Send reminders and follow-ups

## Dashboard Navigation

### Main Dashboard
Access via: `/portal/admin/urban-ministries/kiosk`

#### Navigation Elements:
- **Sidebar Menu** - Quick access to all sections
- **Search Bar** - Find patients by name or ID
- **Status Filters** - Filter by application status
- **Date Range** - Filter by submission date
- **Refresh Button** - Update data manually

#### Quick Stats Cards:
- **Ready to Approve** - Complete applications
- **Needs Work** - Incomplete applications
- **Pending Review** - Awaiting staff review
- **Approved** - Approved applications
- **Denied** - Denied applications
- **Active Reminders** - Outstanding patient reminders

### Section Tabs
1. **Triage Overview** - All applications in one view
2. **Ready to Approve** - Applications ready for approval
3. **Needs Work** - Applications requiring attention
4. **Form Templates** - Template management
5. **Document Reviews** - AI analysis results
6. **Patient Reminders** - Follow-up management

## Application Management

### Application Review Process

#### Step 1: Locate Application
1. **Search** - Enter patient name or application ID
2. **Filter** - Use status, date, or section filters
3. **Sort** - Order by date, name, or status
4. **Select** - Click application to view details

#### Step 2: Review Application Details
- **Patient Information** - Demographics and contact details
- **Interview Progress** - Completed sections and questions
- **Missing Items** - Sections, documents, or fields needed
- **Completeness Score** - Percentage of required information
- **Eligibility Score** - AI-determined eligibility likelihood

#### Step 3: Document Review
- **Uploaded Documents** - View all patient-uploaded documents
- **AI Analysis** - Review AI extraction results
- **Confidence Scores** - Check data extraction quality
- **Discrepancies** - Review flagged inconsistencies
- **Manual Verification** - Confirm or correct AI findings

#### Step 4: Take Action
- **Approve** - Approve complete applications
- **Request More Info** - Send reminders for missing items
- **Deny** - Deny with specific reason
- **Save for Later** - Return to review later

### Application Statuses

#### Ready to Approve
- **Criteria** - All sections complete, documents uploaded
- **Action** - Quick approve or detailed review
- **Processing** - Generate forms and update records

#### Needs Work
- **Criteria** - Missing sections, documents, or fields
- **Action** - Send reminders or mark for follow-up
- **Tracking** - Monitor response to reminders

#### Pending Review
- **Criteria** - New applications awaiting staff review
- **Action** - Review and categorize
- **Priority** - Review in order received

#### Approved
- **Criteria** - Approved by staff
- **Action** - Generate forms, update records
- **Follow-up** - Schedule appointments as needed

#### Denied
- **Criteria** - Denied by staff
- **Action** - Record denial reason
- **Follow-up** - Provide alternative resources

## Document Review

### AI Document Analysis

#### Document Types Processed
- **Photo ID** - Driver's license, state ID, passport
- **Insurance Cards** - Medicaid, private insurance
- **Income Documents** - Pay stubs, tax returns, benefit letters
- **Residency Proof** - Utility bills, lease agreements
- **Social Security Cards** - Front and back

#### Analysis Results
- **Document Type** - Automatic classification
- **Extracted Data** - Key information extracted
- **Confidence Score** - Accuracy percentage (0-100%)
- **Discrepancies** - Flagged inconsistencies
- **Quality Assessment** - Image quality evaluation

#### Review Actions
- **Accept** - Confirm AI extraction is correct
- **Correct** - Fix extracted data manually
- **Reject** - Mark document as unusable
- **Request New** - Ask patient to re-upload

### Quality Standards

#### Acceptable Documents
- **Clear Text** - All text readable
- **Complete Document** - Full document visible
- **Current Date** - Not expired (for IDs, insurance)
- **Valid Format** - PDF, JPG, PNG, or WebP
- **File Size** - Under 10MB

#### Problem Documents
- **Blurry Images** - Text not readable
- **Partial Views** - Document cut off
- **Glare/Reflections** - Light obscuring text
- **Expired Documents** - Outdated IDs or insurance
- **Wrong Document** - Incorrect document type

## Template Management

### Template Overview
Access via: Templates tab in admin dashboard

#### Template Categories
- **Required Templates** - Always generated (5 templates)
- **Optional Templates** - Generated based on conditions (10 templates)
- **Custom Templates** - Clinic-specific forms

#### Template Details
- **Name** - Descriptive template name
- **Description** - Template purpose and usage
- **Page Count** - Number of pages in template
- **Field Mappings** - PDF field to data connections
- **Trigger Conditions** - When to include template
- **Status** - Active or inactive

### Field Mapping Editor

#### Mapping Process
1. **Select Template** - Choose template to edit
2. **View PDF** - See template layout
3. **Add Mappings** - Connect PDF fields to data
4. **Test Mapping** - Preview with sample data
5. **Save Changes** - Update template configuration

#### Field Types
- **Text Fields** - Names, addresses, descriptions
- **Date Fields** - Birth dates, application dates
- **Number Fields** - Income amounts, household size
- **Boolean Fields** - Yes/no, true/false values
- **Signature Fields** - Digital signature placement

#### Data Sources
- **Demographics** - Patient name, DOB, contact info
- **Income Info** - Employment, income details
- **Household Info** - Family composition
- **Housing Info** - Residential details
- **System Fields** - Dates, signatures, checkboxes

### Template Operations

#### Create New Template
1. **Upload PDF** - Add new template file
2. **Configure Settings** - Name, description, category
3. **Map Fields** - Connect PDF fields to data
4. **Set Conditions** - Define when to use
5. **Test Template** - Verify with sample data
6. **Activate** - Make template available

#### Edit Existing Template
1. **Select Template** - Choose from template list
2. **Modify Settings** - Update name, description
3. **Adjust Mappings** - Add or remove field connections
4. **Update Conditions** - Change trigger logic
5. **Save Changes** - Update template configuration

#### Delete Template
1. **Select Template** - Choose template to remove
2. **Confirm Deletion** - Verify template removal
3. **Check Usage** - Ensure no applications depend on template
4. **Delete** - Remove template permanently

## Patient Reminders

### Reminder Types

#### Missing Documents
- **Purpose** - Request required documents
- **Triggers** - Incomplete document uploads
- **Delivery** - Email, SMS, or portal notification
- **Content** - Specific documents needed

#### Missing Information
- **Purpose** - Request incomplete interview answers
- **Triggers** - Incomplete sections or fields
- **Delivery** - Email, SMS, or portal notification
- **Content** - Specific questions to complete

#### Follow-up Actions
- **Purpose** - Schedule appointments or next steps
- **Triggers** - Approved applications
- **Delivery** - Email, SMS, or portal notification
- **Content** - Appointment scheduling information

### Reminder Management

#### Create Reminder
1. **Select Patient** - Choose from application list
2. **Choose Type** - Document, information, or follow-up
3. **Customize Message** - Edit template content
4. **Set Delivery** - Choose communication method
5. **Schedule** - Send immediately or schedule later
6. **Send** - Deliver reminder to patient

#### Reminder Templates
- **Standard Templates** - Pre-written message templates
- **Custom Messages** - Personalized content
- **Bilingual Support** - English and Spanish versions
- **Merge Fields** - Patient-specific information

#### Tracking Responses
- **Delivery Status** - Sent, delivered, opened
- **Patient Actions** - Document uploads, information updates
- **Response Times** - How quickly patients respond
- **Resolution** - Mark reminders as resolved

### Communication Methods

#### Email Reminders
- **Template-Based** - Use standard email templates
- **Personalized** - Include patient-specific details
- **Attachments** - Include instructions or forms
- **Tracking** - Monitor open and click rates

#### SMS Reminders
- **Text Messages** - Short, direct messages
- **Links** - Include direct links to upload portal
- **Opt-Out** - Respect unsubscribe requests
- **Character Limits** - Keep messages concise

#### Portal Notifications
- **In-App Messages** - Appear in patient portal
- **Persistent** - Remain until acknowledged
- **Actionable** - Include direct action buttons
- **Real-Time** - Appear immediately when sent

## Reports and Analytics

### Application Statistics

#### Volume Metrics
- **Daily Applications** - New applications per day
- **Weekly Trends** - Application patterns over time
- **Monthly Reports** - Monthly application summaries
- **Yearly Comparisons** - Year-over-year analysis

#### Completion Rates
- **Interview Completion** - Percentage completing full interview
- **Document Upload** - Percentage uploading required documents
- **Form Generation** - Percentage generating complete forms
- **Approval Rates** - Percentage approved vs. denied

#### Processing Times
- **Average Interview Time** - Time to complete interview
- **Review Time** - Staff time to review applications
- **Document Processing** - AI processing time
- **Total Processing** - End-to-end processing time

### Quality Metrics

#### Data Quality
- **Completeness** - Percentage of required fields filled
- **Accuracy** - AI extraction accuracy rates
- **Consistency** - Data consistency across documents
- **Validation** - Error rates and corrections needed

#### System Performance
- **Uptime** - System availability percentage
- **Response Times** - API and page load times
- **Error Rates** - System error frequency
- **User Satisfaction** - Staff and patient feedback

### Export Options

#### Report Formats
- **CSV Export** - Data for spreadsheet analysis
- **PDF Reports** - Formatted reports for printing
- **Excel Files** - Detailed data with formulas
- **JSON Export** - Data for system integration

#### Scheduled Reports
- **Daily Summary** - Automated daily reports
- **Weekly Analytics** - Weekly trend analysis
- **Monthly Reports** - Monthly performance summaries
- **Custom Schedules** - User-defined report timing

## Troubleshooting

### Common Issues

#### System Performance
- **Slow Loading** - Check internet connection
- **Freezing** - Refresh browser and restart
- **Errors** - Clear browser cache
- **Login Issues** - Verify credentials and permissions

#### Application Problems
- **Missing Data** - Check interview completion status
- **Document Issues** - Verify upload quality and format
- **AI Errors** - Review manual verification needed
- **Form Generation** - Check template configurations

#### Patient Communication
- **Email Failures** - Verify email addresses
- **SMS Issues** - Check phone numbers and carriers
- **Portal Access** - Verify patient login credentials
- **Reminder Responses** - Monitor delivery status

### Support Procedures

#### Immediate Actions
1. **Identify Issue** - Determine problem scope
2. **Document Problem** - Record error details
3. **Notify Support** - Contact IT helpdesk
4. **Workaround** - Find temporary solution
5. **Follow Up** - Ensure resolution

#### Escalation Process
- **Level 1** - Front desk staff basic issues
- **Level 2** - Clinical staff application issues
- **Level 3** - IT technical problems
- **Level 4** - System administrator critical issues

### Contact Information

#### Technical Support
- **IT Helpdesk:** ext. 123
- **Email:** it-support@urbanministries.org
- **Response Time:** Within 2 hours
- **Available:** Monday-Friday, 8am-5pm

#### Clinical Support
- **Nursing Supervisor:** ext. 456
- **Application Specialist:** ext. 789
- **Email:** clinical-support@urbanministries.org
- **Response Time:** Within 1 hour

#### Emergency Support
- **System Administrator:** ext. 999
- **After Hours:** (919) 555-0123
- **Available:** 24/7 for critical issues
- **Response Time:** Within 30 minutes

---

**Best Practices:**
- Review applications daily to maintain timely processing
- Use AI analysis as a tool, not a replacement for clinical judgment
- Communicate clearly and compassionately with patients
- Document all decisions and actions for audit purposes
- Provide feedback to improve system functionality
