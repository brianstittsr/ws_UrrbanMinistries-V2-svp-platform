"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { QRCodeSVG } from "qrcode.react";
import {
  Smartphone,
  Camera,
  CheckCircle,
  Loader2,
  FileImage,
  SkipForward,
  AlertCircle,
} from "lucide-react";
import { Language } from "@/types/kiosk-interview";

interface DocumentUploadScreenProps {
  language: Language;
  patientId: string | null;
  patientName: string;
  answers: Record<string, any>;
  onComplete: () => void;
}

/**
 * Builds the list of required documents from the interview answers,
 * following the Renewal Patient Packet checklist (page 1/page 4).
 */
export const buildRequestedDocuments = (answers: Record<string, any>): string[] => {
  const docs = [
    "Photo ID (front and back)",
    "Proof of Address (utility bill, bank statement, etc. - dated within 30 days)",
    "Proof of Income (paystubs, employer or benefit letters)",
    "Tax Documents (most recent 1040)",
  ];
  if (answers["incomeInfo.employmentStatus"] === "self_employed") {
    docs.push("Self-Employment Attestation Form");
  }
  if (answers["housingInfo.familySupport"] === "yes") {
    docs.push("Letter of Support (dated and signed)");
  }
  if (answers["demographics.appliedForBenefits"] === "yes") {
    docs.push("Medicaid/Medicare/Social Security Denial Letter");
  }
  if (answers["incomeInfo.healthInsuranceOffered"] === "yes" || answers["spouseInfo.healthInsuranceOffered"] === "yes") {
    docs.push("Health Insurance Benefits Package");
  }
  if (answers["incomeInfo.employmentStatus"] === "unemployed" && answers["incomeInfo.noIncomeHowPayExpenses"]) {
    docs.push("Letter of Support or Bank Statements (no income)");
  }
  return docs;
};

export function DocumentUploadScreen({
  language,
  patientId,
  patientName,
  answers,
  onComplete,
}: DocumentUploadScreenProps) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadUrl, setUploadUrl] = useState<string | null>(null);
  const [requestedDocs, setRequestedDocs] = useState<string[]>([]);

  const en = language === "english";

  const formatPhone = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 10);
    let f = digits;
    if (digits.length > 3) f = digits.slice(0, 3) + "-" + digits.slice(3);
    if (digits.length > 6) f = digits.slice(0, 3) + "-" + digits.slice(3, 6) + "-" + digits.slice(6);
    return f;
  };

  const handleSend = async () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length !== 10) {
      setError(en ? "Please enter a 10-digit phone number." : "Ingrese un número de teléfono de 10 dígitos.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const docs = buildRequestedDocuments(answers);
      setRequestedDocs(docs);
      const res = await fetch("/api/kiosk/upload-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: patientId || `temp_${Date.now()}`,
          patientName: patientName || "Kiosk Patient",
          patientPhone: digits,
          requestedDocuments: docs,
          createdBy: "kiosk",
          expiresMinutes: 120,
          language,
        }),
      });
      const data = await res.json();
      if (res.ok && data.data?.uploadUrl) {
        setUploadUrl(data.data.uploadUrl);
      } else {
        setError(data.error || (en ? "Could not create the upload link." : "No se pudo crear el enlace."));
      }
    } catch {
      setError(en ? "Could not create the upload link." : "No se pudo crear el enlace.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="max-w-2xl w-full">
        <CardContent className="pt-8 pb-8">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center">
                <Camera className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {en ? "Upload Your Documents" : "Suba Sus Documentos"}
            </h1>
            <p className="text-gray-600">
              {en
                ? "Use your cell phone camera to photograph the required documents."
                : "Use la cámara de su teléfono celular para fotografiar los documentos requeridos."}
            </p>
          </div>

          {!uploadUrl ? (
            <>
              {/* Phone number entry */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-800 font-medium mb-3 text-center">
                  {en
                    ? "Enter your phone number, then open the link on your phone to take pictures of your documents."
                    : "Ingrese su número de teléfono y luego abra el enlace en su teléfono para tomar fotos de sus documentos."}
                </p>
                <div className="flex gap-2">
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                    placeholder="XXX-XXX-XXXX"
                    inputMode="tel"
                    className="text-2xl h-16 text-center flex-1"
                  />
                  <Button
                    size="lg"
                    onClick={handleSend}
                    disabled={loading}
                    className="h-16 px-6 bg-blue-600 hover:bg-blue-700"
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Smartphone className="h-5 w-5 mr-2" />
                    )}
                    {en ? "Continue" : "Continuar"}
                  </Button>
                </div>
                {error && (
                  <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {error}
                  </p>
                )}
              </div>

              {/* Required documents preview */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                <p className="text-sm font-semibold text-amber-800 mb-2">
                  {en ? "You will be asked to photograph:" : "Se le pedirá fotografiar:"}
                </p>
                <ul className="text-sm text-amber-700 space-y-1">
                  {buildRequestedDocuments(answers).map((doc) => (
                    <li key={doc} className="flex items-start gap-2">
                      <FileImage className="h-4 w-4 mt-0.5 shrink-0" />
                      {doc}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <>
              {/* QR + link */}
              <div className="flex flex-col items-center mb-6">
                <div className="bg-white p-4 rounded-lg border-2 border-gray-200 shadow-sm mb-4">
                  <QRCodeSVG value={uploadUrl} size={224} />
                </div>
                <p className="text-sm text-gray-600 text-center mb-2">
                  {en
                    ? "Scan this QR code with your phone camera, or open this link on your phone:"
                    : "Escanee este código QR con la cámara de su teléfono, o abra este enlace en su teléfono:"}
                </p>
                <p className="text-xs font-mono text-blue-700 bg-blue-50 border border-blue-200 rounded px-3 py-2 break-all text-center max-w-full">
                  {uploadUrl}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  {en
                    ? "You can take one or multiple photos of each document. The link expires in 2 hours."
                    : "Puede tomar una o varias fotos de cada documento. El enlace expira en 2 horas."}
                </p>
              </div>

              {/* Checklist */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm font-semibold text-blue-800 mb-2">
                  {en ? "Documents needed:" : "Documentos necesarios:"}
                </p>
                <ul className="text-sm text-blue-700 space-y-1">
                  {requestedDocs.map((doc) => (
                    <li key={doc} className="flex items-start gap-2">
                      <Camera className="h-4 w-4 mt-0.5 shrink-0" />
                      {doc}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {/* Continue / Skip */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="lg"
              onClick={onComplete}
              className="flex-1 h-14"
            >
              <SkipForward className="h-5 w-5 mr-2" />
              {en ? "Skip for Now" : "Omitir por Ahora"}
            </Button>
            <Button
              size="lg"
              onClick={onComplete}
              className="flex-1 h-14 bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="h-5 w-5 mr-2" />
              {en ? "I Have Uploaded Them" : "Ya las Subí"}
            </Button>
          </div>
          <p className="text-xs text-gray-500 text-center mt-3">
            {en
              ? "You can also bring paper documents to the front desk."
              : "También puede traer documentos en papel a la recepción."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
