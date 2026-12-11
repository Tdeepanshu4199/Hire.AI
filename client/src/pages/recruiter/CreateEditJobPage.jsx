import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Save, X } from 'lucide-react';
import { createJob, fetchJobById, updateJob } from '../../api/jobApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';

export function CreateEditJobPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    title: '',
    company: user?.company || '',
    location: 'Remote',
    employmentType: 'full-time',
    experienceLevel: 'mid',
    description: '',
    requiredSkills: [],
    preferredSkillsText: '',
    status: 'open',
    interviewConfig: {
      modes: ['technical', 'hr'],
      includeCodingAssessment: true,
      assessmentLanguage: 'javascript',
      difficulty: 'medium',
      questionCount: 5,
    },
  });

  const [skillInput, setSkillInput] = useState('');
  const [skillWeight, setSkillWeight] = useState(4);
  const [skillMandatory, setSkillMandatory] = useState(true);

  useEffect(() => {
    if (!isEditing) return;
    let active = true;

    (async () => {
      try {
        const job = await fetchJobById(id);
        if (!active) return;
        setForm({
          title: job.title,
          company: job.company,
          location: job.location,
          employmentType: job.employmentType,
          experienceLevel: job.experienceLevel,
          description: job.description,
          requiredSkills: job.requiredSkills || [],
          preferredSkillsText: (job.preferredSkills || []).join(', '),
          status: job.status,
          interviewConfig: job.interviewConfig || form.interviewConfig,
        });
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const handleAddRequiredSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (form.requiredSkills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      showToast('Skill already added.', 'info');
      return;
    }
    setForm((prev) => ({
      ...prev,
      requiredSkills: [
        ...prev.requiredSkills,
        { name: trimmed, weight: Number(skillWeight), isMandatory: skillMandatory },
      ],
    }));
    setSkillInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.requiredSkills.length === 0) {
      setError('Please add at least one required skill.');
      return;
    }

    setSaving(true);
    setError(null);

    const payload = {
      title: form.title,
      company: form.company,
      location: form.location,
      employmentType: form.employmentType,
      experienceLevel: form.experienceLevel,
      description: form.description,
      requiredSkills: form.requiredSkills,
      preferredSkills: form.preferredSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      status: form.status,
      interviewConfig: form.interviewConfig,
    };

    try {
      if (isEditing) {
        await updateJob(id, payload);
        showToast('Job opening updated.', 'success');
      } else {
        await createJob(payload);
        showToast('Job opening created.', 'success');
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      const detail = err.details?.[0]?.message;
      setError(detail || err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Spinner size="lg" label="Loading job details..." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        to="/recruiter/jobs"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Jobs
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-white">
          {isEditing ? 'Edit Job Opening' : 'Create Job Opening'}
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Define role expectations, weighted skill rubrics, and technical evaluation settings.
        </p>
      </div>

      {error && <ErrorBanner title="Validation Error" message={error} />}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">Job Title</label>
              <input
                type="text"
                required
                minLength={2}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Senior Backend Node.js Engineer"
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-white focus:border-accent-violet focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">Company</label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-white focus:border-accent-violet focus:outline-none"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm text-white focus:border-accent-violet focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">Type</label>
              <select
                value={form.employmentType}
                onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-white focus:outline-none"
              >
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">Level</label>
              <select
                value={form.experienceLevel}
                onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-white focus:outline-none"
              >
                <option value="entry">Entry</option>
                <option value="mid">Mid</option>
                <option value="senior">Senior</option>
                <option value="lead">Lead</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-white focus:outline-none"
              >
                <option value="open">Open</option>
                <option value="draft">Draft</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Role Description &amp; Responsibilities (min 20 chars)
            </label>
            <textarea
              rows={4}
              required
              minLength={20}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe architecture ownership, stack, and deliverables..."
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-white focus:border-accent-violet focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white">Required Skills &amp; Weights</h2>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddRequiredSkill();
                }
              }}
              placeholder="Skill name (e.g., Node.js, React, MongoDB)"
              className="flex-1 rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm text-white focus:outline-none"
            />
            <select
              value={skillWeight}
              onChange={(e) => setSkillWeight(Number(e.target.value))}
              className="rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-slate-200"
            >
              <option value={5}>Weight 5 (Critical)</option>
              <option value={4}>Weight 4 (High)</option>
              <option value={3}>Weight 3 (Core)</option>
              <option value={2}>Weight 2 (Moderate)</option>
              <option value={1}>Weight 1 (Light)</option>
            </select>
            <label className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={skillMandatory}
                onChange={(e) => setSkillMandatory(e.target.checked)}
              />
              Mandatory
            </label>
            <button
              type="button"
              onClick={handleAddRequiredSkill}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent-violet/20 border border-accent-violet/40 px-4 py-2 text-xs font-medium text-violet-200 hover:bg-accent-violet/30"
            >
              <Plus className="w-4 h-4" />
              Add Skill
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {form.requiredSkills.map((s) => (
              <span
                key={s.name}
                className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-elevated px-3 py-1 text-xs text-slate-200"
              >
                <span>{s.name}</span>
                <span className="text-[10px] font-mono text-accent-violet">
                  w:{s.weight} {s.isMandatory ? '• mandatory' : ''}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      requiredSkills: prev.requiredSkills.filter((x) => x.name !== s.name),
                    }))
                  }
                  className="text-slate-400 hover:text-rose-400"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="space-y-1.5 pt-2">
            <label className="block text-xs font-medium text-slate-300">
              Preferred Skills (comma-separated)
            </label>
            <input
              type="text"
              value={form.preferredSkillsText}
              onChange={(e) => setForm({ ...form, preferredSkillsText: e.target.value })}
              placeholder="e.g., Docker, Redis, GraphQL"
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-accent-violet hover:bg-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-violetGlow disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Job'}
          </button>
        </div>
      </form>
    </div>
  );
}
