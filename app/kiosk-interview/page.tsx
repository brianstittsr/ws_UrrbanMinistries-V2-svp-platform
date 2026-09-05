"use client";

import { useState, useMemo } from "react";
import { WelcomeScreen } from "@/components/kiosk/welcome-screen";
import { QuestionScreen } from "@/components/kiosk/question-screen";
import { SectionTransition } from "@/components/kiosk/section-transition";
import { AttestationScreen } from "@/components/kiosk/attestation-screen";
import { SignaturePad } from "@/components/kiosk/signature-pad";
import { DocumentUploadScreen } from "@/components/kiosk/document-upload-screen";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircle, Home, Loader2, LogOut } from "lucide-react";
import { Language } from "@/types/kiosk-interview";
import {
  sections,
  getVisibleQuestions,
} from "@/lib/kiosk-interview-questions";
import { attestationParagraphs } from "@/lib/kiosk-attestation-content";
import { useKioskPersistence } from "@/hooks/use-kiosk-persistence";
import { QaDebugPanel } from "@/components/kiosk/qa-debug-panel";

export default function KioskInterviewPage() {
  const {
    state,
    setState,
    saveProgress,
    loadProgress,
    isSaving,
    lastSaved,
    applicationId,
    createNewApplication,
  } = useKioskPersistence();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pauseDialogOpen, setPauseDialogOpen] = useState(false);

  // QA debug panel is dev/QA only — hidden on the production kiosk unless
  // enabled via NEXT_PUBLIC_KIOSK_QA_PANEL=1 or the ?qa URL parameter.
  const [qaPanelEnabled] = useState(() => {
    if (process.env.NEXT_PUBLIC_KIOSK_QA_PANEL === "1") return true;
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).has("qa");
  });

  const currentSection = sections[state.currentSectionIndex];

  // Questions visible for the current section given the answers so far
  const currentSectionQuestions = useMemo(
    () => (currentSection ? getVisibleQuestions(currentSection, state.answers) : []),
    [currentSection, state.answers]
  );

  // Locate the current question by stable id (falls back to index for
  // sessions persisted before currentQuestionId existed)
  const currentQuestion = useMemo(() => {
    if (!currentSectionQuestions.length) return undefined;
    const byId = state.currentQuestionId
      ? currentSectionQuestions.find((q) => q.id === state.currentQuestionId)
      : undefined;
    if (byId) return byId;
    return currentSectionQuestions[
      Math.min(state.currentQuestionIndex, currentSectionQuestions.length - 1)
    ];
  }, [currentSectionQuestions, state.currentQuestionId, state.currentQuestionIndex]);

  const currentPosInSection = currentQuestion
    ? Math.max(
        0,
        currentSectionQuestions.findIndex((q) => q.id === currentQuestion.id)
      )
    : 0;

  // Progress is computed from the visible (conditional-filtered) questions
  const visibleCounts = useMemo(
    () => sections.map((s) => getVisibleQuestions(s, state.answers).length),
    [state.answers]
  );
  const totalQuestions = visibleCounts.reduce((sum, count) => sum + count, 0);
  const globalQuestionIndex =
    visibleCounts.slice(0, state.currentSectionIndex).reduce((sum, c) => sum + c, 0) +
    currentPosInSection;

  const handleLanguageChange = (lang: Language) => {
    setState((prev) => ({ ...prev, language: lang }));
  };

  // Sum of all income-source answers, used to pre-fill and confirm the
  // total monthly income question
  const incomeSourceFields = [
    "incomeInfo.incomeSources.employment",
    "incomeInfo.incomeSources.unemployment",
    "incomeInfo.incomeSources.retirement",
    "incomeInfo.incomeSources.socialSecurity",
    "incomeInfo.incomeSources.veteran",
    "incomeInfo.incomeSources.other",
  ];
  const calculatedMonthlyTotal = incomeSourceFields.reduce((sum, field) => {
    const raw = String(state.answers[field] ?? "0").replace(/[^0-9.-]/g, "");
    return sum + (parseFloat(raw) || 0);
  }, 0);

  // Household total = patient income + each household member's income
  const calculatedHouseholdTotal = [0, 1, 2, 3, 4].reduce(
    (sum, i) => {
      const raw = String(state.answers[`householdInfo.members[${i}].monthlyIncome`] ?? "0").replace(/[^0-9.-]/g, "");
      return sum + (parseFloat(raw) || 0);
    },
    calculatedMonthlyTotal
  );

  const handleBegin = async () => {
    if (!applicationId) {
      await createNewApplication();
    }
    setState((prev) => ({
      ...prev,
      status: "interview",
      currentSectionIndex: 0,
      currentQuestionIndex: 0,
      currentQuestionId: undefined,
    }));
  };

  const handleResume = async (appId: string): Promise<boolean> => {
    const restored = await loadProgress(appId);
    if (!restored) return false;
    setState((prev) =>
      prev.status === "welcome" ? { ...prev, status: "interview" } : prev
    );
    return true;
  };

  const handleAnswer = (value: any) => {
    if (!currentQuestion) return;
    const fieldPath = currentQuestion.fieldPath;
    setState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [fieldPath]: value,
      },
    }));
  };

  const handleNext = () => {
    setState((prev) => {
      const section = sections[prev.currentSectionIndex];
      if (!section) return prev;

      const list = getVisibleQuestions(section, prev.answers);
      if (!list.length) return prev;

      const idx = prev.currentQuestionId
        ? list.findIndex((q) => q.id === prev.currentQuestionId)
        : Math.min(prev.currentQuestionIndex, list.length - 1);
      const safeIdx = idx >= 0 ? idx : 0;

      // More visible questions in this section
      if (safeIdx < list.length - 1) {
        const nextQ = list[safeIdx + 1];
        return {
          ...prev,
          currentQuestionIndex: safeIdx + 1,
          currentQuestionId: nextQ.id,
        };
      }

      // End of section — advance to the next section that has visible
      // questions (skips e.g. the spouse section for single applicants)
      let nextSectionIdx = prev.currentSectionIndex + 1;
      while (
        nextSectionIdx < sections.length &&
        getVisibleQuestions(sections[nextSectionIdx], prev.answers).length === 0
      ) {
        nextSectionIdx++;
      }

      if (nextSectionIdx >= sections.length) {
        // All sections complete
        return {
          ...prev,
          completedSections: [...prev.completedSections, section.id],
          status: "attestation",
        };
      }

      const nextList = getVisibleQuestions(sections[nextSectionIdx], prev.answers);
      return {
        ...prev,
        completedSections: [...prev.completedSections, section.id],
        currentSectionIndex: nextSectionIdx,
        currentQuestionIndex: 0,
        currentQuestionId: nextList[0]?.id,
        status: "section_transition",
      };
    });
  };

  const handleBack = () => {
    setState((prev) => {
      const section = sections[prev.currentSectionIndex];
      if (!section) return prev;

      const list = getVisibleQuestions(section, prev.answers);
      const idx = prev.currentQuestionId
        ? list.findIndex((q) => q.id === prev.currentQuestionId)
        : Math.min(prev.currentQuestionIndex, list.length - 1);
      const safeIdx = idx >= 0 ? idx : 0;

      if (safeIdx > 0) {
        const prevQ = list[safeIdx - 1];
        return {
          ...prev,
          currentQuestionIndex: safeIdx - 1,
          currentQuestionId: prevQ.id,
        };
      }

      // Start of section — go back to the previous section that has
      // visible questions
      let prevSectionIdx = prev.currentSectionIndex - 1;
      while (
        prevSectionIdx >= 0 &&
        getVisibleQuestions(sections[prevSectionIdx], prev.answers).length === 0
      ) {
        prevSectionIdx--;
      }
      if (prevSectionIdx < 0) return prev;

      const prevSection = sections[prevSectionIdx];
      const prevList = getVisibleQuestions(prevSection, prev.answers);
      return {
        ...prev,
        currentSectionIndex: prevSectionIdx,
        currentQuestionIndex: prevList.length - 1,
        currentQuestionId: prevList[prevList.length - 1]?.id,
        completedSections: prev.completedSections.filter((id) => id !== prevSection.id),
      };
    });
  };

  const handleSkip = () => {
    handleNext();
  };

  const handleSectionTransitionComplete = () => {
    setState((prev) => ({ ...prev, status: "interview" }));
  };

  const handleAttestationComplete = () => {
    setState((prev) => {
      const idx = prev.completedSections.filter((s) => s.startsWith("attestation_")).length;
      if (idx >= attestationParagraphs.length) {
        return { ...prev, status: "signature" };
      }
      return {
        ...prev,
        completedSections: [...prev.completedSections, `attestation_${idx}`],
      };
    });
  };

  const handleSignatureComplete = async (signatureDataUrl: string) => {
    setLoading(true);
    try {
      // Build the attestation record from the acknowledged paragraphs
      const attestations = attestationParagraphs.map((p, i) => ({
        paragraphId: p.id,
        acknowledged: state.completedSections.includes(`attestation_${i}`),
        acknowledgedAt: new Date().toISOString(),
      }));

      // Save application to API
      const response = await fetch("/api/kiosk/spa-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: state.answers,
          signatureDataUrl,
          language: state.language,
          completedSections: state.completedSections,
          attestations,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setState({
          ...state,
          status: "documents",
        });
      } else {
        setError(data.error || "Failed to save application");
      }
    } catch (err) {
      setError("Failed to save application");
    } finally {
      setLoading(false);
    }
  };

  const handleAudio = () => {
    // Use SpeechSynthesis API to read the question aloud
    if ("speechSynthesis" in window && currentQuestion) {
      const text = state.language === "english" ? currentQuestion.labelEn : currentQuestion.labelEs;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = state.language === "english" ? "en-US" : "es-US";
      speechSynthesis.speak(utterance);
    }
  };

  const handleAttestationAudio = () => {
    if ("speechSynthesis" in window && currentAttestation) {
      const text =
        state.language === "english" ? currentAttestation.english : currentAttestation.spanish;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = state.language === "english" ? "en-US" : "es-US";
      speechSynthesis.speak(utterance);
    }
  };

  const handlePauseRequest = () => {
    setPauseDialogOpen(true);
  };

  const handlePauseExit = async () => {
    await saveProgress();
    // Return to the kiosk welcome screen (fresh session)
    window.location.href = "/kiosk-interview";
  };

  // Get current attestation paragraph
  const currentAttestationIndex = state.completedSections.filter((s) => s.startsWith("attestation_")).length;
  const currentAttestation = attestationParagraphs[currentAttestationIndex];

  // Sections with visible questions after the current one (for the
  // transition screen's "remaining" count)
  const remainingSections = visibleCounts
    .slice(state.currentSectionIndex + 1)
    .filter((count) => count > 0).length;

  return (
    <div className="min-h-screen pb-12">
      {/* Welcome Screen */}
      {state.status === "welcome" && (
        <WelcomeScreen
          language={state.language}
          onLanguageChange={handleLanguageChange}
          onBegin={handleBegin}
          onResume={handleResume}
        />
      )}

      {/* Question Screen */}
      {state.status === "interview" && currentQuestion && (
        <QuestionScreen
          key={currentQuestion.id}
          question={currentQuestion}
          answer={state.answers[currentQuestion.fieldPath]}
          language={state.language}
          onAnswer={handleAnswer}
          onNext={handleNext}
          onBack={handleBack}
          onSkip={currentQuestion.required ? undefined : handleSkip}
          onAudio={handleAudio}
          onPause={handlePauseRequest}
          onLanguageChange={handleLanguageChange}
          isSaving={isSaving}
          lastSaved={lastSaved}
          applicationId={applicationId}
          computedValue={
            currentQuestion.id === "incomeInfo_monthlyTotal"
              ? calculatedMonthlyTotal
              : currentQuestion.id === "incomeInfo_yearlyTotal"
              ? calculatedMonthlyTotal * 12
              : currentQuestion.id === "householdInfo_totalHouseholdIncome"
              ? calculatedHouseholdTotal
              : undefined
          }
          progress={{
            current: globalQuestionIndex + 1,
            total: totalQuestions,
            sectionProgress: currentPosInSection + 1,
            sectionTotal: currentSectionQuestions.length,
          }}
        />
      )}

      {/* Section Transition */}
      {state.status === "section_transition" && currentSection && (
        <SectionTransition
          sectionName={state.language === "english" ? currentSection.titleEn : currentSection.titleEs}
          remainingSections={remainingSections}
          language={state.language}
          onNext={handleSectionTransitionComplete}
          autoAdvance={true}
        />
      )}

      {/* Attestation Screen */}
      {state.status === "attestation" && currentAttestation && (
        <AttestationScreen
          paragraph={currentAttestation}
          language={state.language}
          onAcknowledge={handleAttestationComplete}
          onAudio={handleAttestationAudio}
        />
      )}

      {/* Signature Screen */}
      {state.status === "signature" && (
        <SignaturePad
          language={state.language}
          onSignatureComplete={handleSignatureComplete}
          patientId={applicationId || "temp"}
          patientName={`${state.answers["demographics.firstName"] || ""} ${state.answers["demographics.lastName"] || ""}`}
          topazEnabled={true}
          qrEnabled={true}
        />
      )}

      {/* Document Upload Screen (phone camera) */}
      {state.status === "documents" && (
        <DocumentUploadScreen
          language={state.language}
          patientId={applicationId}
          patientName={`${state.answers["demographics.firstName"] || ""} ${state.answers["demographics.lastName"] || ""}`.trim()}
          answers={state.answers}
          onComplete={() =>
            setState((prev) => ({ ...prev, status: "completed" }))
          }
        />
      )}

      {/* Completion Screen */}
      {state.status === "completed" && (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
          <Card className="max-w-md w-full">
            <CardContent className="pt-8 pb-8 text-center">
              <div className="flex justify-center mb-6">
                <div className="h-24 w-24 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-16 w-16 text-green-600" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {state.language === "english" ? "Application Complete!" : "¡Solicitud Completada!"}
              </h1>
              <p className="text-gray-600 mb-6">
                {state.language === "english"
                  ? "Thank you for completing your application. A staff member will be with you shortly."
                  : "Gracias por completar su solicitud. Un miembro del personal estará con usted en breve."}
              </p>
              {applicationId && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-blue-800">
                    {state.language === "english" ? "Application ID:" : "ID de Solicitud:"} {applicationId}
                  </p>
                </div>
              )}
              <Button
                size="lg"
                onClick={() => (window.location.href = "/kiosk-interview")}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Home className="h-5 w-5 mr-2" />
                {state.language === "english" ? "Return Home" : "Volver al Inicio"}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Pause Confirmation Dialog */}
      <Dialog open={pauseDialogOpen} onOpenChange={setPauseDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {state.language === "english" ? "Pause Interview?" : "¿Pausar la Entrevista?"}
            </DialogTitle>
            <DialogDescription>
              {state.language === "english"
                ? "Your progress has been saved automatically. You can return later using your Application ID."
                : "Su progreso se ha guardado automáticamente. Puede regresar más tarde usando su ID de Solicitud."}
            </DialogDescription>
          </DialogHeader>
          {applicationId && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
              <p className="text-xs text-blue-600 mb-1">
                {state.language === "english" ? "Application ID" : "ID de Solicitud"}
              </p>
              <p className="text-lg font-mono font-bold text-blue-900 break-all">
                {applicationId}
              </p>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              size="lg"
              onClick={() => setPauseDialogOpen(false)}
            >
              {state.language === "english" ? "Keep Working" : "Continuar Trabajando"}
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handlePauseExit}
              className="text-orange-700 border-orange-300 hover:bg-orange-50"
            >
              <LogOut className="h-5 w-5 mr-2" />
              {state.language === "english" ? "Save & Exit" : "Guardar y Salir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <p className="text-sm">
                {state.language === "english" ? "Saving..." : "Guardando..."}
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="fixed bottom-16 right-4 max-w-md z-50">
          <Card className="bg-red-50 border-red-200">
            <CardContent className="pt-4">
              <p className="text-sm text-red-800">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => setError(null)}
              >
                {state.language === "english" ? "Dismiss" : "Descartar"}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* QA Debug Panel — dev/QA only, gated behind env flag or ?qa param */}
      {qaPanelEnabled && (
        <QaDebugPanel
          answers={state.answers}
          currentField={currentQuestion?.fieldPath}
        />
      )}
    </div>
  );
}
