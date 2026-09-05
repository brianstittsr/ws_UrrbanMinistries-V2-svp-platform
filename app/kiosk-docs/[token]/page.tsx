"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Camera, 
  Upload, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  Home,
  FileText,
  X,
  RefreshCw
} from "lucide-react";

interface DocumentType {
  id: string;
  nameEn: string;
  nameEs: string;
  icon: string;
  required: boolean;
  descriptionEn: string;
  descriptionEs: string;
}

const documentTypes: DocumentType[] = [
  {
    id: "photo_id_front",
    nameEn: "Photo ID - Front",
    nameEs: "Identificación con Foto - Frente",
    icon: "id-card",
    required: true,
    descriptionEn: "Driver's license, state ID, or passport (front side)",
    descriptionEs: "Licencia de conducir, ID estatal o pasaporte (frente)"
  },
  {
    id: "photo_id_back",
    nameEn: "Photo ID - Back",
    nameEs: "Identificación con Foto - Atrás",
    icon: "id-card",
    required: true,
    descriptionEn: "Driver's license, state ID, or passport (back side)",
    descriptionEs: "Licencia de conducir, ID estatal o pasaporte (atrás)"
  },
  {
    id: "social_security_card",
    nameEn: "Social Security Card",
    nameEs: "Tarjeta de Seguro Social",
    icon: "shield",
    required: false,
    descriptionEn: "Social Security card (if available)",
    descriptionEs: "Tarjeta de Seguro Social (si está disponible)"
  },
  {
    id: "tax_return",
    nameEn: "Tax Return",
    nameEs: "Declaración de Impuestos",
    icon: "file-text",
    required: false,
    descriptionEn: "Most recent tax return (1040)",
    descriptionEs: "Declaración de impuestos más reciente (1040)"
  },
  {
    id: "pay_stub",
    nameEn: "Pay Stub",
    nameEs: "Recibo de Pago",
    icon: "dollar-sign",
    required: false,
    descriptionEn: "Recent pay stub showing income",
    descriptionEs: "Recibo de pago reciente que muestre ingresos"
  },
  {
    id: "utility_bill",
    nameEn: "Utility Bill",
    nameEs: "Factura de Servicios",
    icon: "home",
    required: false,
    descriptionEn: "Electric, water, or gas bill showing address",
    descriptionEs: "Factura de electricidad, agua o gas que muestre dirección"
  },
  {
    id: "insurance_card",
    nameEn: "Insurance Card",
    nameEs: "Tarjeta de Seguro",
    icon: "shield",
    required: false,
    descriptionEn: "Health insurance, Medicaid, or Medicare card",
    descriptionEs: "Tarjeta de seguro médico, Medicaid o Medicare"
  }
];

interface UploadedDocument {
  id: string;
  type: string;
  fileName: string;
  storageUrl: string;
  thumbnailUrl: string;
  uploadedAt: Date;
  aiStatus: "pending" | "processing" | "completed" | "failed";
  aiResults?: any;
}

