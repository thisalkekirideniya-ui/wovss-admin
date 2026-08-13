import { motion } from 'framer-motion';

function DashboardPage() {
  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-8 shadow-glow">
        <p className="text-sm uppercase tracking-[0.35em] text-red">Admin Dashboard</p>
        <h1 className="mt-4 text-4xl font-semibold text-white">Manage WOV Security content</h1>
        <p className="mt-4 text-slate-400">Use the sidebar to update solutions, website images, and site settings for the owner.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {[
          { title: 'Solutions', value: 'Edit, add & remove solutions' },
          { title: 'Images', value: 'Upload and manage website assets' },
          { title: 'Settings', value: 'Update contact, about, and site copy' }
        ].map((card) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="rounded-[32px] border border-slate-800 bg-slate-900 p-6"
          >
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">{card.title}</p>
            <p className="mt-4 text-2xl font-semibold text-white">{card.value}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default DashboardPage;
