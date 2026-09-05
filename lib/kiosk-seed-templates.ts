import { KioskFormTemplateDoc } from "@/lib/schema";
import { Timestamp } from "firebase/firestore";

// ============================================================================
// Seed Template Definitions
// These are the default form templates that can be loaded into Firestore
// ============================================================================

export interface SeedTemplate {
  name: string;
  description: string;
  category: "required" | "optional";
  triggerCondition?: string;
  pageCount: number;
  pdfFileName: string;
  pdfStoragePath: string; // Path in Firebase Storage
  fieldMappings: {
    pdfFieldName: string;
    dataPath: string;
    format?: string;
  }[];
}

export const seedTemplates: SeedTemplate[] = [
  // Always Required (5 templates)
  {
    name: "Medication Authorization Form",
    description: "Patient authorization for medication dispensing - Page 21",
    category: "required",
    pageCount: 1,
    pdfFileName: "Medication Authorization Form - page 21.pdf",
    pdfStoragePath: "/templates/kiosk/Medication Authorization Form - page 21.pdf",
    fieldMappings: [
      { pdfFieldName: "patientName", dataPath: "demographics.firstName", format: "firstLast" },
      { pdfFieldName: "patientName", dataPath: "demographics.lastName", format: "lastFirst" },
      { pdfFieldName: "dateOfBirth", dataPath: "demographics.dateOfBirth" },
      { pdfFieldName: "address", dataPath: "demographics.residentialAddress", format: "fullAddress" },
      { pdfFieldName: "phone", dataPath: "demographics.cellPhone" },
      { pdfFieldName: "signature", dataPath: "signatureDataUrl" },
    ],
  },
  {
    name: "UNC Application Page 1",
    description: "UNC Healthcare application - Page 11",
    category: "required",
    pageCount: 1,
    pdfFileName: "UNC form page 1 - page 11.pdf",
    pdfStoragePath: "/templates/kiosk/UNC form page 1 - page 11.pdf",
    fieldMappings: [
      { pdfFieldName: "lastName", dataPath: "demographics.lastName" },
      { pdfFieldName: "firstName", dataPath: "demographics.firstName" },
      { pdfFieldName: "middleName", dataPath: "demographics.middleInitial" },
      { pdfFieldName: "dateOfBirth", dataPath: "demographics.dateOfBirth" },
      { pdfFieldName: "ssn", dataPath: "demographics.ssn" },
      { pdfFieldName: "address", dataPath: "demographics.residentialAddress", format: "fullAddress" },
      { pdfFieldName: "city", dataPath: "demographics.residentialAddress.city" },
      { pdfFieldName: "state", dataPath: "demographics.residentialAddress.state" },
      { pdfFieldName: "zipCode", dataPath: "demographics.residentialAddress.zipCode" },
      { pdfFieldName: "phone", dataPath: "demographics.cellPhone" },
    ],
  },
  {
    name: "UNC Application Page 2",
    description: "UNC Healthcare application continued - Page 12",
    category: "required",
    pageCount: 1,
    pdfFileName: "UNC form page 2 - page 12.pdf",
    pdfStoragePath: "/templates/kiosk/UNC form page 2 - page 12.pdf",
    fieldMappings: [
      { pdfFieldName: "employmentStatus", dataPath: "incomeInfo.employmentStatus" },
      { pdfFieldName: "employerName", dataPath: "incomeInfo.employerName" },
      { pdfFieldName: "employerPhone", dataPath: "incomeInfo.employerPhone" },
      { pdfFieldName: "monthlyIncome", dataPath: "incomeInfo.monthlyTotal" },
      { pdfFieldName: "householdSize", dataPath: "householdInfo.totalMembers" },
      { pdfFieldName: "signature", dataPath: "signatureDataUrl" },
    ],
  },
  {
    name: "UNC Application Page 3",
    description: "UNC Healthcare application signature page - Page 13",
    category: "required",
    pageCount: 1,
    pdfFileName: "UNC form page 3 - page 13.pdf",
    pdfStoragePath: "/templates/kiosk/UNC form page 3 - page 13.pdf",
    fieldMappings: [
      { pdfFieldName: "signature", dataPath: "signatureDataUrl" },
      { pdfFieldName: "signedAt", dataPath: "signedAt" },
    ],
  },
  {
    name: "RightCare Member Agreement",
    description: "RightCare membership agreement with paragraph acknowledgments - Page 16",
    category: "required",
    pageCount: 2,
    pdfFileName: "Right Care Member Agreement - page 16.pdf",
    pdfStoragePath: "/templates/kiosk/Right Care Member Agreement - page 16.pdf",
    fieldMappings: [
      { pdfFieldName: "memberName", dataPath: "demographics.firstName", format: "firstLast" },
      { pdfFieldName: "memberName", dataPath: "demographics.lastName", format: "lastFirst" },
      { pdfFieldName: "address", dataPath: "demographics.residentialAddress", format: "fullAddress" },
      { pdfFieldName: "phone", dataPath: "demographics.cellPhone" },
      { pdfFieldName: "dateOfBirth", dataPath: "demographics.dateOfBirth" },
      { pdfFieldName: "signature", dataPath: "signatureDataUrl" },
    ],
  },

  // Conditionally Optional (10 templates)
  {
    name: "PA Enrollment Form",
    description: "Pennsylvania enrollment form - Page 9",
    category: "optional",
    pageCount: 1,
    pdfFileName: "PA enrollment form - page 9.pdf",
    pdfStoragePath: "/templates/kiosk/PA enrollment form - page 9.pdf",
    fieldMappings: [
      { pdfFieldName: "firstName", dataPath: "demographics.firstName" },
      { pdfFieldName: "lastName", dataPath: "demographics.lastName" },
      { pdfFieldName: "dateOfBirth", dataPath: "demographics.dateOfBirth" },
      { pdfFieldName: "ssn", dataPath: "demographics.ssn" },
      { pdfFieldName: "address", dataPath: "demographics.residentialAddress", format: "fullAddress" },
    ],
  },
  {
    name: "Medi Screening",
    description: "Medicaid screening form - Page 10",
    category: "optional",
    pageCount: 1,
    pdfFileName: "Medi Screening - page 10.pdf",
    pdfStoragePath: "/templates/kiosk/Medi Screening - page 10.pdf",
    fieldMappings: [
      { pdfFieldName: "firstName", dataPath: "demographics.firstName" },
      { pdfFieldName: "lastName", dataPath: "demographics.lastName" },
      { pdfFieldName: "dateOfBirth", dataPath: "demographics.dateOfBirth" },
      { pdfFieldName: "address", dataPath: "demographics.residentialAddress", format: "fullAddress" },
      { pdfFieldName: "phone", dataPath: "demographics.cellPhone" },
    ],
  },
  {
    name: "Check List per Interview",
    description: "Staff-completed checklist for each interview - Page 14",
    category: "optional",
    triggerCondition: "staff_use",
    pageCount: 1,
    pdfFileName: "Check List per interview - page 14.pdf",
    pdfStoragePath: "/templates/kiosk/Check List per interview - page 14.pdf",
    fieldMappings: [
      { pdfFieldName: "patientName", dataPath: "demographics.firstName", format: "firstLast" },
      { pdfFieldName: "patientName", dataPath: "demographics.lastName", format: "lastFirst" },
      { pdfFieldName: "date", dataPath: "createdAt" },
    ],
  },
  {
    name: "Staff Application Determination",
    description: "Staff determination of application status - Page 15",
    category: "optional",
    triggerCondition: "staff_use",
    pageCount: 1,
    pdfFileName: "Staff Application Determination - page 15.pdf",
    pdfStoragePath: "/templates/kiosk/Staff Application Determination - page 15.pdf",
    fieldMappings: [
      { pdfFieldName: "patientName", dataPath: "demographics.firstName", format: "firstLast" },
      { pdfFieldName: "patientName", dataPath: "demographics.lastName", format: "lastFirst" },
      { pdfFieldName: "date", dataPath: "createdAt" },
    ],
  },
  {
    name: "Certification of Support",
    description: "Family/friend support certification - Page 17",
    category: "optional",
    triggerCondition: "housingInfo.familySupport === 'yes'",
    pageCount: 1,
    pdfFileName: "Certification of Support - page 17.pdf",
    pdfStoragePath: "/templates/kiosk/Certification of Support - page 17.pdf",
    fieldMappings: [
      { pdfFieldName: "supporterName", dataPath: "housingInfo.supporterName" },
      { pdfFieldName: "supporterRelationship", dataPath: "housingInfo.supporterRelationship" },
      { pdfFieldName: "patientName", dataPath: "demographics.firstName", format: "firstLast" },
      { pdfFieldName: "patientName", dataPath: "demographics.lastName", format: "lastFirst" },
    ],
  },
  {
    name: "Self-Attestation of No Income",
    description: "Self-attestation for patients with no income - Page 18",
    category: "optional",
    triggerCondition: "incomeInfo.monthlyTotal === 0",
    pageCount: 1,
    pdfFileName: "Self Attsestion of No Income - page 18.pdf",
    pdfStoragePath: "/templates/kiosk/Self Attsestion of No Income - page 18.pdf",
    fieldMappings: [
      { pdfFieldName: "firstName", dataPath: "demographics.firstName" },
      { pdfFieldName: "lastName", dataPath: "demographics.lastName" },
      { pdfFieldName: "ssn", dataPath: "demographics.ssn" },
      { pdfFieldName: "address", dataPath: "demographics.residentialAddress", format: "fullAddress" },
      { pdfFieldName: "signature", dataPath: "signatureDataUrl" },
    ],
  },
  {
    name: "Self-Attestation of Odd Jobs",
    description: "Self-attestation for odd job income - Page 19",
    category: "optional",
    triggerCondition: "incomeInfo.incomeSources.other > 0",
    pageCount: 1,
    pdfFileName: "Selt Attestation of Odd Jobs - page 19.pdf",
    pdfStoragePath: "/templates/kiosk/Selt Attestation of Odd Jobs - page 19.pdf",
    fieldMappings: [
      { pdfFieldName: "firstName", dataPath: "demographics.firstName" },
      { pdfFieldName: "lastName", dataPath: "demographics.lastName" },
      { pdfFieldName: "ssn", dataPath: "demographics.ssn" },
      { pdfFieldName: "address", dataPath: "demographics.residentialAddress", format: "fullAddress" },
      { pdfFieldName: "workDescription", dataPath: "incomeInfo.workDescription" },
      { pdfFieldName: "signature", dataPath: "signatureDataUrl" },
    ],
  },
  {
    name: "Self-Attestation of Self-Employment",
    description: "Self-attestation for self-employment income - Page 20",
    category: "optional",
    triggerCondition: "incomeInfo.employmentStatus === 'self_employed'",
    pageCount: 1,
    pdfFileName: "Self Attestation of self employement- page 20.pdf",
    pdfStoragePath: "/templates/kiosk/Self Attestation of self employement- page 20.pdf",
    fieldMappings: [
      { pdfFieldName: "firstName", dataPath: "demographics.firstName" },
      { pdfFieldName: "lastName", dataPath: "demographics.lastName" },
      { pdfFieldName: "ssn", dataPath: "demographics.ssn" },
      { pdfFieldName: "address", dataPath: "demographics.residentialAddress", format: "fullAddress" },
      { pdfFieldName: "businessName", dataPath: "incomeInfo.employerName" },
      { pdfFieldName: "monthlyIncome", dataPath: "incomeInfo.monthlyTotal" },
      { pdfFieldName: "signature", dataPath: "signatureDataUrl" },
    ],
  },
  {
    name: "4506-T Tax Transcript Request",
    description: "IRS 4506-T form for tax transcript request - Page 22",
    category: "optional",
    pageCount: 1,
    pdfFileName: "2025 2506t form - page 22.pdf",
    pdfStoragePath: "/templates/kiosk/2025 2506t form - page 22.pdf",
    fieldMappings: [
      { pdfFieldName: "nameLine1", dataPath: "demographics.firstName", format: "firstLast" },
      { pdfFieldName: "nameLine2", dataPath: "demographics.lastName", format: "lastFirst" },
      { pdfFieldName: "ssn", dataPath: "demographics.ssn" },
      { pdfFieldName: "address", dataPath: "demographics.residentialAddress", format: "fullAddress" },
    ],
  },
  {
    name: "Employee Verification Form",
    description: "Employer verification form for current employment - Page 23",
    category: "optional",
    triggerCondition: "incomeInfo.employmentStatus === 'employed'",
    pageCount: 1,
    pdfFileName: "Employee Verification Form - page 23.pdf",
    pdfStoragePath: "/templates/kiosk/Employee Verification Form - page 23.pdf",
    fieldMappings: [
      { pdfFieldName: "employeeName", dataPath: "demographics.firstName", format: "firstLast" },
      { pdfFieldName: "employeeName", dataPath: "demographics.lastName", format: "lastFirst" },
      { pdfFieldName: "employerName", dataPath: "incomeInfo.employerName" },
      { pdfFieldName: "employerAddress", dataPath: "incomeInfo.employerAddress" },
    ],
  },
];

