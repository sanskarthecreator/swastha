import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe,
  Loader2,
  Maximize2,
  MessageSquare,
  Printer,
  Send,
  Share2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  ChatMessage,
  LANGUAGE_OPTIONS,
  LanguageCode,
  ScanResult,
  WebVerificationResult,
} from '../types';
import {
  generateVerdictAudio,
  streamLabelChat,
  translateScanResult,
  verifyProductOnline,
} from '../services/gemini';
import { getQuickCommerceTarget, shareScanResult } from '../utils/quickCommerce';
import { getUiStrings, SPEECH_LOCALE_BY_LANG } from '../utils/i18n';

interface ResultViewProps {
  result: ScanResult;
  lang: LanguageCode;
  onBack: () => void;
  onUpdateResult: (updated: ScanResult) => void;
}

export const ResultView: React.FC<ResultViewProps> = ({
  result,
  lang,
  onBack,
  onUpdateResult,
}) => {
  const t = getUiStrings(lang);

  const [isImageExpanded, setIsImageExpanded] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'shared'>('idle');
  const [isTranslating, setIsTranslating] = useState(false);

  // Voice readout
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  // On-demand secondary tools
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isStreamingChat, setIsStreamingChat] = useState(false);

  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const languageName =
    LANGUAGE_OPTIONS.find((l) => l.code === lang)?.englishName || 'English';

  const sourceLang: LanguageCode = result.language || 'EN';
  const translatedFields = result.translations?.[lang];

  // Active localized view of the scan result
  const activeResult: ScanResult = translatedFields
    ? {
        ...result,
        productName: translatedFields.productName,
        summary: translatedFields.summary,
        warnings: translatedFields.warnings,
        nutrients: translatedFields.nutrients,
        alternatives: translatedFields.alternatives,
        marketingClaimCheck: translatedFields.marketingClaimCheck ?? null,
      }
    : result;

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAudioStatus('idle');
  };

  // Reset cached voice audio whenever result OR selected language changes
  useEffect(() => {
    stopAudio();
    if (audioUrlRef.current?.startsWith('blob:')) {
      URL.revokeObjectURL(audioUrlRef.current);
    }
    audioUrlRef.current = null;

    return () => {
      stopAudio();
      if (audioUrlRef.current?.startsWith('blob:')) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      audioUrlRef.current = null;
    };
  }, [result.id, lang]);

  // Reset chat when switching to a different scan
  useEffect(() => {
    setChatMessages([]);
    setShowChat(false);
  }, [result.id]);

  // Automatically translate the scanned result when user switches language
  useEffect(() => {
    if (lang === sourceLang || result.translations?.[lang]) {
      setIsTranslating(false);
      return;
    }

    let cancelled = false;
    const runTranslation = async () => {
      setIsTranslating(true);
      try {
        const translated = await translateScanResult(result, languageName);
        if (cancelled) return;
        onUpdateResult({
          ...result,
          translations: {
            ...(result.translations || {}),
            [sourceLang]: result.translations?.[sourceLang] || {
              productName: result.productName,
              summary: result.summary,
              warnings: result.warnings,
              nutrients: result.nutrients,
              alternatives: result.alternatives,
              marketingClaimCheck: result.marketingClaimCheck ?? null,
            },
            [lang]: translated,
          },
        });
      } catch (err) {
        console.error('Result translation failed:', err);
      } finally {
        if (!cancelled) setIsTranslating(false);
      }
    };

    runTranslation();
    return () => {
      cancelled = true;
    };
  }, [result.id, lang]);

  const handleToggleAudio = async () => {
    if (audioStatus === 'playing') {
      stopAudio();
      return;
    }
    if (audioStatus === 'loading') return;

    setAudioStatus('loading');
    try {
      if (!audioUrlRef.current) {
        audioUrlRef.current = await generateVerdictAudio(activeResult, languageName);
      }
      const audio = new Audio(audioUrlRef.current);
      audioRef.current = audio;
      audio.onended = () => setAudioStatus('idle');
      audio.onerror = () => setAudioStatus('idle');
      await audio.play();
      setAudioStatus('playing');
    } catch (err) {
      console.warn('TTS fallback to browser speech:', err);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(
          `${activeResult.productName}. ${activeResult.summary}`
        );
        utterance.lang = SPEECH_LOCALE_BY_LANG[lang] || 'en-IN';
        utterance.onend = () => setAudioStatus('idle');
        utterance.onerror = () => setAudioStatus('idle');
        window.speechSynthesis.speak(utterance);
        setAudioStatus('playing');
      } else {
        setAudioStatus('idle');
      }
    }
  };

  const handleVerifyOnline = async () => {
    setIsVerifying(true);
    setVerifyError(null);
    try {
      const verification: WebVerificationResult = await verifyProductOnline(
        activeResult.productName,
        activeResult.conditions,
        languageName
      );
      onUpdateResult({
        ...result,
        webVerification: verification,
      });
    } catch (err) {
      console.error('Web verification failed:', err);
      setVerifyError('Could not verify online right now. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleAskQuestion = async (questionText?: string) => {
    const query = (questionText ?? chatInput).trim();
    if (!query || isStreamingChat) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const historySnapshot = [...chatMessages];

    setChatMessages([
      ...historySnapshot,
      userMsg,
      { id: assistantId, role: 'assistant', content: '' },
    ]);
    setChatInput('');
    setIsStreamingChat(true);

    try {
      await streamLabelChat(activeResult, historySnapshot, query, languageName, (fullText) => {
        setChatMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: fullText } : m))
        );
      });
    } catch (err) {
      console.error('Chat error:', err);
      setChatMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: 'Unable to reach Swastha right now. Please try again.' }
            : m
        )
      );
    } finally {
      setIsStreamingChat(false);
    }
  };

  const handleShare = async () => {
    const outcome = await shareScanResult(activeResult);
    if (outcome === 'copied' || outcome === 'shared') {
      setShareState(outcome);
      setTimeout(() => setShareState('idle'), 2000);
    }
  };

  const ratingConfig =
    activeResult.rating === 'green'
      ? {
          badge: 'bg-[#F0FDFA] dark:bg-[#134E4A]/50 text-[#0F766E] dark:text-[#5EEAD4] border-[#0D9488]/30',
          summaryColor: 'text-[#0F766E] dark:text-[#5EEAD4]',
          label: t.safe,
        }
      : activeResult.rating === 'yellow'
      ? {
          badge: 'bg-[#FFFBEB] dark:bg-[#78350F]/40 text-[#B45309] dark:text-[#FCD34D] border-[#F59E0B]/40',
          summaryColor: 'text-[#B45309] dark:text-[#FCD34D]',
          label: t.caution,
        }
      : {
          badge: 'bg-[#FEF2F2] dark:bg-[#7F1D1D]/40 text-[#B91C1C] dark:text-[#FCA5A5] border-[#EF4444]/40',
          summaryColor: 'text-[#B91C1C] dark:text-[#FCA5A5]',
          label: t.avoid,
        };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Button
          variant="ghost"
          onClick={onBack}
          className="text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white rounded-lg px-3 h-10"
        >
          <ArrowLeft className="mr-2 w-4 h-4" /> {t.back}
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {isTranslating && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D9488] mr-1" aria-live="polite">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> {t.translatingResult}
            </span>
          )}

          <Button
            variant="outline"
            onClick={handleToggleAudio}
            disabled={audioStatus === 'loading' || isTranslating}
            className="rounded-lg border-[#CBD5E1] dark:border-[#334155] text-xs font-semibold h-10"
          >
            {audioStatus === 'loading' ? (
              <Loader2 className="w-4 h-4 mr-1.5 animate-spin text-[#0D9488]" />
            ) : audioStatus === 'playing' ? (
              <VolumeX className="w-4 h-4 mr-1.5 text-[#0D9488]" />
            ) : (
              <Volume2 className="w-4 h-4 mr-1.5 text-[#0D9488]" />
            )}
            {audioStatus === 'loading'
              ? t.loadingVoice
              : audioStatus === 'playing'
              ? t.stop
              : t.listen}
          </Button>

          <Button
            variant="outline"
            onClick={handleShare}
            className="rounded-lg border-[#CBD5E1] dark:border-[#334155] text-xs font-semibold h-10"
          >
            {shareState !== 'idle' ? (
              <Check className="w-4 h-4 mr-1.5 text-[#0D9488]" />
            ) : (
              <Share2 className="w-4 h-4 mr-1.5" />
            )}
            {shareState === 'copied'
              ? t.copied
              : shareState === 'shared'
              ? t.shared
              : t.share}
          </Button>

          <Button
            variant="outline"
            onClick={() => window.print()}
            className="rounded-lg border-[#CBD5E1] dark:border-[#334155] text-xs font-semibold h-10"
          >
            <Printer className="w-4 h-4 mr-1.5" /> {t.printPdf}
          </Button>
        </div>
      </div>

      {/* Main Two-Column Wide Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left 8 Columns: Verdict, Harmful Elements / Safe Card, Optional Tools */}
        <div className="lg:col-span-8 space-y-8">
          <Card className="border-[#E2E8F0] dark:border-[#1E293B] shadow-sm rounded-2xl bg-white dark:bg-[#111827]">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row gap-8">
                {activeResult.image ? (
                  <div className="w-full md:w-52 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsImageExpanded(true)}
                      aria-label="Expand product photo"
                      className="w-full aspect-square rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#334155] relative group block"
                    >
                      <img
                        src={activeResult.image}
                        alt={activeResult.productName}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-2 right-2 bg-black/60 text-white p-1.5 rounded-lg">
                        <Maximize2 className="w-4 h-4" />
                      </span>
                    </button>
                  </div>
                ) : null}

                <div className="flex-1 space-y-5 min-w-0">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-md border text-xs font-bold uppercase tracking-wide ${ratingConfig.badge}`}
                      >
                        {ratingConfig.label}
                      </span>
                      <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                        {activeResult.timestamp
                          ? new Date(activeResult.timestamp).toLocaleDateString()
                          : ''}
                      </span>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-bold text-[#0F172A] dark:text-white tracking-tight leading-tight break-words">
                      {activeResult.productName || 'Unknown Product'}
                    </h1>

                    <p className={`text-xl md:text-2xl font-semibold leading-snug ${ratingConfig.summaryColor}`}>
                      {activeResult.summary || 'No summary available.'}
                    </p>
                  </div>

                  {/* Simple, well-spaced nutrient numbers */}
                  {activeResult.nutrients && activeResult.nutrients.length > 0 && (
                    <div className="flex flex-wrap gap-x-10 gap-y-4 pt-5 border-t border-[#F1F5F9] dark:border-[#1E293B]">
                      {activeResult.nutrients.slice(0, 4).map((n, i) => (
                        <div key={i} className="space-y-1 min-w-[88px]">
                          <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                            {n.label}
                          </p>
                          <p
                            className={`text-xl font-bold whitespace-nowrap ${
                              n.impact === 'positive'
                                ? 'text-[#0D9488]'
                                : n.impact === 'negative'
                                ? 'text-[#DC2626]'
                                : 'text-[#0F172A] dark:text-white'
                            }`}
                          >
                            {n.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Misleading Front-of-Pack Claim */}
          {activeResult.marketingClaimCheck?.isMisleading && (
            <div className="p-5 rounded-xl bg-[#FFFBEB] dark:bg-[#78350F]/30 border border-[#F59E0B]/40 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wide text-[#B45309] dark:text-[#FCD34D]">
                {t.labelClaimCheck}
              </p>
              <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                &ldquo;{activeResult.marketingClaimCheck.claim}&rdquo; — {activeResult.marketingClaimCheck.reality}
              </p>
            </div>
          )}

          {/* Harmful Elements OR Safe To Consume */}
          {activeResult.rating !== 'green' ? (
            <section className="space-y-4" aria-label={t.harmfulElements}>
              <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">
                {t.harmfulElements} ({(activeResult.warnings || []).length})
              </h2>

              <div className="space-y-3">
                {activeResult.warnings?.map((warning, i) => (
                  <div
                    key={i}
                    className="p-5 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] border-l-4 border-l-[#DC2626] rounded-xl space-y-1"
                  >
                    <p className="text-base font-bold text-[#0F172A] dark:text-white">
                      {warning.name}
                    </p>
                    <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                      {warning.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <div className="p-8 bg-[#F0FDFA] dark:bg-[#134E4A]/30 rounded-2xl border border-[#0D9488]/25 flex items-center gap-4">
              <CheckCircle2 className="w-10 h-10 text-[#0D9488] shrink-0" />
              <div>
                <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">
                  {t.safeToConsumeTitle}
                </h2>
                <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
                  {t.safeToConsumeDesc}
                </p>
              </div>
            </div>
          )}

          {/* Optional On-Demand Tools */}
          <div className="space-y-4 pt-2 no-print">
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => setShowChat((prev) => !prev)}
                aria-expanded={showChat}
                className="rounded-xl border-[#CBD5E1] dark:border-[#334155] text-sm font-semibold h-10"
              >
                <MessageSquare className="w-4 h-4 mr-2 text-[#0D9488]" />
                {t.askFollowUp}
                {showChat ? (
                  <ChevronUp className="w-4 h-4 ml-2" />
                ) : (
                  <ChevronDown className="w-4 h-4 ml-2" />
                )}
              </Button>

              {!result.webVerification && (
                <Button
                  variant="outline"
                  onClick={handleVerifyOnline}
                  disabled={isVerifying}
                  className="rounded-xl border-[#CBD5E1] dark:border-[#334155] text-sm font-semibold h-10"
                >
                  {isVerifying ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin text-[#0D9488]" />
                  ) : (
                    <Globe className="w-4 h-4 mr-2 text-[#0D9488]" />
                  )}
                  {isVerifying ? t.checkingWeb : t.verifyOnline}
                </Button>
              )}
            </div>

            {verifyError && (
              <p role="alert" className="text-xs font-medium text-[#DC2626] flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" /> {verifyError}
              </p>
            )}

            {result.webVerification && (
              <Card className="border-[#E2E8F0] dark:border-[#1E293B] rounded-xl bg-white dark:bg-[#111827]">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#0D9488]">
                    <Globe className="w-4 h-4" /> {t.webVerification}
                  </div>
                  <div className="text-sm text-[#334155] dark:text-[#CBD5E1] prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{result.webVerification.summary}</ReactMarkdown>
                  </div>
                  {result.webVerification.sources.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F1F5F9] dark:border-[#1E293B]">
                      {result.webVerification.sources.map((src, idx) => (
                        <a
                          key={idx}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#0D9488] hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" /> {src.title}
                        </a>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {showChat && (
              <Card className="border-[#E2E8F0] dark:border-[#1E293B] rounded-xl bg-white dark:bg-[#111827]">
                <CardContent className="p-5 space-y-4">
                  {chatMessages.length > 0 && (
                    <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                      {chatMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                              msg.role === 'user'
                                ? 'bg-[#0D9488] text-white'
                                : 'bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 border border-[#E2E8F0] dark:border-[#1E293B] prose prose-sm dark:prose-invert max-w-none'
                            }`}
                          >
                            {msg.role === 'assistant' ? (
                              msg.content ? (
                                <ReactMarkdown>{msg.content}</ReactMarkdown>
                              ) : (
                                <span className="inline-flex items-center gap-2 text-xs text-[#64748B]">
                                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0D9488]" /> {t.answering}
                                </span>
                              )
                            ) : (
                              msg.content
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAskQuestion();
                    }}
                    className="flex gap-2"
                  >
                    <label htmlFor="label-followup-input" className="sr-only">
                      {t.askFollowUp}
                    </label>
                    <Input
                      id="label-followup-input"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder={t.askPlaceholder}
                      className="rounded-lg border-[#CBD5E1] dark:border-[#334155] dark:bg-[#0B1120] h-10"
                      disabled={isStreamingChat}
                    />
                    <Button
                      type="submit"
                      aria-label={t.askFollowUp}
                      disabled={!chatInput.trim() || isStreamingChat}
                      className="bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-lg h-10 px-4"
                    >
                      {isStreamingChat ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Right 4 Columns: Safe Swaps */}
        <aside className="lg:col-span-4 space-y-4" aria-label={t.safeSwapsTitle}>
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">{t.safeSwapsTitle}</h2>
          <div className="space-y-4">
            {activeResult.alternatives?.map((alt, i) => {
              const searchQueryName =
                result.translations?.EN?.alternatives?.[i]?.name ||
                result.alternatives?.[i]?.name ||
                alt.name;
              const target = getQuickCommerceTarget(searchQueryName, i);
              return (
                <Card
                  key={i}
                  className="border-[#E2E8F0] dark:border-[#1E293B] rounded-xl bg-white dark:bg-[#111827] shadow-xs"
                >
                  <CardContent className="p-5 space-y-3">
                    <h3 className="font-bold text-[#0F172A] dark:text-white text-base">
                      {alt.name}
                    </h3>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                      {alt.reason}
                    </p>
                    <a
                      href={target.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120] hover:bg-[#0D9488] text-[#0F172A] dark:text-white hover:text-white border border-[#CBD5E1] dark:border-[#334155] hover:border-[#0D9488] rounded-lg h-10 text-xs font-semibold transition-colors"
                    >
                      {t.findOn} {target.platformName} <ExternalLink className="ml-1.5 w-3.5 h-3.5" />
                    </a>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Expanded Image Lightbox */}
      {isImageExpanded && activeResult.image && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Expanded product image"
          className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4 md:p-10"
          onClick={() => setIsImageExpanded(false)}
        >
          <div
            className="relative max-w-4xl w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeResult.image}
              alt={activeResult.productName}
              className="max-w-full max-h-full object-contain rounded-xl"
            />
            <Button
              variant="ghost"
              aria-label="Close image preview"
              className="absolute top-2 right-2 text-white bg-black/50 hover:bg-black/75 rounded-full w-11 h-11 p-0"
              onClick={() => setIsImageExpanded(false)}
            >
              <X className="w-6 h-6" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