export default function KioskDocumentUploadPage({ params }: { params: Promise<{ token: string }> }) {
  const router = useRouter();
  const [token, setToken] = useState<string>("");
  const [sessionInfo, setSessionInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDocType, setSelectedDocType] = useState<string | null>(null);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocument[]>([]);
  const [uploading, setUploading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const initSession = async () => {
      try {
        const { token: sessionToken } = await params;
        setToken(sessionToken);

        const response = await fetch(`/api/kiosk/upload-links/${sessionToken}`);
        if (!response.ok) {
          throw new Error("Invalid or expired link");
        }

        const data = await response.json();
        setSessionInfo(data.data);
        setLoading(false);
      } catch (err) {
        setError("This document upload link has expired or is invalid");
        setLoading(false);
      }
    };

    initSession();
  }, [params]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      // Fallback to file upload
      fileInputRef.current?.click();
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current || !selectedDocType) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    canvas.toBlob(async (blob) => {
      if (blob) {
        const file = new File([blob], `capture-${Date.now()}.jpg`, { type: "image/jpeg" });
        await uploadFile(file, `capture-${Date.now()}.jpg`);
      }
    }, "image/jpeg", 0.8);

    stopCamera();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files[0] && selectedDocType) {
      uploadFile(files[0], files[0].name);
    }
  };

  const uploadFile = async (file: File, fileName: string) => {
    if (!selectedDocType || !token) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileName", fileName);
      formData.append("documentType", selectedDocType);
      formData.append("token", token);

      const response = await fetch("/api/kiosk/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const result = await response.json();
      const newDoc: UploadedDocument = {
        id: result.data.id,
        type: selectedDocType,
        fileName,
        storageUrl: result.data.storageUrl,
        thumbnailUrl: result.data.thumbnailUrl,
        uploadedAt: new Date(),
        aiStatus: "pending"
      };

      setUploadedDocs(prev => [...prev, newDoc]);
      setSelectedDocType(null);

      // Start AI processing
      processDocumentWithAI(newDoc.id);
    } catch (err) {
      setError("Failed to upload document");
    } finally {
      setUploading(false);
    }
  };

  const processDocumentWithAI = async (docId: string) => {
    try {
      const response = await fetch("/api/kiosk/ai-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: docId, token }),
      });

      if (response.ok) {
        const result = await response.json();
        setUploadedDocs(prev => prev.map(doc => 
          doc.id === docId 
            ? { ...doc, aiStatus: "completed", aiResults: result.data }
            : doc
        ));
      } else {
        setUploadedDocs(prev => prev.map(doc => 
          doc.id === docId 
            ? { ...doc, aiStatus: "failed" }
            : doc
        ));
      }
    } catch (err) {
      setUploadedDocs(prev => prev.map(doc => 
        doc.id === docId 
          ? { ...doc, aiStatus: "failed" }
          : doc
      ));
    }
  };

  const removeDocument = async (docId: string) => {
    try {
      await fetch(`/api/kiosk/upload/${docId}`, {
        method: "DELETE",
      });
      setUploadedDocs(prev => prev.filter(doc => doc.id !== docId));
    } catch (err) {
      console.error("Failed to remove document:", err);
    }
  };

  const getDocumentType = (typeId: string) => {
    return documentTypes.find(doc => doc.id === typeId);
  };

  const getProgress = () => {
    const requiredDocs = documentTypes.filter(doc => doc.required);
    const uploadedRequired = uploadedDocs.filter(doc => 
      requiredDocs.find(req => req.id === doc.type)
    );
    return (uploadedRequired.length / requiredDocs.length) * 100;
  };

  const isLanguageSpanish = sessionInfo?.language === "spanish";

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-2" />
            <CardTitle className="text-red-600">Link Expired</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              {isLanguageSpanish ? "Subir Documentos" : "Upload Documents"}
            </h1>
            <Button variant="outline" onClick={() => router.push("/")}>
              <Home className="h-4 w-4 mr-2" />
              {isLanguageSpanish ? "Inicio" : "Home"}
            </Button>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>{sessionInfo?.patientName}</strong> -{" "}
              {isLanguageSpanish 
                ? "Por favor tome fotos de los documentos requeridos para su solicitud."
                : "Please take photos of required documents for your application."
              }
            </p>
          </div>

          {/* Progress */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>{isLanguageSpanish ? "Progreso" : "Progress"}</span>
              <span>{Math.round(getProgress())}%</span>
            </div>
            <Progress value={getProgress()} className="h-2" />
          </div>
        </div>

        {/* Document Type Selection */}
        {!selectedDocType && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {documentTypes.map((docType) => {
              const isUploaded = uploadedDocs.find(doc => doc.type === docType.id);
              const isRequired = docType.required;
              
              return (
                <Card 
                  key={docType.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    isUploaded ? "bg-green-50 border-green-200" : ""
                  }`}
                  onClick={() => !isUploaded && setSelectedDocType(docType.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="h-5 w-5 text-blue-600" />
                          <h3 className="font-semibold text-gray-900">
                            {isLanguageSpanish ? docType.nameEs : docType.nameEn}
                          </h3>
                          {isRequired && (
                            <Badge variant="destructive" className="text-xs">
                              {isLanguageSpanish ? "Requerido" : "Required"}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {isLanguageSpanish ? docType.descriptionEs : docType.descriptionEn}
                        </p>
                      </div>
                      {isUploaded ? (
                        <CheckCircle className="h-6 w-6 text-green-500" />
                      ) : (
                        <Camera className="h-6 w-6 text-gray-400" />
                      )}
                    </div>
                    
                    {isUploaded && (
                      <div className="mt-3 pt-3 border-t border-green-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-green-700">
                            {isLanguageSpanish ? "Subido" : "Uploaded"}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeDocument(isUploaded.id);
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Document Capture Interface */}
        {selectedDocType && (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>
                    {isLanguageSpanish ? "Capturar" : "Capture"}:{" "}
                    {isLanguageSpanish 
                      ? getDocumentType(selectedDocType)?.nameEs
                      : getDocumentType(selectedDocType)?.nameEn
                    }
                  </CardTitle>
                  <CardDescription>
                    {isLanguageSpanish 
                      ? "Tome una foto clara del documento"
                      : "Take a clear photo of the document"
                    }
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setSelectedDocType(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {cameraActive ? (
                <div className="space-y-4">
                  <div className="relative">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full rounded-lg"
                    />
                    <div className="absolute inset-0 border-2 border-dashed border-blue-400 rounded-lg pointer-events-none" />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={capturePhoto} className="flex-1">
                      <Camera className="h-4 w-4 mr-2" />
                      {isLanguageSpanish ? "Tomar Foto" : "Take Photo"}
                    </Button>
                    <Button variant="outline" onClick={stopCamera}>
                      {isLanguageSpanish ? "Cancelar" : "Cancel"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">
                      {isLanguageSpanish 
                        ? "Use su cámara telefónica para tomar una foto del documento"
                        : "Use your phone camera to take a photo of the document"
                      }
                    </p>
                    <div className="flex gap-2 justify-center">
                      <Button onClick={startCamera}>
                        <Camera className="h-4 w-4 mr-2" />
                        {isLanguageSpanish ? "Abrir Cámara" : "Open Camera"}
                      </Button>
                      <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                        <Upload className="h-4 w-4 mr-2" />
                        {isLanguageSpanish ? "Seleccionar Archivo" : "Select File"}
                      </Button>
                    </div>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Uploaded Documents */}
        {uploadedDocs.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>
                {isLanguageSpanish ? "Documentos Subidos" : "Uploaded Documents"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {uploadedDocs.map((doc) => {
                  const docType = getDocumentType(doc.type);
                  return (
                    <div key={doc.id} className="flex items-center gap-4 p-3 border rounded-lg">
                      <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center">
                        <FileText className="h-8 w-8 text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">
                          {isLanguageSpanish ? docType?.nameEs : docType?.nameEn}
                        </h4>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span>{doc.fileName}</span>
                          {doc.aiStatus === "processing" && (
                            <Badge variant="secondary">
                              <Loader2 className="h-3 w-3 animate-spin mr-1" />
                              {isLanguageSpanish ? "Analizando" : "Analyzing"}
                            </Badge>
                          )}
                          {doc.aiStatus === "completed" && (
                            <Badge variant="default">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              {isLanguageSpanish ? "Completado" : "Completed"}
                            </Badge>
                          )}
                          {doc.aiStatus === "failed" && (
                            <Badge variant="destructive">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              {isLanguageSpanish ? "Error" : "Failed"}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDocument(doc.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Hidden canvas for photo capture */}
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Done Button */}
        {getProgress() === 100 && (
          <div className="mt-6 text-center">
            <Button size="lg" onClick={() => router.push("/")}>
              <CheckCircle className="h-4 w-4 mr-2" />
              {isLanguageSpanish ? "Terminado" : "Done"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