/**
 * Convert seed template to Firestore document
 */
export const seedTemplateToDoc = (
  seed: SeedTemplate,
  createdBy: string,
  pdfStorageUrl?: string
): Omit<KioskFormTemplateDoc, "id"> => {
  return {
    name: seed.name,
    description: seed.description,
    category: seed.category,
    triggerCondition: seed.triggerCondition,
    pageCount: seed.pageCount,
    pdfStorageUrl: pdfStorageUrl || seed.pdfStoragePath, // In production, this would be the actual Firebase Storage URL
    pdfFileName: seed.pdfFileName,
    fieldMappings: seed.fieldMappings,
    status: "active",
    version: 1,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    createdBy,
  };
};

/**
 * Get seed template by name
 */
export const getSeedTemplateByName = (name: string): SeedTemplate | undefined => {
  return seedTemplates.find((t) => t.name === name);
};

/**
 * Get all required seed templates
 */
export const getRequiredSeedTemplates = (): SeedTemplate[] => {
  return seedTemplates.filter((t) => t.category === "required");
};

/**
 * Get seed templates matching trigger condition
 */
export const getApplicableSeedTemplates = (
  applicationData: any
): SeedTemplate[] => {
  return seedTemplates.filter((template) => {
    if (template.category === "required") return true;
    if (!template.triggerCondition) return false;

    // Simple evaluation of trigger condition
    // In production, use a proper expression evaluator
    try {
      const condition = template.triggerCondition;
      if (condition === "staff_use") return false; // Staff use only
      if (condition.includes("familySupport === 'yes'")) {
        return applicationData.housingInfo?.familySupport === "yes";
      }
      if (condition.includes("monthlyTotal === 0")) {
        return applicationData.incomeInfo?.monthlyTotal === 0;
      }
      if (condition.includes("incomeSources.other > 0")) {
        return (applicationData.incomeInfo?.incomeSources?.other || 0) > 0;
      }
      if (condition.includes("employmentStatus === 'self_employed'")) {
        return applicationData.incomeInfo?.employmentStatus === "self_employed";
      }
      if (condition.includes("employmentStatus === 'employed'")) {
        return applicationData.incomeInfo?.employmentStatus === "employed";
      }
      return false;
    } catch {
      return false;
    }
  });
};
