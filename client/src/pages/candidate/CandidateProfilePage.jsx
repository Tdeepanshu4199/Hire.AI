import { useCallback, useEffect, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';
import {
  fetchCandidateProfile,
  saveCandidateProfile,
} from '../../api/candidateApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';

export function CandidateProfilePage() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    name: '',
    headline: '',
    bio: '',
    location: '',
    yearsOfExperience: 0,
    targetRole: '',
    skills: [],
    links: { github: '', linkedin: '', portfolio: '' },
  });

  const [skillName, setSkillName] = useState('');
  const [skillLevel, setSkillLevel] = useState('intermediate');

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { user, profile } = await fetchCandidateProfile();
      setForm({
        name: user.name || '',
        headline: profile.headline || '',
        bio: profile.bio || '',
        location: profile.location || '',
        yearsOfExperience: profile.yearsOfExperience ?? 0,
        targetRole: profile.targetRole || '',
        skills: profile.skills || [],
        links: {
          github: profile.links?.github || '',
          linkedin: profile.links?.linkedin || '',
          portfolio: profile.links?.portfolio || '',
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleAddSkill = () => {
    const trimmed = skillName.trim();
    if (!trimmed) return;
    if (form.skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      showToast('This skill is already in your list.', 'info');
      return;
    }
    setForm((prev) => ({
      ...prev,
      skills: [...prev.skills, { name: trimmed, proficiency: skillLevel, source: 'manual' }],
    }));
    setSkillName('');
  };

  const handleRemoveSkill = (nameToRemove) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.name !== nameToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      await saveCandidateProfile(form);
      await refreshUser();
      showToast('Candidate profile saved.', 'success');
    } catch (err) {
      const detailMsg = err.details?.[0]?.message;
      setError(detailMsg || err.message);
      showToast('Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Spinner size="lg" label="Loading candidate profile..." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Candidate Profile</h1>
        <p className="text-sm text-slate-400 mt-1">
          Keep your career target, experience, and skill matrix up to date.
        </p>
      </div>

      {error && (
        <ErrorBanner title="Profile Error" message={error} onRetry={loadProfile} />
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white">Core Details</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-white focus:border-accent-blue focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Target Job Role
              </label>
              <input
                type="text"
                value={form.targetRole}
                onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                placeholder="e.g., Full-Stack JavaScript Engineer"
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Professional Headline
            </label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              placeholder="e.g., Backend Engineer specializing in Node.js, MongoDB & Distributed APIs"
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., Bengaluru, India / Remote"
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                Years of Experience
              </label>
              <input
                type="number"
                min={0}
                max={60}
                value={form.yearsOfExperience}
                onChange={(e) =>
                  setForm({ ...form, yearsOfExperience: Number(e.target.value) || 0 })
                }
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-white focus:border-accent-blue focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Career Summary / Bio
            </label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Summarize your technical background, systems built, and goals..."
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white">Technical &amp; Core Skills</h2>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              placeholder="Add skill (e.g., React, Express.js, MongoDB)"
              className="flex-1 rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
            />
            <select
              value={skillLevel}
              onChange={(e) => setSkillLevel(e.target.value)}
              className="rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-slate-200 focus:border-accent-blue focus:outline-none"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <button
              type="button"
              onClick={handleAddSkill}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-accent-blue/40 bg-accent-blue/15 hover:bg-accent-blue/25 px-4 py-2 text-sm font-medium text-blue-300 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>

          {form.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {form.skills.map((skill) => (
                <span
                  key={skill.name}
                  className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-elevated px-3 py-1 text-xs text-slate-200"
                >
                  <span>{skill.name}</span>
                  <span className="text-[10px] font-mono text-accent-blue uppercase">
                    {skill.proficiency}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill.name)}
                    className="text-slate-400 hover:text-rose-400"
                    aria-label={`Remove ${skill.name}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No skills added yet.</p>
          )}
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white">External Links</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">GitHub URL</label>
              <input
                type="url"
                value={form.links.github}
                onChange={(e) =>
                  setForm({ ...form, links: { ...form.links, github: e.target.value } })
                }
                placeholder="https://github.com/username"
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">LinkedIn URL</label>
              <input
                type="url"
                value={form.links.linkedin}
                onChange={(e) =>
                  setForm({ ...form, links: { ...form.links, linkedin: e.target.value } })
                }
                placeholder="https://linkedin.com/in/..."
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">Portfolio URL</label>
              <input
                type="url"
                value={form.links.portfolio}
                onChange={(e) =>
                  setForm({
                    ...form,
                    links: { ...form.links, portfolio: e.target.value },
                  })
                }
                placeholder="https://yourdomain.dev"
                className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-accent-blue hover:bg-accent-blueHover px-5 py-2.5 text-sm font-medium text-white shadow-glow disabled:opacity-60 transition-all"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
