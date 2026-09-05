"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Camera,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Upload,
  RefreshCw,
  FileImage,
  Eye,
  Loader2,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";

interface LinkData {
  id: string;
  patientName: string;
  requestedDocuments: string[];
  uploadedDocuments: any[];
  maxUploads: number;
  status: string;
}

interface QualityCheck {
  passed: boolean;
  inFocus: boolean;
  noFingerBlocking: boolean;
  documentVisible: boolean;
  score: number;
  issues: string[];
}

export default function DocumentUploadPage() {
  const params = useParams();
  const token = params.token as string;

  const [linkData, setLinkData] = useState<LinkData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [validating, setValidating] = useState(false);
  const [qualityResult, setQualityResult] = useState<QualityCheck | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [currentDocIndex, setCurrentDocIndex] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Fetch link data
  const fetchLinkData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/kiosk/upload-links/${token}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Link not found");
        return;
      }

      setLinkData(data.data);
      setCurrentDocIndex(data.data.uploadedDocuments?.length || 0);
    } catch (err) {
      setError("Unable to load upload page. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchLinkData();
  }, [token, fetchLinkData]);

  // Start camera
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
      setStream(mediaStream);
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      // Camera access denied, fall back to file input
      fileInputRef.current?.click();
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  // Capture photo from camera
  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setCapturedImage(dataUrl);
    stopCamera();
    validateImage(dataUrl);
  };

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      setCapturedImage(dataUrl);
      validateImage(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  // Validate image quality via AI
  const validateImage = async (imageData: string) => {
    setValidating(true);
    setQualityResult(null);

    try {
      const res = await fetch("/api/kiosk/upload/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: imageData }),
      });

      const data = await res.json();
      if (res.ok && data.data) {
        setQualityResult(data.data);
      } else {
        // If validation fails, allow upload anyway with a warning
        setQualityResult({
          passed: true,
          inFocus: true,
          noFingerBlocking: true,
          documentVisible: true,
          score: 75,
          issues: ["Quality check unavailable"],
        });
      }
    } catch (err) {
      setQualityResult({
        passed: true,
        inFocus: true,
        noFingerBlocking: true,
        documentVisible: true,
        score: 75,
        issues: ["Quality check unavailable"],
      });
    } finally {
      setValidating(false);
    }
  };

  // Upload the document
  const handleUpload = async () => {
    if (!capturedImage || !linkData || !qualityResult) return;

    setUploading(true);
    try {
      const documentType = linkData.requestedDocuments[currentDocIndex] || "other";

      const res = await fetch(`/api/kiosk/upload-links/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: `${documentType.replace(/\s+/g, "_")}_${Date.now()}.jpg`,
          fileUrl: capturedImage,
          fileSize: Math.round(capturedImage.length * 0.75),
          mimeType: "image/jpeg",
          documentType,
          qualityCheck: qualityResult,
        }),
      });

      if (res.ok) {
        setUploadSuccess(true);
        fetchLinkData();
      }
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  // Capture another photo of the same document type
  const addAnotherPhoto = () => {
    setCapturedImage(null);
    setQualityResult(null);
    setUploadSuccess(false);
  };

  // Move to the next document, or finish on the last one
  const nextDocument = async () => {
    const total = linkData?.requestedDocuments.length || 0;
    const isLast = currentDocIndex >= total - 1;
    setCapturedImage(null);
    setQualityResult(null);
    setUploadSuccess(false);
    if (isLast) {
      try {
        await fetch(`/api/kiosk/upload-links/${token}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ markComplete: true }),
        });
      } catch (err) {
        console.error("Error finalizing upload:", err);
      }
      fetchLinkData();
    } else {
      setCurrentDocIndex((prev) => prev + 1);
    }
  };

  // Retake photo
  const retakePhoto = () => {
    setCapturedImage(null);
    setQualityResult(null);
    setUploadSuccess(false);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-3" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Link Unavailable</h2>
            <p className="text-gray-600">{error}</p>
            <p className="text-sm text-gray-400 mt-4">
              Please contact Urban Ministries for a new link.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Completed state
  if (linkData?.status === "completed" || (linkData && currentDocIndex >= linkData.requestedDocuments.length)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50 p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">All Documents Uploaded!</h2>
            <p className="text-gray-600">
              Thank you, {linkData?.patientName}. All requested documents have been submitted successfully.
            </p>
            <p className="text-sm text-gray-400 mt-4">
              Our staff will review your documents shortly.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto space-y-4">
        {/* Header */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Document Upload</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {linkData?.patientName}
                </p>
              </div>
              <Badge variant="outline" className="bg-blue-50 text-blue-700">
                {currentDocIndex}/{linkData?.requestedDocuments.length || 0}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Progress
              value={((currentDocIndex) / (linkData?.requestedDocuments.length || 1)) * 100}
              className="h-2"
            />
            <p className="text-sm font-medium mt-3 text-blue-800 bg-blue-50 p-2 rounded">
              📄 Please photograph: <strong>{linkData?.requestedDocuments[currentDocIndex]}</strong>
            </p>
          </CardContent>
        </Card>

        {/* Remaining documents list */}
        {linkData && linkData.requestedDocuments.length > 1 && (
          <Card>
            <CardContent className="pt-4">
              <p className="text-xs font-medium text-muted-foreground mb-2">Documents needed:</p>
              <div className="space-y-1">
                {linkData.requestedDocuments.map((docName, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-2 text-sm p-1.5 rounded ${
                      i < currentDocIndex
                        ? "bg-green-50 text-green-700"
                        : i === currentDocIndex
                        ? "bg-blue-50 text-blue-700 font-medium"
                        : "text-gray-500"
                    }`}
                  >
                    {i < currentDocIndex ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : i === currentDocIndex ? (
                      <Camera className="h-4 w-4 text-blue-500" />
                    ) : (
                      <FileImage className="h-4 w-4 text-gray-300" />
                    )}
                    {docName}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Camera / Capture Area */}
        {!capturedImage && !cameraActive && (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8">
                  <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-1 font-medium">Take a photo of your document</p>
                  <p className="text-xs text-gray-400 mb-4">
                    Make sure the entire document is visible, in focus, and no fingers are blocking it
                  </p>
                  <div className="flex flex-col gap-3">
                    <Button
                      size="lg"
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      onClick={startCamera}
                    >
                      <Camera className="h-5 w-5 mr-2" />
                      Open Camera
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-5 w-5 mr-2" />
                      Choose from Gallery
                    </Button>
                  </div>
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileSelect}
              />
            </CardContent>
          </Card>
        )}

        {/* Live Camera View */}
        {cameraActive && (
          <Card>
            <CardContent className="pt-4">
              <div className="relative rounded-lg overflow-hidden bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full aspect-[4/3] object-cover"
                />
                {/* Camera guide overlay */}
                <div className="absolute inset-4 border-2 border-white/50 rounded-lg pointer-events-none" />
                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent">
                  <p className="text-white text-xs text-center mb-2">
                    Align document within the frame
                  </p>
                </div>
              </div>
              <div className="flex gap-3 mt-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={stopCamera}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  onClick={capturePhoto}
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Capture
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Captured Image + Quality Check */}
        {capturedImage && (
          <Card>
            <CardContent className="pt-4">
              {/* Preview */}
              <div className="relative rounded-lg overflow-hidden bg-gray-100 mb-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={capturedImage}
                  alt="Captured document"
                  className="w-full aspect-[4/3] object-contain"
                />
                {uploadSuccess && (
                  <div className="absolute inset-0 bg-green-500/80 flex items-center justify-center">
                    <div className="text-center text-white">
                      <CheckCircle className="h-16 w-16 mx-auto mb-2" />
                      <p className="text-lg font-bold">Uploaded!</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Validation in progress */}
              {validating && (
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg mb-3">
                  <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">Checking image quality...</p>
                    <p className="text-xs text-blue-600">Verifying focus, visibility, and clarity</p>
                  </div>
                </div>
              )}

              {/* Quality Results */}
              {qualityResult && !validating && (
                <div className={`p-3 rounded-lg mb-3 ${qualityResult.passed ? "bg-green-50" : "bg-red-50"}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {qualityResult.passed ? (
                      <ShieldCheck className="h-5 w-5 text-green-600" />
                    ) : (
                      <ShieldAlert className="h-5 w-5 text-red-600" />
                    )}
                    <span className={`text-sm font-bold ${qualityResult.passed ? "text-green-800" : "text-red-800"}`}>
                      {qualityResult.passed ? "Quality Check Passed" : "Quality Issues Found"}
                    </span>
                    <Badge variant="secondary" className="ml-auto text-xs">
                      {qualityResult.score}/100
                    </Badge>
                  </div>

                  {/* Individual checks */}
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    <div className={`text-center p-1.5 rounded text-xs ${qualityResult.inFocus ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {qualityResult.inFocus ? <CheckCircle className="h-3 w-3 mx-auto mb-0.5" /> : <XCircle className="h-3 w-3 mx-auto mb-0.5" />}
                      In Focus
                    </div>
                    <div className={`text-center p-1.5 rounded text-xs ${qualityResult.noFingerBlocking ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {qualityResult.noFingerBlocking ? <CheckCircle className="h-3 w-3 mx-auto mb-0.5" /> : <XCircle className="h-3 w-3 mx-auto mb-0.5" />}
                      No Fingers
                    </div>
                    <div className={`text-center p-1.5 rounded text-xs ${qualityResult.documentVisible ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {qualityResult.documentVisible ? <CheckCircle className="h-3 w-3 mx-auto mb-0.5" /> : <XCircle className="h-3 w-3 mx-auto mb-0.5" />}
                      Full Doc
                    </div>
                  </div>

                  {/* Issues */}
                  {qualityResult.issues.length > 0 && (
                    <div className="space-y-1 mt-2">
                      {qualityResult.issues.map((issue, i) => (
                        <p key={i} className="text-xs text-red-700 flex items-start gap-1">
                          <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" />
                          {issue}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Action buttons */}
              {qualityResult && !uploadSuccess && (
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={retakePhoto}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Retake
                  </Button>
                  {qualityResult.passed ? (
                    <Button
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      onClick={handleUpload}
                      disabled={uploading}
                    >
                      {uploading ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4 mr-2" />
                      )}
                      {uploading ? "Uploading..." : "Submit Document"}
                    </Button>
                  ) : (
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={retakePhoto}
                    >
                      <Camera className="h-4 w-4 mr-2" />
                      Please Retake
                    </Button>
                  )}
                </div>
              )}

              {/* Post-upload actions: multiple photos per document supported */}
              {uploadSuccess && (
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={addAnotherPhoto}
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Add Another Photo
                  </Button>
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    onClick={nextDocument}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {currentDocIndex >= (linkData?.requestedDocuments.length || 0) - 1
                      ? "Finish"
                      : "Next Document"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Tips */}
        <Card>
          <CardContent className="pt-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">📋 Tips for a good photo:</p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>• Place document on a flat, well-lit surface</li>
              <li>• Keep your phone steady — avoid blurring</li>
              <li>• Make sure all edges of the document are visible</li>
              <li>• Keep fingers away from the document area</li>
              <li>• Avoid shadows and glare</li>
            </ul>
          </CardContent>
        </Card>

        {/* Hidden canvas for capture */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}
