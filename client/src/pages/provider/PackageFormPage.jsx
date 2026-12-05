import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';

export default function PackageFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    destinationId: '',
    title: '',
    summary: '',
    category: 'Tour Package',
    durationDays: 4,
    price: 35000,
    capacity: 10,
    inclusionsText: 'Boutique Stay, Daily Breakfast, Local Guide',
    imageUrl: '',
    status: 'published',
  });

  useEffect(() => {
    const loadInit = async () => {
      try {
        const destRes = await api.get('/destinations');
        const destList = destRes.data.destinations || [];
        setDestinations(destList);

        if (isEdit) {
          const { data } = await api.get(`/packages/${id}`);
          const p = data.package;
          setForm({
            destinationId: p.destinationId?._id || p.destinationId || destList[0]?._id || '',
            title: p.title || '',
            summary: p.summary || '',
            category: p.category || 'Tour Package',
            durationDays: p.durationDays || 4,
            price: p.price || 0,
            capacity: p.capacity || 10,
            inclusionsText: (p.inclusions || []).join(', '),
            imageUrl: p.images?.[0] || '',
            status: p.status || 'published',
          });
        } else {
          setForm((prev) => ({ ...prev, destinationId: destList[0]?._id || '' }));
        }
      } catch {
        toast.error('Failed to load package form');
        navigate('/provider/dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadInit();
  }, [id, isEdit, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 3 || form.summary.trim().length < 10) {
      toast.error('Provide a clear package title and summary (10+ characters).');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        destinationId: form.destinationId,
        title: form.title.trim(),
        summary: form.summary.trim(),
        category: form.category,
        durationDays: Number(form.durationDays),
        price: Number(form.price),
        capacity: Number(form.capacity),
        inclusions: form.inclusionsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        images: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
        status: form.status,
      };

      if (isEdit) {
        await api.put(`/packages/${id}`, payload);
        toast.success('Package updated!');
      } else {
        await api.post('/packages', payload);
        toast.success('Package published!');
      }
      navigate('/provider/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save package');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2.5 text-sm outline-none focus:border-[#12352D] focus:bg-white';

  return (
    <DashboardLayout
      title={isEdit ? 'Edit Package' : 'List New Travel Package'}
      subtitle="Configure pricing, inclusions, capacity, and destination."
    >
      {loading ? (
        <div className="skeleton h-80 rounded-[22px]" />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[22px] border border-[#E5DFD5] bg-white p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                Destination
              </label>
              <select
                value={form.destinationId}
                onChange={(e) => setForm({ ...form, destinationId: e.target.value })}
                className={inputCls}
              >
                {destinations.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}, {d.country}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputCls}
              >
                <option value="Tour Package">Tour Package</option>
                <option value="Boutique Stay">Boutique Stay</option>
                <option value="Guided Activity">Guided Activity</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
              Package Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Aegean Sunset Sail & Cave Suite"
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                Price (₹)
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                Days
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.durationDays}
                onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                Capacity
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputCls}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
              Inclusions (comma-separated)
            </label>
            <input
              type="text"
              value={form.inclusionsText}
              onChange={(e) => setForm({ ...form, inclusionsText: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
              Cover Image URL (Optional — defaults to Destination Cover)
            </label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className={inputCls}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">Summary</label>
            <textarea
              rows={3}
              required
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/provider/dashboard')}
              className="btn-secondary rounded-full px-5 py-2.5 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-coral rounded-full px-6 py-2.5 text-sm disabled:opacity-60"
            >
              {saving ? 'Saving...' : isEdit ? 'Update Package' : 'Publish Package'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
