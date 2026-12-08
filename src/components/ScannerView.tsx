import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  FileText,
  Loader2,
  Plus,
  Upload,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AuditMode, ChronicCondition, LANGUAGE_OPTIONS, LanguageCode, ScanResult } from '../types';
import { analyzeLabel } from '../services/gemini';
import { compressImageDataUrl } from '../utils/storage';
import { getUiStrings } from '../utils/i18n';

const CameraView: React.FC<{ onCapture: (img: string) => void; onCancel: () => void; label?: string }> = ({
  onCapture,
  onCancel,
  label = 'Align ingredients list inside frame',
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    let active = true;
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (!active) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error('Error accessing camera:', err);
        setCameraError('Camera access was denied or unavailable. Please upload a photo instead.');
      }
    };
    startCamera();
    return () => {
      active = false;
      stopStream();
    };
  }, []);

  const capture = async () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context && videoRef.current.videoWidth > 0) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const rawData = canvasRef.current.toDataURL('image/jpeg', 0.9);
        stopStream();
        const compressed = await compressImageDataUrl(rawData);
        onCapture(compressed);
      }
    }
  };

  if (cameraError) {
    return (
      <div className="aspect-[4/3] bg-[#0F172A] rounded-2xl flex flex-col items-center justify-center p-8 text-center text-white space-y-4">
        <AlertCircle className="w-8 h-8 text-[#F59E0B]" />
        <p className="text-sm max-w-sm text-slate-300">{cameraError}</p>
        <Button onClick={onCancel} className="bg-[#0D9488] hover:bg-[#0F766E] rounded-lg font-semibold">
          Back
        </Button>
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] bg-black rounded-2xl overflow-hidden">
      <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-8 border-2 border-white/50 rounded-xl" />
        <div className="absolute top-4 left-0 right-0 text-center">
          <span className="bg-black/60 text-white text-xs font-medium px-3 py-1 rounded-full">
            {label}
          </span>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
      <div className="absolute bottom-5 left-0 right-0 flex items-center justify-center gap-6 px-6">
        <Button
          type="button"
          variant="ghost"
          aria-label="Cancel camera"
          onClick={() => {
            stopStream();
            onCancel();
          }}
          className="rounded-full w-11 h-11 p-0 bg-black/50 hover:bg-black/70 text-white"
        >
          <X className="w-5 h-5" />
        </Button>

        <button
          type="button"
          onClick={capture}
          aria-label="Capture photo"
          className="w-16 h-16 rounded-full bg-white border-4 border-[#0D9488] flex items-center justify-center shadow-lg"
        >
          <span className="w-11 h-11 rounded-full bg-[#0D9488]" />
        </button>

        <div className="w-11 h-11" />
      </div>
    </div>
  );
};

interface ScannerViewProps {
  onResult: (result: ScanResult) => void;
  onBack: () => void;
  conditions: ChronicCondition[];
  lang: LanguageCode;
  defaultAuditMode: AuditMode;
}

