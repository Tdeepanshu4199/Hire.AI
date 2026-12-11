import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flag,
  Mic,
  MicOff,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  completeInterviewById,
  fetchInterviewById,
  submitInterviewAnswer,
} from '../../api/interviewApi.js';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function InterviewStudioPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [answerText, setAnswerText] = useState('');
  const [usedVoice, setUsedVoice] = useState(false);
  const [turnSeconds, setTurnSeconds] = useState(0);

  const appendTranscript = useCallback((chunk) => {
    setUsedVoice(true);
    setAnswerText((prev) => (prev ? `${prev} ${chunk}` : chunk));
  }, []);

  const {
    isSupported: voiceSupported,
    isRecording,
    micLevel,
    voiceError,
    startRecording,
    stopRecording,
  } = useVoiceRecorder({ onTranscriptAppend: appendTranscript });

  const loadSession = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchInterviewById(id);
      setInterview(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (interview?.status !== 'in_progress') return undefined;
    const timer = setInterval(() => setTurnSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [interview?.status]);

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (isRecording) stopRecording();

    setSubmitting(true);
    setError(null);
    try {
      const updated = await submitInterviewAnswer(id, {
        answerText,
        answerInputMode: usedVoice ? 'voice' : 'text',
        durationSeconds: turnSeconds,
      });
      setInterview(updated);
      setAnswerText('');
      setUsedVoice(false);
      setTurnSeconds(0);
      showToast(
        updated.status === 'completed'
          ? 'Interview completed and evaluated.'
          : 'Answer evaluated. Next question ready.',
        'success'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndEarly = async () => {
    if (isRecording) stopRecording();
    try {
      const updated = await completeInterviewById(id);
      setInterview(updated);
      showToast('Interview session closed.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Spinner size="lg" label="Loading Interview Studio..." />
      </div>
    );
  }

  if (error && !interview) {
    return (
      <ErrorBanner title="Cannot load interview" message={error} onRetry={loadSession} />
    );
  }

  const activeTurn =
    interview.status === 'in_progress'
      ? interview.turns[interview.turns.length - 1]
      : null;
  const evaluatedTurns = interview.turns.filter((t) => Boolean(t.answerText));

  return (
    <div className="space-y-6">
      {/* Studio Top Bar */}
      <div className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/candidate/interviews"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Sessions
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-bold text-white">{interview.targetRole}</h1>
            <StatusBadge tone="info">{interview.mode}</StatusBadge>
            <StatusBadge tone="violet">{interview.difficulty}</StatusBadge>
            <StatusBadge
              tone={interview.status === 'completed' ? 'success' : 'warning'}
              dot
            >
              {interview.status}
            </StatusBadge>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-border-subtle bg-canvas px-3 py-1.5 text-xs font-mono text-slate-300 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-accent-blue" />
            Turn {interview.turns.length}/{interview.maxQuestions} • {turnSeconds}s
          </div>
          {interview.status === 'in_progress' && (
            <button
              type="button"
              onClick={handleEndEarly}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-200"
            >
              <Flag className="w-3.5 h-3.5" />
              Finish Early
            </button>
          )}
        </div>
      </div>

      {/* Progress Stepper */}
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
        {Array.from({ length: interview.maxQuestions }).map((_, idx) => {
          const turn = interview.turns[idx];
          const isDone = Boolean(turn?.answerText);
          const isCurrent = idx === interview.turns.length - 1 && interview.status === 'in_progress';
          return (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-colors ${
                isDone
                  ? 'bg-emerald-500'
                  : isCurrent
                    ? 'bg-accent-blue animate-pulse'
                    : 'bg-elevated'
              }`}
            />
          );
        })}
      </div>

      {error && <ErrorBanner title="Submission Error" message={error} />}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Main Assessment Stage */}
        <div className="lg:col-span-7 space-y-5">
          {activeTurn ? (
            <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge tone={activeTurn.isFollowUp ? 'violet' : 'info'}>
                    {activeTurn.isFollowUp ? 'Adaptive Follow-Up' : `Question ${activeTurn.turnNumber}`}
                  </StatusBadge>
                  <span className="text-xs font-mono text-slate-400">
                    {activeTurn.topic}
                  </span>
                </div>
              </div>

              <p className="text-base sm:text-lg font-medium text-white leading-relaxed">
                {activeTurn.question}
              </p>

              {/* Voice Control Strip */}
              <div className="rounded-xl border border-border-subtle bg-canvas/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={!voiceSupported}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors disabled:opacity-40 ${
                      isRecording
                        ? 'bg-rose-500/20 border border-rose-500/40 text-rose-200'
                        : 'bg-elevated border border-border-subtle text-slate-200 hover:border-accent-blue'
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <MicOff className="w-3.5 h-3.5" />
                        Stop Mic
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5 text-accent-blue" />
                        Voice Answer
                      </>
                    )}
                  </button>

                  <div className="flex-1 min-w-[120px]">
                    <div className="h-2 w-32 rounded-full bg-elevated overflow-hidden">
                      <div
                        className="h-full bg-accent-blue transition-all duration-75"
                        style={{ width: `${micLevel}%` }}
                      />
                    </div>
                  </div>
                </div>

                <span className="text-[11px] text-slate-400">
                  {voiceSupported
                    ? isRecording
                      ? 'Listening & transcribing...'
                      : 'Speak or type your explanation'
                    : 'Speech API unavailable — use text input'}
                </span>
              </div>

              {voiceError && (
                <p className="text-xs text-amber-300">{voiceError}</p>
              )}

              <form onSubmit={handleSubmitAnswer} className="space-y-3">
                <textarea
                  rows={6}
                  required
                  minLength={5}
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Structure your explanation clearly: context, technical mechanism, trade-offs, and concrete outcomes..."
                  className="w-full rounded-xl border border-border-subtle bg-canvas p-4 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
                />

                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500">
                    {answerText.trim().split(/\s+/).filter(Boolean).length} words
                  </span>
                  <button
                    type="submit"
                    disabled={submitting || answerText.trim().length < 5}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent-blue hover:bg-accent-blueHover px-5 py-2.5 text-sm font-medium text-white shadow-glow disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? 'Evaluating Answer...' : 'Submit & Continue'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-500/30 bg-surface p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-emerald-300">
                <CheckCircle2 className="w-5 h-5" />
                <h2 className="text-lg font-semibold">Interview Session Completed</h2>
              </div>
              <p className="text-sm text-slate-300">
                All {evaluatedTurns.length} responses have been evaluated and saved. Inspect
                the turn-by-turn rubric scores on the right or synthesize a comprehensive
                Performance Report.
              </p>
              <Link
                to="/candidate/interviews"
                className="inline-flex items-center rounded-xl bg-accent-blue px-4 py-2 text-xs font-medium text-white"
              >
                Back to Interview History
              </Link>
            </div>
          )}
        </div>

        {/* Right Rail: Structured Rubric Evaluation Log */}
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-accent-violet" />
            Evaluated Turns ({evaluatedTurns.length})
          </h2>

          {evaluatedTurns.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border-subtle bg-surface/50 p-6 text-xs text-slate-400">
              Submit your answer to Question 1 to view turn-by-turn scoring, strengths, and
              detected gaps.
            </div>
          ) : (
            <div className="space-y-3 max-h-[650px] overflow-y-auto pr-1">
              {evaluatedTurns.map((turn) => (
                <div
                  key={turn.turnNumber}
                  className="rounded-xl border border-border-subtle bg-surface p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">
                      Turn {turn.turnNumber}: {turn.topic}
                    </span>
                    <StatusBadge tone="info">
                      Score: {turn.aiEvaluation?.score ?? '—'}/10
                    </StatusBadge>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2">{turn.question}</p>

                  {turn.aiEvaluation?.strengths?.length > 0 && (
                    <p className="text-[11px] text-emerald-300">
                      + {turn.aiEvaluation.strengths[0]}
                    </p>
                  )}
                  {turn.aiEvaluation?.detectedGaps?.length > 0 && (
                    <p className="text-[11px] text-amber-300">
                      ! {turn.aiEvaluation.detectedGaps[0]}
                    </p>
                  )}
                  {turn.aiEvaluation?.rubricNotes && (
                    <p className="text-[11px] text-slate-500">
                      {turn.aiEvaluation.rubricNotes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
