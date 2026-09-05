import fs from "fs";
import path from "path";
import {
  PDFDocument,
  StandardFonts,
  rgb,
  PDFForm,
  PDFCheckBox,
  PDFTextField,
  PDFRadioGroup,
  PDFDropdown,
} from "pdf-lib";
import { KioskSpaApplicationDoc } from "@/lib/schema";
import { KioskFormTemplateDoc } from "@/lib/schema";

// ============================================================================
// PDF Generator Utility
// Loads template PDF, fills fields from application data, returns populated PDF
// ============================================================================

/**
 * Get nested value from object using dot notation.
 * Supports array indexing, e.g. "householdInfo.members[0].name".
 */
export const getNestedValue = (obj: any, path: string): any => {
  return path
    .split(".")
    .reduce((current, key) => {
      if (current === null || current === undefined) return undefined;
      const match = key.match(/^(.+)\[(\d+)\]$/);
      if (match) {
        const [, name, index] = match;
        return current[name]?.[Number(index)];
      }
      return current[key];
    }, obj);
};

/**
 * Format value according to specified format
 */
export const formatValue = (value: any, format?: string): string => {
  if (value === null || value === undefined) return "";

  // Firestore Timestamps (objects with toDate()) render as dates
  if (typeof value === "object" && typeof value.toDate === "function") {
    return formatValue(value.toDate(), format ?? "date");
  }

  switch (format) {
    case "lastFirst":
      // Format as "LastName, FirstName"
      if (typeof value === "object" && value.firstName && value.lastName) {
        return `${value.lastName}, ${value.firstName}`;
      }
      return String(value);

    case "firstLast":
      // Format as "FirstName LastName"
      if (typeof value === "object" && value.firstName && value.lastName) {
        return `${value.firstName} ${value.lastName}`;
      }
      return String(value);

    case "fullAddress":
      // Format as "Street, Apt, City, State Zip"
      if (typeof value === "object" && value.street && value.city && value.zipCode) {
        const parts = [value.street];
        if (value.apt) parts.push(value.apt);
        parts.push(value.city, value.zipCode);
        return parts.join(", ");
      }
      return String(value);

    case "date":
      // Format as MM/DD/YYYY
      if (value instanceof Date) {
        return value.toLocaleDateString("en-US");
      }
      if (typeof value === "string" && value.includes("-")) {
        const date = new Date(value);
        return date.toLocaleDateString("en-US");
      }
      return String(value);

    case "phone":
      // Format as (XXX) XXX-XXXX
      const cleaned = String(value).replace(/\D/g, "");
      if (cleaned.length === 10) {
        return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
      }
      return String(value);

    case "currency":
      // Format as $X,XXX.XX
      const num = parseFloat(value);
      if (!isNaN(num)) {
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(num);
      }
      return String(value);

    case "ssn":
      // Format as XXX-XX-XXXX
      const ssnCleaned = String(value).replace(/\D/g, "");
      if (ssnCleaned.length === 9) {
        return `${ssnCleaned.slice(0, 3)}-${ssnCleaned.slice(3, 5)}-${ssnCleaned.slice(5)}`;
      }
      return String(value);

    default:
      return String(value);
  }
};

/**
 * Extract data from application using field mappings
 */
export const extractFieldValues = (
  application: KioskSpaApplicationDoc,
  fieldMappings: KioskFormTemplateDoc["fieldMappings"]
): Record<string, string> => {
  const values: Record<string, string> = {};

  for (const mapping of fieldMappings) {
    const rawValue = getNestedValue(application, mapping.dataPath);
    const formattedValue = formatValue(rawValue, mapping.format);
    values[mapping.pdfFieldName] = formattedValue;
  }

  return values;
};

/**
 * Loads the blank template PDF bytes. Supports Firebase Storage URLs
 * (http/https) and local paths under /public (e.g. "/templates/kiosk/x.pdf").
 */