export const ScannerView: React.FC<ScannerViewProps> = ({
  onResult,
  onBack,
  conditions,
  lang,
  defaultAuditMode,
}) => {
  const t = getUiStrings(lang);

  const [scanMode, setScanMode] = useState<'photo' | 'text'>('photo');
  const [auditMode, setAuditMode] = useState<AuditMode>(defaultAuditMode);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [secondaryImage, setSecondaryImage] = useState<string | null>(null);
  const [ingredientsText, setIngredientsText] = useState('');
  const [cameraTarget, setCameraTarget] = useState<'primary' | 'secondary' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const primaryInputRef = useRef<HTMLInputElement>(null);
  const secondaryInputRef = useRef<HTMLInputElement>(null);

  const getLanguageName = (code: LanguageCode) => {
    return LANGUAGE_OPTIONS.find((l) => l.code === code)?.englishName || 'English';
  };

  const readAndCompressFile = (file: File, setter: (data: string) => void) => {
    const reader = new FileReader();
    reader.onloadend = async () => {
      const raw = reader.result as string;
      const compressed = await compressImageDataUrl(raw);
      setter(compressed);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handlePrimaryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readAndCompressFile(file, setImage);
    e.target.value = '';
  };

  const handleSecondaryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readAndCompressFile(file, setSecondaryImage);
    e.target.value = '';
  };

  const handleAnalyze = async () => {
    console.log('--- Initializing Swastha Analysis ---');

    if (scanMode === 'photo') {
      if (!image) {
        console.warn('Analysis Aborted: No image data present');
        setError('Please capture or upload a food label photo first.');
        return;
      }

      const base64Data = image.split(',')[1] || '';
      const sizeInBytes = (base64Data.length * 3) / 4;
      const sizeInMB = sizeInBytes / (1024 * 1024);
      console.log(
        `Payload Metadata: { size: "${sizeInMB.toFixed(2)} MB", format: "${image.split(';')[0]}", hasFrontPack: ${Boolean(
          secondaryImage
        )}, auditMode: "${auditMode}" }`
      );

      if (sizeInMB > 15) {
        console.error('Analysis Aborted: Image size exceeds 15MB limit');
        setError('The image file is too large. Please upload a smaller photo.');
        return;
      }
    } else {
      const trimmed = ingredientsText.trim();
      if (trimmed.length < 10) {
        console.warn('Analysis Aborted: Pasted ingredient text too short');
        setError('Please paste the product name and ingredients list (at least 10 characters).');
        return;
      }
      if (trimmed.length > 15000) {
        console.error('Analysis Aborted: Text payload too large');
        setError('Text is too long. Please paste just the product name and ingredients.');
        return;
      }
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const languageName = getLanguageName(lang);
      console.log('Outgoing Request Payload:', {
        scanMode,
        auditMode,
        conditions,
        languageName,
        hasSecondaryImage: Boolean(secondaryImage),
        timestamp: new Date().toISOString(),
      });

      const result = await analyzeLabel({
        imageData: scanMode === 'photo' ? image || undefined : undefined,
        secondaryImageData: scanMode === 'photo' ? secondaryImage || undefined : undefined,
        ingredientsText: scanMode === 'text' ? ingredientsText.trim() : undefined,
        conditions,
        language: languageName,
        auditMode,
      });

      console.log('API Response Status: 200 (OK)');
      console.log('Data Received:', {
        productName: result.productName,
        rating: result.rating,
        warningsCount: result.warnings?.length ?? 0,
      });

      onResult({
        ...result,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        image: scanMode === 'photo' && image ? image : '',
        secondaryImage: scanMode === 'photo' ? secondaryImage || undefined : undefined,
        scanSource: scanMode === 'photo' ? 'image' : 'text',
        rawIngredientsText: scanMode === 'text' ? ingredientsText.trim() : undefined,
        auditMode,
        language: lang,
        conditions,
        translations: {
          [lang]: {
            productName: result.productName,
            summary: result.summary,
            warnings: result.warnings,
            nutrients: result.nutrients,
            alternatives: result.alternatives,
            marketingClaimCheck: result.marketingClaimCheck ?? null,
          },
        },
      });
    } catch (err: any) {
      console.error('--- Critical Analysis Failure ---');
      console.error('Error Object:', JSON.stringify(err, Object.getOwnPropertyNames(err)));
      console.error('Error Message:', err?.message);
      setError(
        err?.message ||
          'Failed to scan label. Please ensure the ingredients are clearly visible and try again.'
      );
    } finally {
      setIsAnalyzing(false);
      console.log('--- Analysis Termination Complete ---');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Button
          variant="ghost"
          onClick={onBack}
          className="text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white rounded-lg px-3 h-10"
        >
          <ArrowLeft className="mr-2 w-4 h-4" /> {t.back}
        </Button>

        <div className="flex items-center gap-1 bg-[#F1F5F9] dark:bg-[#1E293B] p-1 rounded-lg" role="group" aria-label="Audit depth">
          <button
            type="button"
            onClick={() => setAuditMode('fast')}
            aria-pressed={auditMode === 'fast'}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              auditMode === 'fast'
                ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-white shadow-xs'
                : 'text-[#475569] dark:text-[#94A3B8]'
            }`}
          >
            {t.fastMode}
          </button>
          <button
            type="button"
            onClick={() => setAuditMode('deep')}
            aria-pressed={auditMode === 'deep'}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              auditMode === 'deep'
                ? 'bg-[#0D9488] text-white'
                : 'text-[#475569] dark:text-[#94A3B8]'
            }`}
          >
            {t.deepAuditMode}
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-2 bg-[#F1F5F9] dark:bg-[#1E293B] p-1 rounded-xl" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={scanMode === 'photo'}
          onClick={() => {
            setScanMode('photo');
            setError(null);
          }}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
            scanMode === 'photo'
              ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-white shadow-xs'
              : 'text-[#475569] dark:text-[#94A3B8]'
          }`}
        >
          <Camera className="w-4 h-4" /> {t.tabPhoto}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scanMode === 'text'}
          onClick={() => {
            setScanMode('text');
            setCameraTarget(null);
            setError(null);
          }}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
            scanMode === 'text'
              ? 'bg-white dark:bg-[#111827] text-[#0F172A] dark:text-white shadow-xs'
              : 'text-[#475569] dark:text-[#94A3B8]'
          }`}
        >
          <FileText className="w-4 h-4" /> {t.tabPaste}
        </button>
      </div>

      <Card className="border-[#E2E8F0] dark:border-[#1E293B] shadow-sm rounded-2xl overflow-hidden bg-white dark:bg-[#111827]">
        <CardContent className="p-0">
          {scanMode === 'photo' ? (
            cameraTarget ? (
              <CameraView
                onCapture={(img) => {
                  if (cameraTarget === 'primary') setImage(img);
                  else setSecondaryImage(img);
                  setCameraTarget(null);
                  setError(null);
                }}
                onCancel={() => setCameraTarget(null)}
              />
            ) : !image ? (
              <div className="p-8 md:p-12 flex flex-col items-center justify-center text-center space-y-5">
                <div className="w-14 h-14 bg-[#F0FDFA] dark:bg-[#134E4A]/50 rounded-2xl flex items-center justify-center">
                  <Camera className="w-7 h-7 text-[#0D9488]" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">
                    {t.scanFoodLabelTitle}
                  </h2>
                  <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-sm">
                    {t.scanFoodLabelDesc}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm pt-2">
                  <Button
                    onClick={() => setCameraTarget('primary')}
                    className="flex-1 bg-[#0D9488] hover:bg-[#0F766E] text-white h-12 rounded-xl font-semibold"
                  >
                    <Camera className="mr-2 w-4 h-4" /> {t.openCamera}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => primaryInputRef.current?.click()}
                    className="flex-1 rounded-xl border-[#CBD5E1] dark:border-[#334155] h-12 font-semibold dark:text-white"
                  >
                    <Upload className="mr-2 w-4 h-4" /> {t.uploadPhoto}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="relative">
                <div className="relative aspect-[4/3] bg-black">
                  <img src={image} alt="Uploaded food label" className="w-full h-full object-contain" />
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={t.remove}
                    className="absolute top-3 right-3 rounded-full bg-white/90 hover:bg-white dark:bg-[#111827]/90"
                    onClick={() => {
                      setImage(null);
                      setSecondaryImage(null);
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>

                  {isAnalyzing && (
                    <div
                      className="absolute inset-0 bg-white/90 dark:bg-[#0B1120]/90 flex flex-col items-center justify-center p-6 text-center"
                      aria-live="polite"
                    >
                      <Loader2 className="w-9 h-9 text-[#0D9488] animate-spin mb-3" />
                      <p className="font-semibold text-base text-[#0F172A] dark:text-white">
                        {auditMode === 'deep' ? t.runningDeepAudit : t.analyzingIngredients}
                      </p>
                    </div>
                  )}
                </div>

                {!isAnalyzing && (
                  <div className="px-5 py-3 bg-[#F8FAFC] dark:bg-[#0B1120] border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                      {secondaryImage ? t.frontPackAdded : t.optionalFrontPack}
                    </span>
                    {secondaryImage ? (
                      <button
                        type="button"
                        onClick={() => setSecondaryImage(null)}
                        className="text-xs font-semibold text-[#DC2626] hover:underline"
                      >
                        {t.remove}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => secondaryInputRef.current?.click()}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:underline"
                      >
                        <Plus className="w-3.5 h-3.5" /> {t.addPhoto}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="p-6 space-y-3 relative">
              <label htmlFor="ingredients-input" className="block text-sm font-semibold text-[#0F172A] dark:text-white">
                {t.pasteLabelTitle}
              </label>
              <textarea
                id="ingredients-input"
                value={ingredientsText}
                onChange={(e) => {
                  setIngredientsText(e.target.value);
                  setError(null);
                }}
                rows={7}
                placeholder={t.pastePlaceholder}
                className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] p-4 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0D9488] resize-none"
              />
              {isAnalyzing && (
                <div
                  className="absolute inset-0 bg-white/90 dark:bg-[#0B1120]/90 flex flex-col items-center justify-center p-6 text-center"
                  aria-live="polite"
                >
                  <Loader2 className="w-9 h-9 text-[#0D9488] animate-spin mb-3" />
                  <p className="font-semibold text-base text-[#0F172A] dark:text-white">
                    {t.analyzingIngredients}
                  </p>
                </div>
              )}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mx-6 mb-4 bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 border border-[#FECACA] dark:border-[#991B1B] p-3.5 rounded-xl flex items-center gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
              <p className="text-xs font-medium text-[#991B1B] dark:text-[#FECACA]">{error}</p>
            </div>
          )}
        </CardContent>

        {((scanMode === 'photo' && image) || scanMode === 'text') && !isAnalyzing && (
          <div className="p-5 bg-[#F8FAFC] dark:bg-[#0B1120] border-t border-[#E2E8F0] dark:border-[#1E293B] flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                if (scanMode === 'photo') {
                  setImage(null);
                  setSecondaryImage(null);
                } else {
                  setIngredientsText('');
                }
                setError(null);
              }}
              className="flex-1 rounded-xl h-12 font-semibold border-[#CBD5E1] dark:border-[#334155] dark:text-white"
            >
              {scanMode === 'photo' ? t.retake : t.clear}
            </Button>
            <Button
              onClick={handleAnalyze}
              className="flex-[2] bg-[#0D9488] hover:bg-[#0F766E] text-white h-12 rounded-xl font-semibold text-sm"
            >
              {t.analyzeLabel}
            </Button>
          </div>
        )}
      </Card>

      <input
        type="file"
        ref={primaryInputRef}
        className="hidden"
        accept="image/*"
        onChange={handlePrimaryFileChange}
      />
      <input
        type="file"
        ref={secondaryInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleSecondaryFileChange}
      />
    </div>
  );
};
