import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    homeCity: '',
    travelStyle: 'Balanced',
    agencyName: '',
    agencyBio: '',
    savedTravellers: [],
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        homeCity: user.homeCity || '',
        travelStyle: user.travelStyle || 'Balanced',
        agencyName: user.agencyName || '',
        agencyBio: user.agencyBio || '',
        savedTravellers: user.savedTravellers || [],
      });
    }
  }, [user]);

  const addCompanion = () => {
    setForm((prev) => ({
      ...prev,
      savedTravellers: [...prev.savedTravellers, { name: '', ageGroup: 'Adult', relation: 'Companion' }],
    }));
  };

  const updateCompanion = (idx, field, val) => {
    setForm((prev) => {
      const next = [...prev.savedTravellers];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, savedTravellers: next };
    });
  };

  const removeCompanion = (idx) => {
    setForm((prev) => ({
      ...prev,
      savedTravellers: prev.savedTravellers.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      await api.put('/auth/profile', form);
      await refreshUser();
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save profile');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2.5 text-sm outline-none focus:border-[#12352D] focus:bg-white';

  return (
    <DashboardLayout
      title={user?.role === 'provider' ? 'Agency Profile' : 'Travel Profile & Saved Companions'}
      subtitle="Keep your home city, preferred travel style, and companion details ready for bookings."
    >
      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-[22px] border border-[#E5DFD5] bg-white p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">Home City</label>
            <input
              type="text"
              value={form.homeCity}
              onChange={(e) => setForm({ ...form, homeCity: e.target.value })}
              placeholder="e.g. Mumbai"
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
              Preferred Travel Style
            </label>
            <select
              value={form.travelStyle}
              onChange={(e) => setForm({ ...form, travelStyle: e.target.value })}
              className={inputCls}
            >
              <option value="Balanced">Balanced</option>
              <option value="Luxury Boutique">Luxury Boutique</option>
              <option value="Adventure">Adventure</option>
              <option value="Cultural">Cultural</option>
              <option value="Slow Coastal">Slow Coastal</option>
            </select>
          </div>
        </div>

        {user?.role === 'provider' && (
          <div className="space-y-4 border-t border-[#E5DFD5] pt-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                Agency Name
              </label>
              <input
                type="text"
                value={form.agencyName}
                onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#5A6B65]">
                Agency Bio
              </label>
              <textarea
                rows={3}
                value={form.agencyBio}
                onChange={(e) => setForm({ ...form, agencyBio: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {user?.role === 'traveller' && (
          <div className="border-t border-[#E5DFD5] pt-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-editorial text-xl font-bold text-[#12352D]">
                Saved Travellers / Companions
              </h2>
              <button
                type="button"
                onClick={addCompanion}
                className="inline-flex items-center gap-1 rounded-full bg-[#E2EFEA] px-3.5 py-1.5 text-xs font-bold text-[#12352D]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Traveller
              </button>
            </div>
            {form.savedTravellers.length === 0 ? (
              <p className="text-xs text-[#5A6B65]">No companions saved yet.</p>
            ) : (
              <div className="space-y-3">
                {form.savedTravellers.map((t, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E5DFD5] bg-[#FAF7F2] p-3 sm:grid-cols-3"
                  >
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={t.name}
                      onChange={(e) => updateCompanion(idx, 'name', e.target.value)}
                      className={inputCls}
                    />
                    <select
                      value={t.ageGroup}
                      onChange={(e) => updateCompanion(idx, 'ageGroup', e.target.value)}
                      className={inputCls}
                    >
                      <option value="Adult">Adult</option>
                      <option value="Child">Child</option>
                      <option value="Senior">Senior</option>
                    </select>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Relation (e.g. Friend)"
                        value={t.relation}
                        onChange={(e) => updateCompanion(idx, 'relation', e.target.value)}
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() => removeCompanion(idx)}
                        className="rounded-full p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-coral rounded-full px-7 py-2.5 text-sm disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
