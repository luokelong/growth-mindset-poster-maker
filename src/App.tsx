import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { PosterCanvas } from './components/PosterCanvas';
import type {
  HostContext,
  HostTier,
  PaperSize,
  PosterId,
  PresetId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_ENABLED_POSTERS,
  DEFAULT_FORM_STATE,
  POSTER_META,
  POSTER_ORDER,
  PRESET_OPTIONS,
  THEME_OPTIONS,
  cloneCopyData,
  sanitizePosterFormState,
  type PosterFormState,
} from './data/posters';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_SLUG = 'growth-mindset-poster-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

function toSafeFilename(attribution: string): string {
  const slug = attribution
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return slug ? `${slug}-growth-mindset-posters.pdf` : `${TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState<PosterFormState>(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizePosterFormState
  );
  const { paperSize, themeId, presetId, enabledPosters, attribution, copy } = formState;

  const [editingPosterId, setEditingPosterId] = useState<PosterId>('i-am');
  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const enabledPosterIds = useMemo(
    () => POSTER_ORDER.filter((id) => enabledPosters[id]),
    [enabledPosters]
  );
  const pageCount = enabledPosterIds.length;

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'poster' : 'posters';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const updateFormField = useCallback(
    <K extends keyof PosterFormState>(field: K, value: PosterFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const handleApplyPreset = useCallback(
    (nextPresetId: PresetId) => {
      const preset = PRESET_OPTIONS.find((item) => item.id === nextPresetId);
      if (!preset) return;
      setFormState((prev) => ({
        ...prev,
        presetId: nextPresetId,
        copy: cloneCopyData(preset.copy),
      }));
      showToast({
        tone: 'info',
        title: `${preset.name} preset loaded`,
        detail: 'Updated all 6 posters with curated affirmations.',
      });
    },
    [setFormState, showToast]
  );

  const handleTogglePoster = useCallback(
    (posterId: PosterId) => {
      const currentlyEnabled = enabledPosters[posterId];
      if (currentlyEnabled && enabledPosterIds.length <= 1) {
        showToast({
          tone: 'info',
          title: 'At least one poster required',
          detail: 'Keep at least 1 poster checked to preview and export.',
        });
        return;
      }

      setFormState((prev) => ({
        ...prev,
        enabledPosters: {
          ...prev.enabledPosters,
          [posterId]: !prev.enabledPosters[posterId],
        },
      }));

      if (!currentlyEnabled) {
        setEditingPosterId(posterId);
      }
    },
    [enabledPosters, enabledPosterIds.length, setFormState, showToast]
  );

  const handleSelectAllPosters = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      enabledPosters: { ...DEFAULT_ENABLED_POSTERS },
    }));
  }, [setFormState]);

  const handleReset = useCallback(() => {
    setFormState({
      ...DEFAULT_FORM_STATE,
      enabledPosters: { ...DEFAULT_ENABLED_POSTERS },
      copy: cloneCopyData(PRESET_OPTIONS[0].copy),
    });
    setEditingPosterId('i-am');
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored all 6 Classic Classroom posters, US Letter, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const updateIAmLine = useCallback(
    (index: number, value: string) => {
      setFormState((prev) => {
        const nextLines = [...prev.copy.iAmLines];
        nextLines[index] = value;
        return { ...prev, copy: { ...prev.copy, iAmLines: nextLines } };
      });
    },
    [setFormState]
  );

  const updateHardThingsLine = useCallback(
    (index: number, value: string) => {
      setFormState((prev) => {
        const nextLines = [...prev.copy.hardThingsLines];
        nextLines[index] = value;
        return { ...prev, copy: { ...prev.copy, hardThingsLines: nextLines } };
      });
    },
    [setFormState]
  );

  const updateGrowthPair = useCallback(
    (index: number, side: 'fixed' | 'growth', value: string) => {
      setFormState((prev) => {
        const nextPairs = prev.copy.growthPairs.map((pair, idx) =>
          idx === index ? { ...pair, [side]: value } : pair
        );
        return { ...prev, copy: { ...prev.copy, growthPairs: nextPairs } };
      });
    },
    [setFormState]
  );

  const updateMistakesLine = useCallback(
    (index: number, value: string) => {
      setFormState((prev) => {
        const nextLines = [...prev.copy.mistakesLines] as [
          string,
          string,
          string,
          string,
          string,
        ];
        nextLines[index] = value;
        return { ...prev, copy: { ...prev.copy, mistakesLines: nextLines } };
      });
    },
    [setFormState]
  );

  const updateOkayBook = useCallback(
    (index: number, value: string) => {
      setFormState((prev) => {
        const nextBooks = [...prev.copy.okayBooks];
        nextBooks[index] = value;
        return { ...prev, copy: { ...prev.copy, okayBooks: nextBooks } };
      });
    },
    [setFormState]
  );

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(attribution);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector posters for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'poster' : 'posters';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (
                !isExportingRef.current ||
                activeExportRef.current?.requestId !== requestId
              ) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (
                !isExportingRef.current ||
                activeExportRef.current?.requestId !== requestId
              ) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const inputClass =
    'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const activePosterMeta = POSTER_META[editingPosterId];

  const controls = (
    <>
      {/* 1. Poster Set & Presets */}
      <section aria-labelledby="section-bundle" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-bundle" className="text-xs font-semibold text-slate-900">
            1. Poster Set &amp; Presets
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Audience Presets */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Quote Collection Preset
          </span>
          <div className="grid grid-cols-2 gap-2">
            {PRESET_OPTIONS.map((preset) => {
              const isSelected = presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleApplyPreset(preset.id)}
                  className={`px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <span className="text-xs font-semibold block truncate">
                    {preset.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Included Posters Checklist */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              Included Posters ({pageCount} of {POSTER_ORDER.length})
            </span>
            {pageCount < POSTER_ORDER.length ? (
              <button
                type="button"
                onClick={handleSelectAllPosters}
                className="text-[11px] font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              >
                Select all
              </button>
            ) : (
              <span className="text-[11px] text-slate-400 font-tabular">
                All 6 pages
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            {POSTER_ORDER.map((posterId) => {
              const meta = POSTER_META[posterId];
              const isIncluded = enabledPosters[posterId];
              const isEditing = editingPosterId === posterId;

              return (
                <div
                  key={posterId}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl border transition-colors ${
                    isEditing
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isIncluded}
                    aria-label={`Include ${meta.label}`}
                    onClick={() => handleTogglePoster(posterId)}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      isIncluded
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-300 text-transparent hover:border-slate-500'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingPosterId(posterId)}
                    className="flex-1 min-w-0 text-left flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded"
                  >
                    <span
                      className={`text-xs truncate ${
                        isIncluded
                          ? 'font-medium text-slate-900'
                          : 'font-normal text-slate-400 line-through'
                      }`}
                    >
                      {meta.label}
                    </span>
                    <span
                      className={`text-[11px] shrink-0 ${
                        isEditing ? 'font-semibold text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {isEditing ? 'Editing' : 'Edit'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Optional Attribution */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="poster-attribution" className="text-xs font-medium text-slate-700">
              Classroom / Name Credit (Optional)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {attribution.length}/48
            </span>
          </div>
          <input
            id="poster-attribution"
            type="text"
            value={attribution}
            maxLength={48}
            onChange={(e) => updateFormField('attribution', e.target.value)}
            placeholder="e.g., Ms. Rivera's Room 204"
            className={inputClass}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Customize Poster Copy */}
      <section aria-labelledby="section-copy" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-copy" className="text-xs font-semibold text-slate-900">
            2. Customize Poster Copy
          </h2>
          <span className="text-[11px] text-slate-500 truncate max-w-[165px]">
            {activePosterMeta.shortTitle}
          </span>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="active-poster-select" className="text-xs font-medium text-slate-700 block">
            Poster to Edit
          </label>
          <select
            id="active-poster-select"
            value={editingPosterId}
            onChange={(e) => setEditingPosterId(e.target.value as PosterId)}
            className={inputClass}
          >
            {POSTER_ORDER.map((id) => (
              <option key={id} value={id}>
                {POSTER_META[id].label}
              </option>
            ))}
          </select>
          {!enabledPosters[editingPosterId] ? (
            <p className="text-[11px] text-amber-700">
              This poster is currently unchecked in your export bundle. Check it above to preview it.
            </p>
          ) : null}
        </div>

        {/* Poster-specific fields */}
        {editingPosterId === 'i-am' ? (
          <div className="space-y-2.5">
            {copy.iAmLines.map((line, idx) => (
              <div key={`iam-input-${idx}`} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`iam-line-${idx}`}
                    className="text-xs font-medium text-slate-700"
                  >
                    Affirmation {idx + 1}
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono font-tabular">
                    {line.length}/28
                  </span>
                </div>
                <input
                  id={`iam-line-${idx}`}
                  type="text"
                  value={line}
                  maxLength={28}
                  onChange={(e) => updateIAmLine(idx, e.target.value)}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        ) : editingPosterId === 'hard-things' ? (
          <div className="space-y-2.5">
            {copy.hardThingsLines.map((line, idx) => (
              <div key={`hard-input-${idx}`} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`hard-line-${idx}`}
                    className="text-xs font-medium text-slate-700"
                  >
                    Display Line {idx + 1}
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono font-tabular">
                    {line.length}/14
                  </span>
                </div>
                <input
                  id={`hard-line-${idx}`}
                  type="text"
                  value={line}
                  maxLength={14}
                  onChange={(e) => updateHardThingsLine(idx, e.target.value)}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        ) : editingPosterId === 'growth-chart' ? (
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="growth-heading" className="text-xs font-medium text-slate-700">
                  Chart Heading
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {copy.growthHeading.length}/26
                </span>
              </div>
              <input
                id="growth-heading"
                type="text"
                value={copy.growthHeading}
                maxLength={26}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    copy: { ...prev.copy, growthHeading: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="growth-subtitle" className="text-xs font-medium text-slate-700">
                  Subtitle
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {copy.growthSubtitle.length}/56
                </span>
              </div>
              <input
                id="growth-subtitle"
                type="text"
                value={copy.growthSubtitle}
                maxLength={56}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    copy: { ...prev.copy, growthSubtitle: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>

            <div className="space-y-3 pt-1">
              {copy.growthPairs.map((pair, idx) => (
                <div
                  key={`pair-input-${idx}`}
                  className="pt-2.5 border-t border-slate-100 space-y-2"
                >
                  <span className="text-[11px] font-semibold text-slate-500 block font-tabular">
                    Row {idx + 1} · Fixed → Growth
                  </span>
                  <input
                    aria-label={`Row ${idx + 1} fixed mindset phrase`}
                    type="text"
                    value={pair.fixed}
                    maxLength={44}
                    onChange={(e) => updateGrowthPair(idx, 'fixed', e.target.value)}
                    placeholder="Instead of..."
                    className={inputClass}
                  />
                  <input
                    aria-label={`Row ${idx + 1} growth mindset phrase`}
                    type="text"
                    value={pair.growth}
                    maxLength={48}
                    onChange={(e) => updateGrowthPair(idx, 'growth', e.target.value)}
                    placeholder="Try thinking..."
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : editingPosterId === 'mistakes-proof' ? (
          <div className="space-y-2.5">
            {(
              [
                'Top Display Word',
                'First Script Connector',
                'Middle Display Word',
                'Second Script Connector',
                'Bottom Display Word',
              ] as const
            ).map((fieldLabel, idx) => (
              <div key={`mistakes-input-${idx}`} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`mistakes-line-${idx}`}
                    className="text-xs font-medium text-slate-700"
                  >
                    {fieldLabel}
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono font-tabular">
                    {copy.mistakesLines[idx].length}/24
                  </span>
                </div>
                <input
                  id={`mistakes-line-${idx}`}
                  type="text"
                  value={copy.mistakesLines[idx]}
                  maxLength={24}
                  onChange={(e) => updateMistakesLine(idx, e.target.value)}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        ) : editingPosterId === 'okay-books' ? (
          <div className="space-y-2.5">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="okay-heading" className="text-xs font-medium text-slate-700">
                  Poster Heading
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {copy.okayHeading.length}/26
                </span>
              </div>
              <input
                id="okay-heading"
                type="text"
                value={copy.okayHeading}
                maxLength={26}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    copy: { ...prev.copy, okayHeading: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>

            {copy.okayBooks.map((bookLabel, idx) => (
              <div key={`book-input-${idx}`} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`book-spine-${idx}`}
                    className="text-xs font-medium text-slate-700"
                  >
                    Book {idx + 1} Spine
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono font-tabular">
                    {bookLabel.length}/26
                  </span>
                </div>
                <input
                  id={`book-spine-${idx}`}
                  type="text"
                  value={bookLabel}
                  maxLength={26}
                  onChange={(e) => updateOkayBook(idx, e.target.value)}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="progress-top" className="text-xs font-medium text-slate-700">
                  Top Display Word
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {copy.progressTop.length}/18
                </span>
              </div>
              <input
                id="progress-top"
                type="text"
                value={copy.progressTop}
                maxLength={18}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    copy: { ...prev.copy, progressTop: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="progress-middle" className="text-xs font-medium text-slate-700">
                  Center Script Word
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {copy.progressMiddle.length}/18
                </span>
              </div>
              <input
                id="progress-middle"
                type="text"
                value={copy.progressMiddle}
                maxLength={18}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    copy: { ...prev.copy, progressMiddle: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="progress-bottom" className="text-xs font-medium text-slate-700">
                  Bottom Display Word
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {copy.progressBottom.length}/18
                </span>
              </div>
              <input
                id="progress-bottom"
                type="text"
                value={copy.progressBottom}
                maxLength={18}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    copy: { ...prev.copy, progressBottom: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>
        )}
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            3. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Framing Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–110 lb (176–300 gsm) matte cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Select &ldquo;Actual Size&rdquo; in your PDF viewer so poster margins, book stacks, and
          gallery alignments match across all 6 sheets.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Frame-Ready 36 pt Margins
          </strong>
          Every poster preserves a 0.5 in (12.7 mm) safe margin on all sides so frames, laminating
          pouches, and home printers never clip text.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Wall-Grade Vector Clarity
          </strong>
          Exported as 100% vector shapes and typography, your posters stay razor-sharp on home
          inkjets or enlarged at local print shops.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Growth Mindset Poster Maker"
      toolSubtitle="6 customizable vector affirmation prints"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <PosterCanvas
          enabledPosterIds={enabledPosterIds}
          copy={copy}
          attribution={attribution}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
