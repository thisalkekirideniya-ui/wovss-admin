import { useEffect, useMemo, useState } from 'react';
import {
  fetchSolutions,
  createSolution,
  updateSolution,
  deleteSolution,
  fetchReleases,
  createRelease,
  deleteRelease,
  fetchClients,
  createClient,
  deleteClient,
  fetchHomeProjects,
  createHomeProject,
  deleteHomeProject
} from '../utils/api.js';

const MAX_PROJECT_PHOTOS = 5;
const MAX_HOME_PROJECTS = 6;
const sectionOptions = ['Solutions', 'New Releases', 'Clients', 'Home Projects'];

function emptySolutionForm() {
  return { title: '', description: '' };
}

function emptyProjectForm() {
  return { name: '', summary: '', photos: [], photoDraft: '' };
}

function emptyReleaseForm() {
  return { title: '', description: '', price: '', image: '' };
}

function emptyHomeProjectForm() {
  return { title: '', description: '', image: '' };
}

function SolutionsPage() {
  const [activeSection, setActiveSection] = useState('Solutions');

  const [solutions, setSolutions] = useState([]);
  const [releases, setReleases] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const [selectedSolutionId, setSelectedSolutionId] = useState('');
  const [solutionForm, setSolutionForm] = useState(emptySolutionForm());
  const [newSolutionForm, setNewSolutionForm] = useState(emptySolutionForm());
  const [projectForm, setProjectForm] = useState(emptyProjectForm());

  const [releaseForm, setReleaseForm] = useState(emptyReleaseForm());
  const [clientName, setClientName] = useState('');

  const [homeProjects, setHomeProjects] = useState([]);
  const [homeProjectForm, setHomeProjectForm] = useState(emptyHomeProjectForm());

  const [savingKey, setSavingKey] = useState(null);

  const showNotice = (type, message) => {
    setNotice({ type, message });
    window.clearTimeout(showNotice._t);
    showNotice._t = window.setTimeout(() => setNotice(null), 3500);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [solutionsData, releasesData, clientsData, homeProjectsData] = await Promise.all([
        fetchSolutions(),
        fetchReleases(),
        fetchClients(),
        fetchHomeProjects()
      ]);
      setSolutions(solutionsData);
      setReleases(releasesData);
      setClients(clientsData);
      setHomeProjects(homeProjectsData);
    } catch (err) {
      showNotice('error', err.message || 'Failed to load content from the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const selectedSolution = useMemo(
    () => solutions.find((item) => String(item.id) === String(selectedSolutionId)) ?? null,
    [solutions, selectedSolutionId]
  );

  useEffect(() => {
    if (selectedSolution) {
      setSolutionForm({ title: selectedSolution.title, description: selectedSolution.description });
    } else {
      setSolutionForm(emptySolutionForm());
    }
    setProjectForm(emptyProjectForm());
  }, [selectedSolution]);

  const runAction = async (key, action, successMessage) => {
    setSavingKey(key);
    try {
      await action();
      if (successMessage) showNotice('success', successMessage);
    } catch (err) {
      showNotice('error', err.message || 'Something went wrong.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleCreateSolution = () => {
    if (!newSolutionForm.title.trim()) return;
    runAction('create-solution', async () => {
      const created = await createSolution({
        title: newSolutionForm.title.trim(),
        description: newSolutionForm.description.trim(),
        projects: []
      });
      setNewSolutionForm(emptySolutionForm());
      await loadAll();
      setSelectedSolutionId(String(created.id));
    }, 'Solution category created.');
  };

  const handleSaveSolutionMeta = () => {
    if (!selectedSolution || !solutionForm.title.trim()) return;
    runAction('save-solution', async () => {
      await updateSolution(selectedSolution.id, {
        title: solutionForm.title.trim(),
        description: solutionForm.description.trim()
      });
      await loadAll();
    }, 'Solution updated.');
  };

  const handleDeleteSolution = (id) => {
    runAction(`delete-solution-${id}`, async () => {
      await deleteSolution(id);
      if (String(selectedSolutionId) === String(id)) setSelectedSolutionId('');
      await loadAll();
    }, 'Solution deleted.');
  };

  const handleAddProjectPhoto = () => {
    const url = projectForm.photoDraft.trim();
    if (!url || projectForm.photos.length >= MAX_PROJECT_PHOTOS) return;
    setProjectForm((prev) => ({ ...prev, photos: [...prev.photos, url], photoDraft: '' }));
  };

  const handleRemoveProjectPhoto = (index) => {
    setProjectForm((prev) => ({ ...prev, photos: prev.photos.filter((_, i) => i !== index) }));
  };

  const handleAddProject = () => {
    if (!selectedSolution || !projectForm.name.trim() || !projectForm.summary.trim()) return;
    runAction('add-project', async () => {
      const nextProjects = [
        ...selectedSolution.projects,
        { name: projectForm.name.trim(), summary: projectForm.summary.trim(), photos: projectForm.photos }
      ];
      await updateSolution(selectedSolution.id, { projects: nextProjects });
      await loadAll();
      setProjectForm(emptyProjectForm());
    }, 'Project added.');
  };

  const handleRemoveProject = (projectIndex) => {
    if (!selectedSolution) return;
    runAction(`remove-project-${projectIndex}`, async () => {
      const nextProjects = selectedSolution.projects.filter((_, i) => i !== projectIndex);
      await updateSolution(selectedSolution.id, { projects: nextProjects });
      await loadAll();
    }, 'Project removed.');
  };

  const handleCreateRelease = () => {
    if (!releaseForm.title.trim() || !releaseForm.price.trim()) return;
    runAction('create-release', async () => {
      await createRelease({
        title: releaseForm.title.trim(),
        description: releaseForm.description.trim(),
        price: releaseForm.price.trim(),
        image: releaseForm.image.trim()
      });
      setReleaseForm(emptyReleaseForm());
      await loadAll();
    }, 'Release added.');
  };

  const handleDeleteRelease = (id) => {
    runAction(`delete-release-${id}`, async () => {
      await deleteRelease(id);
      await loadAll();
    }, 'Release deleted.');
  };

  const handleCreateClient = () => {
    if (!clientName.trim()) return;
    runAction('create-client', async () => {
      await createClient({ name: clientName.trim() });
      setClientName('');
      await loadAll();
    }, 'Client added.');
  };

  const handleDeleteClient = (id) => {
    runAction(`delete-client-${id}`, async () => {
      await deleteClient(id);
      await loadAll();
    }, 'Client deleted.');
  };

  const handleCreateHomeProject = () => {
    if (!homeProjectForm.title.trim() || homeProjects.length >= MAX_HOME_PROJECTS) return;
    runAction('create-home-project', async () => {
      await createHomeProject({
        title: homeProjectForm.title.trim(),
        description: homeProjectForm.description.trim(),
        image: homeProjectForm.image.trim()
      });
      setHomeProjectForm(emptyHomeProjectForm());
      await loadAll();
    }, 'Project added to homepage.');
  };

  const handleDeleteHomeProject = (id) => {
    runAction(`delete-home-project-${id}`, async () => {
      await deleteHomeProject(id);
      await loadAll();
    }, 'Project removed from homepage.');
  };

  const inputClass =
    'mt-3 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-red focus:ring-2 focus:ring-red/20';

  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-8 shadow-glow">
        <p className="text-sm uppercase tracking-[0.35em] text-red">Content Management</p>
        <h1 className="mt-4 text-4xl font-semibold text-white">Manage site content</h1>
        <p className="mt-4 text-slate-400">Changes here are saved to the live backend and reflected on the public website immediately.</p>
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

      <div className="flex flex-wrap gap-3">
        {sectionOptions.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setActiveSection(option)}
            className={`rounded-full px-6 py-3 text-sm font-semibold transition ${
              activeSection === option ? 'bg-red text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-16 text-center text-slate-400">
          Loading content…
        </div>
      ) : (
        <>
          {activeSection === 'Solutions' && (
            <div className="space-y-6">
              <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">All solutions</p>
                <select
                  value={selectedSolutionId}
                  onChange={(event) => setSelectedSolutionId(event.target.value)}
                  className={inputClass}
                >
                  <option value="">— Select a solution to edit —</option>
                  {solutions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>

                <div className="mt-8 border-t border-slate-800 pt-6">
                  <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Create new solution category</p>
                  <label className="mt-4 block text-sm text-slate-300">Title</label>
                  <input
                    value={newSolutionForm.title}
                    onChange={(event) => setNewSolutionForm((prev) => ({ ...prev, title: event.target.value }))}
                    className={inputClass}
                  />
                  <label className="mt-4 block text-sm text-slate-300">Solution description</label>
                  <textarea
                    value={newSolutionForm.description}
                    onChange={(event) => setNewSolutionForm((prev) => ({ ...prev, description: event.target.value }))}
                    rows={3}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    disabled={savingKey === 'create-solution'}
                    onClick={handleCreateSolution}
                    className="mt-5 inline-flex items-center justify-center rounded-full bg-red px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
                  >
                    {savingKey === 'create-solution' ? 'Creating…' : 'Create solution'}
                  </button>
                </div>
              </div>

              {selectedSolution && (
                <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Editing: {selectedSolution.title}</p>
                    <button
                      type="button"
                      disabled={savingKey === `delete-solution-${selectedSolution.id}`}
                      onClick={() => handleDeleteSolution(selectedSolution.id)}
                      className="rounded-full bg-slate-800 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red hover:text-white disabled:opacity-50"
                    >
                      Delete category
                    </button>
                  </div>

                  <label className="mt-6 block text-sm text-slate-300">Title</label>
                  <input
                    value={solutionForm.title}
                    onChange={(event) => setSolutionForm((prev) => ({ ...prev, title: event.target.value }))}
                    className={inputClass}
                  />
                  <label className="mt-4 block text-sm text-slate-300">Solution description</label>
                  <textarea
                    value={solutionForm.description}
                    onChange={(event) => setSolutionForm((prev) => ({ ...prev, description: event.target.value }))}
                    rows={3}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    disabled={savingKey === 'save-solution'}
                    onClick={handleSaveSolutionMeta}
                    className="mt-5 inline-flex items-center justify-center rounded-full bg-red px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
                  >
                    {savingKey === 'save-solution' ? 'Saving…' : 'Save changes'}
                  </button>

                  <div className="mt-8 border-t border-slate-800 pt-6">
                    <p className="text-sm uppercase tracking-[0.35em] text-slate-400">
                      Projects ({selectedSolution.projects.length})
                    </p>

                    <div className="mt-4 space-y-4">
                      {selectedSolution.projects.map((project, index) => (
                        <div key={`${project.name}-${index}`} className="rounded-3xl border border-slate-800 bg-slate-950 p-5">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-base font-semibold text-white">{project.name}</p>
                              <p className="mt-2 text-sm text-slate-400">{project.summary}</p>
                            </div>
                            <button
                              type="button"
                              disabled={savingKey === `remove-project-${index}`}
                              onClick={() => handleRemoveProject(index)}
                              className="shrink-0 rounded-full bg-slate-800 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red hover:text-white disabled:opacity-50"
                            >
                              Remove
                            </button>
                          </div>
                          {project.photos.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {project.photos.map((photo, photoIndex) => (
                                <img
                                  key={photoIndex}
                                  src={photo}
                                  alt={`${project.name} ${photoIndex + 1}`}
                                  className="h-16 w-16 rounded-2xl object-cover"
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                      {selectedSolution.projects.length === 0 && (
                        <p className="text-sm text-slate-500">No projects added yet.</p>
                      )}
                    </div>

                    <div className="mt-6 rounded-3xl border border-dashed border-slate-700 bg-slate-950 p-5">
                      <p className="text-sm font-semibold text-white">Add new project</p>
                      <label className="mt-4 block text-sm text-slate-300">Project name</label>
                      <input
                        value={projectForm.name}
                        onChange={(event) => setProjectForm((prev) => ({ ...prev, name: event.target.value }))}
                        className={inputClass}
                      />
                      <label className="mt-4 block text-sm text-slate-300">Small description</label>
                      <textarea
                        value={projectForm.summary}
                        onChange={(event) => setProjectForm((prev) => ({ ...prev, summary: event.target.value }))}
                        rows={2}
                        className={inputClass}
                      />
                      <label className="mt-4 block text-sm text-slate-300">
                        Photo URL ({projectForm.photos.length}/{MAX_PROJECT_PHOTOS})
                      </label>
                      <div className="mt-3 flex gap-3">
                        <input
                          value={projectForm.photoDraft}
                          onChange={(event) => setProjectForm((prev) => ({ ...prev, photoDraft: event.target.value }))}
                          placeholder="https://…"
                          disabled={projectForm.photos.length >= MAX_PROJECT_PHOTOS}
                          className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-red focus:ring-2 focus:ring-red/20 disabled:opacity-50"
                        />
                        <button
                          type="button"
                          onClick={handleAddProjectPhoto}
                          disabled={projectForm.photos.length >= MAX_PROJECT_PHOTOS}
                          className="shrink-0 rounded-full bg-slate-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red disabled:opacity-50"
                        >
                          Add photo
                        </button>
                      </div>
                      {projectForm.photos.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {projectForm.photos.map((photo, index) => (
                            <div key={index} className="group relative overflow-hidden rounded-2xl border border-slate-700">
                              <img src={photo} alt="preview" className="h-16 w-16 object-cover" />
                              <button
                                type="button"
                                onClick={() => handleRemoveProjectPhoto(index)}
                                className="absolute inset-0 flex items-center justify-center bg-black/70 text-xs text-white opacity-0 transition group-hover:opacity-100"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <button
                        type="button"
                        disabled={savingKey === 'add-project'}
                        onClick={handleAddProject}
                        className="mt-5 inline-flex items-center justify-center rounded-full bg-red px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
                      >
                        {savingKey === 'add-project' ? 'Adding…' : 'Add project'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSection === 'New Releases' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Add new release</p>
                <label className="mt-6 block text-sm text-slate-300">Product title</label>
                <input
                  value={releaseForm.title}
                  onChange={(event) => setReleaseForm((prev) => ({ ...prev, title: event.target.value }))}
                  className={inputClass}
                />
                <label className="mt-4 block text-sm text-slate-300">Description</label>
                <textarea
                  value={releaseForm.description}
                  onChange={(event) => setReleaseForm((prev) => ({ ...prev, description: event.target.value }))}
                  rows={3}
                  className={inputClass}
                />
                <label className="mt-4 block text-sm text-slate-300">Price</label>
                <input
                  value={releaseForm.price}
                  onChange={(event) => setReleaseForm((prev) => ({ ...prev, price: event.target.value }))}
                  placeholder="$9,900"
                  className={inputClass}
                />
                <label className="mt-4 block text-sm text-slate-300">Product image URL</label>
                <input
                  value={releaseForm.image}
                  onChange={(event) => setReleaseForm((prev) => ({ ...prev, image: event.target.value }))}
                  placeholder="https://…"
                  className={inputClass}
                />
                {releaseForm.image && (
                  <div className="mt-4 overflow-hidden rounded-3xl border border-slate-700 bg-slate-950">
                    <img src={releaseForm.image} alt="preview" className="h-48 w-full object-cover" />
                  </div>
                )}
                <button
                  type="button"
                  disabled={savingKey === 'create-release'}
                  onClick={handleCreateRelease}
                  className="mt-6 inline-flex items-center justify-center rounded-full bg-red px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
                >
                  {savingKey === 'create-release' ? 'Adding…' : 'Add release'}
                </button>
              </div>

              <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Existing releases</p>
                <div className="mt-4 space-y-4">
                  {releases.map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-950 p-5">
                      <div className="flex gap-4">
                        {item.image ? (
                          <img src={item.image} alt={item.title} className="h-20 w-20 rounded-2xl object-cover" />
                        ) : (
                          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-900 text-xs text-slate-500">No image</div>
                        )}
                        <div>
                          <p className="font-semibold text-white">{item.title}</p>
                          <p className="mt-1 text-sm text-slate-400">{item.description}</p>
                          <p className="mt-1 text-sm font-semibold text-white">{item.price}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={savingKey === `delete-release-${item.id}`}
                        onClick={() => handleDeleteRelease(item.id)}
                        className="shrink-0 rounded-full bg-slate-800 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red hover:text-white disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                  {releases.length === 0 && <p className="text-sm text-slate-500">No releases yet.</p>}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'Clients' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Add new client</p>
                <label className="mt-6 block text-sm text-slate-300">Client name</label>
                <input
                  value={clientName}
                  onChange={(event) => setClientName(event.target.value)}
                  className={inputClass}
                />
                <button
                  type="button"
                  disabled={savingKey === 'create-client'}
                  onClick={handleCreateClient}
                  className="mt-6 inline-flex items-center justify-center rounded-full bg-red px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
                >
                  {savingKey === 'create-client' ? 'Adding…' : 'Add client'}
                </button>
              </div>

              <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Existing clients</p>
                <div className="mt-4 space-y-3">
                  {clients.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-950 p-5">
                      <p className="font-semibold text-white">{item.name}</p>
                      <button
                        type="button"
                        disabled={savingKey === `delete-client-${item.id}`}
                        onClick={() => handleDeleteClient(item.id)}
                        className="shrink-0 rounded-full bg-slate-800 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red hover:text-white disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                  {clients.length === 0 && <p className="text-sm text-slate-500">No clients yet.</p>}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'Home Projects' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">
                  Add homepage project ({homeProjects.length}/{MAX_HOME_PROJECTS})
                </p>
                <label className="mt-6 block text-sm text-slate-300">Project name</label>
                <input
                  value={homeProjectForm.title}
                  onChange={(event) => setHomeProjectForm((prev) => ({ ...prev, title: event.target.value }))}
                  disabled={homeProjects.length >= MAX_HOME_PROJECTS}
                  className={`${inputClass} disabled:opacity-50`}
                />
                <label className="mt-4 block text-sm text-slate-300">Short description</label>
                <textarea
                  value={homeProjectForm.description}
                  onChange={(event) => setHomeProjectForm((prev) => ({ ...prev, description: event.target.value }))}
                  rows={3}
                  disabled={homeProjects.length >= MAX_HOME_PROJECTS}
                  className={`${inputClass} disabled:opacity-50`}
                />
                <label className="mt-4 block text-sm text-slate-300">Image URL</label>
                <input
                  value={homeProjectForm.image}
                  onChange={(event) => setHomeProjectForm((prev) => ({ ...prev, image: event.target.value }))}
                  placeholder="https://…"
                  disabled={homeProjects.length >= MAX_HOME_PROJECTS}
                  className={`${inputClass} disabled:opacity-50`}
                />
                {homeProjectForm.image && (
                  <div className="mt-4 overflow-hidden rounded-3xl border border-slate-700 bg-slate-950">
                    <img src={homeProjectForm.image} alt="preview" className="h-48 w-full object-cover" />
                  </div>
                )}
                {homeProjects.length >= MAX_HOME_PROJECTS ? (
                  <p className="mt-5 text-sm text-slate-400">
                    Maximum of {MAX_HOME_PROJECTS} projects reached. Remove one to add another.
                  </p>
                ) : (
                  <button
                    type="button"
                    disabled={savingKey === 'create-home-project'}
                    onClick={handleCreateHomeProject}
                    className="mt-6 inline-flex items-center justify-center rounded-full bg-red px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
                  >
                    {savingKey === 'create-home-project' ? 'Adding…' : 'Add project'}
                  </button>
                )}
              </div>

              <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Homepage "Our best projects"</p>
                <div className="mt-4 space-y-4">
                  {homeProjects.map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-4 rounded-3xl border border-slate-800 bg-slate-950 p-5">
                      <div className="flex gap-4">
                        {item.image ? (
                          <img src={item.image} alt={item.title} className="h-20 w-20 rounded-2xl object-cover" />
                        ) : (
                          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-900 text-xs text-slate-500">No image</div>
                        )}
                        <div>
                          <p className="font-semibold text-white">{item.title}</p>
                          <p className="mt-1 text-sm text-slate-400">{item.description}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={savingKey === `delete-home-project-${item.id}`}
                        onClick={() => handleDeleteHomeProject(item.id)}
                        className="shrink-0 rounded-full bg-slate-800 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red hover:text-white disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                  {homeProjects.length === 0 && <p className="text-sm text-slate-500">No homepage projects yet.</p>}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default SolutionsPage;
