function ImagesPage() {
  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-8 shadow-glow">
        <p className="text-sm uppercase tracking-[0.35em] text-red">Images Management</p>
        <h1 className="mt-4 text-4xl font-semibold text-white">Manage website assets</h1>
        <p className="mt-4 text-slate-400">Prepare to upload hero images, gallery assets, and background visuals for the site.</p>
      </div>

      <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Image upload placeholder</p>
        <div className="mt-6 rounded-3xl border border-dashed border-slate-700 p-10 text-center text-slate-400">
          <p className="text-lg font-semibold text-white">Upload interface coming soon</p>
          <p className="mt-2 text-sm leading-6">This panel will let you upload files and manage website imagery.</p>
        </div>
      </div>
    </div>
  );
}

export default ImagesPage;
