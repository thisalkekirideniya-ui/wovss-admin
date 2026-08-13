import { useEffect, useState } from 'react';
import { fetchSettings, updateSettings } from '../utils/api.js';

function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [savingKey, setSavingKey] = useState(null);

  const [heroImage, setHeroImage] = useState('');
  const [about, setAbout] = useState({ aboutPhoto: '', aboutName: '', aboutRole: '', aboutBio: '' });

  const showNotice = (type, message) => {
    setNotice({ type, message });
    window.clearTimeout(showNotice._t);
    showNotice._t = window.setTimeout(() => setNotice(null), 3500);
  };

  useEffect(() => {
    fetchSettings()
      .then((data) => {
        setHeroImage(data.heroImage || '');
        setAbout({
          aboutPhoto: data.aboutPhoto || '',
          aboutName: data.aboutName || '',
          aboutRole: data.aboutRole || '',
          aboutBio: data.aboutBio || ''
        });
      })
      .catch((err) => showNotice('error', err.message || 'Failed to load settings.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveHero = async () => {
    setSavingKey('hero');
    try {
      await updateSettings({ heroImage: heroImage.trim() });
      showNotice('success', 'Hero image updated.');
    } catch (err) {
      showNotice('error', err.message || 'Failed to save hero image.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveAbout = async () => {
    setSavingKey('about');
    try {
      await updateSettings({
        aboutPhoto: about.aboutPhoto.trim(),
        aboutName: about.aboutName.trim(),
        aboutRole: about.aboutRole.trim(),
        aboutBio: about.aboutBio.trim()
      });
      showNotice('success', 'About Us section updated.');
    } catch (err) {
      showNotice('error', err.message || 'Failed to save About Us.');
    } finally {
      setSavingKey(null);
    }
  };

  const inputClass =
    'mt-3 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-red focus:ring-2 focus:ring-red/20';

  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-8 shadow-glow">
        <p className="text-sm uppercase tracking-[0.35em] text-red">Site Settings</p>
        <h1 className="mt-4 text-4xl font-semibold text-white">Update site details</h1>
        <p className="mt-4 text-slate-400">Changes here update the homepage hero image and the About page photo/bio on the live site.</p>
      </div>

      {notice && (
        <div
          className={`rounded-3xl border px-6 py-4 text-sm font-medium ${
            notice.type === 'error'
              ? 'border-red bg-red/10 text-red-200'
              : 'border-emerald-700 bg-emerald-500/10 text-emerald-200'
          }`}
        >
          {notice.message}
        </div>
      )}

      {loading ? (
        <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-16 text-center text-slate-400">
          Loading settings…
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Homepage hero image</p>
            <label className="mt-6 block text-sm text-slate-300">Image URL</label>
            <input
              value={heroImage}
              onChange={(event) => setHeroImage(event.target.value)}
              placeholder="https://…"
              className={inputClass}
            />
            {heroImage && (
              <div className="mt-4 overflow-hidden rounded-3xl border border-slate-700 bg-slate-950">
                <img src={heroImage} alt="Hero preview" className="h-56 w-full object-cover" />
              </div>
            )}
            <button
              type="button"
              disabled={savingKey === 'hero'}
              onClick={handleSaveHero}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-red px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
            >
              {savingKey === 'hero' ? 'Saving…' : 'Save hero image'}
            </button>
          </div>

          <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">About Us</p>

            <label className="mt-6 block text-sm text-slate-300">Photo URL</label>
            <input
              value={about.aboutPhoto}
              onChange={(event) => setAbout((prev) => ({ ...prev, aboutPhoto: event.target.value }))}
              placeholder="https://…"
              className={inputClass}
            />
            {about.aboutPhoto && (
              <div className="mt-4 h-40 w-40 overflow-hidden rounded-3xl border border-slate-700 bg-slate-950">
                <img src={about.aboutPhoto} alt="About preview" className="h-full w-full object-cover" />
              </div>
            )}

            <label className="mt-4 block text-sm text-slate-300">Name</label>
            <input
              value={about.aboutName}
              onChange={(event) => setAbout((prev) => ({ ...prev, aboutName: event.target.value }))}
              className={inputClass}
            />

            <label className="mt-4 block text-sm text-slate-300">Role / title</label>
            <input
              value={about.aboutRole}
              onChange={(event) => setAbout((prev) => ({ ...prev, aboutRole: event.target.value }))}
              className={inputClass}
            />

            <label className="mt-4 block text-sm text-slate-300">Bio</label>
            <textarea
              value={about.aboutBio}
              onChange={(event) => setAbout((prev) => ({ ...prev, aboutBio: event.target.value }))}
              rows={4}
              className={inputClass}
            />

            <button
              type="button"
              disabled={savingKey === 'about'}
              onClick={handleSaveAbout}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-red px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
            >
              {savingKey === 'about' ? 'Saving…' : 'Save About Us'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SettingsPage;
