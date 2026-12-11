import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  RefreshCw,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  activateResumeById,
  deleteResumeById,
  fetchResumeDetail,
  fetchResumes,
  reanalyzeResumeById,
  uploadResumeFile,
} from '../../api/resumeApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

const MAX_BYTES = 5 * 1024 * 1024;

export function ResumeStudioPage() {
  const { profile, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const loadResumes = useCallback(async (selectId = null) => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchResumes();
      setResumes(list);
      const targetId = selectId || list[0]?._id;
      if (targetId) {
        const detail = await fetchResumeDetail(targetId);
        setSelectedResume(detail);
      } else {
        setSelectedResume(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResumes();
  }, [loadResumes]);

  const handleFileUpload = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showToast('Only PDF files (.pdf) are supported.', 'error');
      return;
    }
    if (file.size > MAX_BYTES) {
      showToast('File size exceeds the 5 MB limit.', 'error');
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const created = await uploadResumeFile(file);
      await refreshUser();
      showToast('Resume uploaded and processed.', 'success');
      await loadResumes(created._id);
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSelect = async (id) => {
    setActionId(id);
    try {
      const detail = await fetchResumeDetail(id);
      setSelectedResume(detail);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleActivate = async (id) => {
    setActionId(id);
    try {
      await activateResumeById(id);
      await refreshUser();
      showToast('Active resume updated.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleReanalyze = async (id) => {
    setActionId(id);
    try {
      const updated = await reanalyzeResumeById(id);
      setSelectedResume(updated);
      setResumes((prev) => prev.map((r) => (r._id === id ? updated : r)));
      showToast('Resume analysis refreshed.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id) => {
    setActionId(id);
    try {
      await deleteResumeById(id);
      await refreshUser();
      showToast('Resume removed.', 'info');
      await loadResumes();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Resume Intelligence Studio</h1>
        <p className="text-sm text-slate-400 mt-1">
          Upload a PDF resume (max 5 MB) to extract structured skills, experience,
          education, and project insights.
        </p>
      </div>

      {/* PDF Upload Zone */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFileUpload(e.dataTransfer.files?.[0]);
        }}
        className={`block cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
          dragOver
            ? 'border-accent-blue bg-accent-blue/10'
            : 'border-border-subtle bg-surface/70 hover:border-border-strong'
        }`}
      >
        <input
          type="file"
          accept="application/pdf,.pdf"
          disabled={uploading}
          onChange={(e) => {
            handleFileUpload(e.target.files?.[0]);
            e.target.value = '';
          }}
          className="hidden"
        />
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-blue/10 border border-accent-blue/25 text-accent-blue">
          <UploadCloud className="w-6 h-6" />
        </div>
        {uploading ? (
          <Spinner label="Extracting PDF text & running resume analysis..." />
        ) : (
          <>
            <p className="text-sm font-medium text-white">
              Drop your PDF resume here, or click to browse
            </p>
            <p className="text-xs text-slate-400 mt-1">
              PDF only • Up to 5 MB • Validated with magic-byte verification
            </p>
          </>
        )}
      </label>

      {error && (
        <ErrorBanner title="Resume Studio Error" message={error} onRetry={() => loadResumes()} />
      )}

      {loading ? (
        <div className="py-12 flex justify-center">
          <Spinner size="lg" label="Loading saved resumes..." />
        </div>
      ) : resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes uploaded yet"
          description="Upload your first PDF resume above to extract skills and unlock job matching."
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Column: Resume List */}
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Uploaded Resumes ({resumes.length})
            </h2>
            {resumes.map((resume) => {
              const isSelected = selectedResume?._id === resume._id;
              const isActive = profile?.activeResumeId === resume._id;

              return (
                <div
                  key={resume._id}
                  onClick={() => handleSelect(resume._id)}
                  className={`cursor-pointer rounded-xl border p-4 space-y-2.5 transition-colors ${
                    isSelected
                      ? 'border-accent-blue bg-elevated'
                      : 'border-border-subtle bg-surface hover:border-border-strong'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {resume.originalFileName}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {(resume.fileSize / 1024).toFixed(1)} KB •{' '}
                        {new Date(resume.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {isActive && <StatusBadge tone="success">Active</StatusBadge>}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <StatusBadge
                      tone={resume.analysisStatus === 'completed' ? 'violet' : 'warning'}
                    >
                      {resume.analysisStatus === 'completed' ? 'AI Analyzed' : 'Awaiting Gemini'}
                    </StatusBadge>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {!isActive && (
                        <button
                          type="button"
                          disabled={actionId === resume._id}
                          onClick={() => handleActivate(resume._id)}
                          className="rounded-lg border border-border-subtle px-2 py-1 text-[11px] text-slate-300 hover:border-accent-blue hover:text-white"
                        >
                          Set Active
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={actionId === resume._id}
                        onClick={() => handleDelete(resume._id)}
                        className="rounded-lg p-1 text-slate-400 hover:text-rose-400"
                        aria-label="Delete resume"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Selected Resume Analysis */}
          {selectedResume && (
            <div className="lg:col-span-8 space-y-5">
              <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      {selectedResume.originalFileName}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {selectedResume.aiStatusMessage}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={actionId === selectedResume._id}
                    onClick={() => handleReanalyze(selectedResume._id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-accent-violet/40 bg-accent-violet/15 hover:bg-accent-violet/25 px-3.5 py-2 text-xs font-medium text-violet-200 transition-colors"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        actionId === selectedResume._id ? 'animate-spin' : ''
                      }`}
                    />
                    Re-run Analysis
                  </button>
                </div>

                {selectedResume.aiAnalysis?.atsScore !== null &&
                  selectedResume.aiAnalysis?.atsScore !== undefined && (
                    <div className="rounded-xl bg-elevated border border-border-subtle p-4 flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-200 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-accent-violet" />
                        ATS &amp; Structure Score
                      </span>
                      <span className="text-2xl font-bold text-accent-blue">
                        {selectedResume.aiAnalysis.atsScore}/100
                      </span>
                    </div>
                  )}

                <div className="space-y-2">
                  <h3 className="text-xs font-mono uppercase text-slate-400">
                    Extracted Skills ({selectedResume.parsedData?.skills?.length || 0})
                  </h3>
                  {selectedResume.parsedData?.skills?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {selectedResume.parsedData.skills.map((skill) => (
                        <StatusBadge key={skill} tone="info">
                          {skill}
                        </StatusBadge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      No standard skill tokens detected in raw text.
                    </p>
                  )}
                </div>

                {selectedResume.parsedData?.summary && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-mono uppercase text-slate-400">Summary</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedResume.parsedData.summary}
                    </p>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-border-subtle bg-canvas/60 p-4 space-y-2">
                    <h3 className="text-xs font-semibold text-white">Experience</h3>
                    {selectedResume.parsedData?.experience?.length > 0 ? (
                      <ul className="space-y-2 text-xs text-slate-300">
                        {selectedResume.parsedData.experience.map((exp, idx) => (
                          <li key={idx}>
                            <p className="font-medium text-slate-100">
                              {exp.role} {exp.company ? `@ ${exp.company}` : ''}
                            </p>
                            {exp.highlights?.slice(0, 3).map((h, i) => (
                              <p key={i} className="text-slate-400 mt-0.5">
                                • {h}
                              </p>
                            ))}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-500">No experience entries parsed yet.</p>
                    )}
                  </div>

                  <div className="rounded-xl border border-border-subtle bg-canvas/60 p-4 space-y-2">
                    <h3 className="text-xs font-semibold text-white">
                      Education &amp; Projects
                    </h3>
                    {selectedResume.parsedData?.education?.map((edu, idx) => (
                      <p key={idx} className="text-xs text-slate-300">
                        {edu.degree ? `${edu.degree} — ` : ''}
                        {edu.institution}
                      </p>
                    ))}
                    {selectedResume.parsedData?.projects?.map((proj, idx) => (
                      <p key={idx} className="text-xs text-slate-400">
                        <span className="text-slate-200 font-medium">{proj.name}:</span>{' '}
                        {proj.description}
                      </p>
                    ))}
                    {!selectedResume.parsedData?.education?.length &&
                      !selectedResume.parsedData?.projects?.length && (
                        <p className="text-xs text-slate-500">
                          No education or project sections detected yet.
                        </p>
                      )}
                  </div>
                </div>

                {selectedResume.aiAnalysis?.recommendations?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-mono uppercase text-slate-400">
                      AI Improvement Recommendations
                    </h3>
                    <div className="space-y-2">
                      {selectedResume.aiAnalysis.recommendations.map((rec, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-border-subtle bg-elevated/60 p-3 flex items-start gap-2.5"
                        >
                          <CheckCircle2 className="w-4 h-4 text-accent-violet shrink-0 mt-0.5" />
                          <div className="text-xs">
                            <span className="font-semibold text-white">{rec.area}: </span>
                            <span className="text-slate-300">{rec.action}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <details className="rounded-xl border border-border-subtle bg-canvas/70 p-4">
                  <summary className="cursor-pointer text-xs font-mono text-slate-400 hover:text-slate-200">
                    Inspect Extracted Raw PDF Text
                  </summary>
                  <pre className="mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap text-xs font-mono text-slate-400">
                    {selectedResume.rawText}
                  </pre>
                </details>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