const loadTemplateBytes = async (template: KioskFormTemplateDoc): Promise<Buffer> => {
  const source = template.pdfStorageUrl || template.pdfFileName;
  if (/^https?:\/\//i.test(source)) {
    const response = await fetch(source);
    if (!response.ok) {
      throw new Error(`Failed to fetch template PDF: ${response.status}`);
    }
    return Buffer.from(await response.arrayBuffer());
  }
  const localPath = path.join(process.cwd(), "public", source.replace(/^\//, ""));
  return fs.promises.readFile(localPath);
};

/**
 * Embeds the patient's signature (base64 PNG data URL) on the last page
 * of the document, bottom-right area.
 */
const embedSignature = async (
  pdfDoc: PDFDocument,
  signatureDataUrl: string
): Promise<void> => {
  const match = signatureDataUrl.match(/^data:image\/png;base64,(.+)$/);
  if (!match) return;
  const image = await pdfDoc.embedPng(Buffer.from(match[1], "base64"));
  const pages = pdfDoc.getPages();
  const page = pages[pages.length - 1];
  const scale = Math.min(180 / image.width, 60 / image.height);
  page.drawImage(image, {
    x: page.getWidth() - image.width * scale - 48,
    y: 48,
    width: image.width * scale,
    height: image.height * scale,
  });
};

/**
 * Builds a printable data-summary PDF for templates whose scans have no
 * fillable AcroForm fields, so staff still receive the extracted values.
 */
const buildSummaryPdf = async (
  template: KioskFormTemplateDoc,
  application: KioskSpaApplicationDoc,
  fieldValues: Record<string, string>
): Promise<Buffer> => {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const patientName = `${application.demographics?.firstName ?? ""} ${application.demographics?.lastName ?? ""}`.trim();
  page.drawText(template.name, { x: 48, y: 744, size: 18, font: bold });
  page.drawText(
    `Patient: ${patientName || "Unknown"}    Application: ${application.id ?? ""}`,
    { x: 48, y: 720, size: 10, font }
  );
  page.drawText(
    `Generated: ${new Date().toLocaleString("en-US")}`,
    { x: 48, y: 706, size: 10, font }
  );

  let y = 672;
  for (const [field, value] of Object.entries(fieldValues)) {
    if (!value) continue;
    const label = `${field}:`;
    page.drawText(label, { x: 48, y, size: 11, font: bold, color: rgb(0.2, 0.2, 0.2) });
    // Wrap long values
    const maxWidth = 612 - 48 * 2 - 150;
    let text = value;
    while (font.widthOfTextAtSize(text, 11) > maxWidth && text.length > 4) {
      text = text.slice(0, -2);
    }
    page.drawText(text, { x: 200, y, size: 11, font });
    y -= 20;
    if (y < 60) break;
  }

  if (application.signatureDataUrl?.startsWith("data:image/png")) {
    await embedSignature(pdfDoc, application.signatureDataUrl);
  }

  return Buffer.from(await pdfDoc.save());
};

/**
 * Generate populated PDF for a single template.
 * - If the template PDF has fillable AcroForm fields, fills them from the
 *   application data via the template's field mappings.
 * - If the template has no form fields (e.g. a scanned page), produces a
 *   printable data-summary PDF with the mapped values instead.
 * - Embeds the patient's signature when mapped.
 */
export const generatePopulatedPDF = async (
  template: KioskFormTemplateDoc,
  application: KioskSpaApplicationDoc
): Promise<Buffer | null> => {
  try {
    const fieldValues = extractFieldValues(application, template.fieldMappings);
    const bytes = await loadTemplateBytes(template);
    const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });

    let form: PDFForm | null = null;
    try {
      form = pdfDoc.getForm();
    } catch {
      form = null;
    }
    const hasFields = !!form && form.getFields().length > 0;

    if (form && hasFields) {
      for (const mapping of template.fieldMappings) {
        const value = fieldValues[mapping.pdfFieldName];
        if (!value) continue;

        try {
          const field = form.getFieldMaybe(mapping.pdfFieldName);
          if (!field) continue;

          if (field instanceof PDFCheckBox) {
            if (/^(yes|true|x)$/i.test(value)) {
              field.check();
            }
          } else if (field instanceof PDFTextField) {
            field.setText(value);
          } else if (field instanceof PDFRadioGroup) {
            field.select(value);
          } else if (field instanceof PDFDropdown) {
            field.select(value);
          }
        } catch {
          // Skip individual fields that cannot be set (mismatched types, etc.)
        }
      }

      // Embed the signature image when the application has one
      if (application.signatureDataUrl?.startsWith("data:image/png")) {
        try {
          await embedSignature(pdfDoc, application.signatureDataUrl);
        } catch {
          // Signature embedding is best-effort
        }
      }

      try {
        form.flatten();
      } catch {
        // Flattening is best-effort; unflattened values remain editable
      }

      return Buffer.from(await pdfDoc.save());
    }

    // No fillable fields — produce a data summary PDF instead
    return await buildSummaryPdf(template, application, fieldValues);
  } catch (error) {
    console.error("Error generating PDF:", error);
    return null;
  }
};

/**
 * Generate all applicable PDFs for an application
 */
export const generateAllPDFs = async (
  application: KioskSpaApplicationDoc,
  templates: KioskFormTemplateDoc[]
): Promise<Array<{ template: KioskFormTemplateDoc; pdfData: Buffer | null }>> => {
  const results = [];

  for (const template of templates) {
    // Check if template is applicable
    if (template.status !== "active") continue;
    if (template.category === "optional" && template.triggerCondition) {
      // Evaluate trigger condition
      const conditionMet = evaluateTriggerCondition(template.triggerCondition, application);
      if (!conditionMet) continue;
    }

    const pdfData = await generatePopulatedPDF(template, application);
    results.push({ template, pdfData });
  }

  return results;
};

/**
 * Evaluate trigger condition for optional templates
 */
export const evaluateTriggerCondition = (
  condition: string,
  application: KioskSpaApplicationDoc
): boolean => {
  // Simple evaluation - in production, use a proper expression evaluator
  try {
    if (condition === "staff_use") return false;
    if (condition.includes("familySupport === 'yes'")) {
      return application.housingInfo?.familySupport === "yes";
    }
    if (condition.includes("monthlyTotal === 0")) {
      return application.incomeInfo?.monthlyTotal === 0;
    }
    if (condition.includes("incomeSources.other > 0")) {
      return (application.incomeInfo?.incomeSources?.other || 0) > 0;
    }
    if (condition.includes("employmentStatus === 'self_employed'")) {
      return application.incomeInfo?.employmentStatus === "self_employed";
    }
    if (condition.includes("employmentStatus === 'employed'")) {
      return application.incomeInfo?.employmentStatus === "employed";
    }
    return false;
  } catch {
    return false;
  }
};
