import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DashboardLayout from '../components/DashboardLayout';

export default function SettingsPage() {
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success(data.message);
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update password');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full rounded-xl border border-[#E5DFD5] bg-[#FAF7F2] px-4 py-2.5 text-sm outline-none focus:border-[#12352D] focus:bg-white';

  return (
    <DashboardLayout title="Account Settings" subtitle="Update your password and security settings.">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-[22px] border border-[#E5DFD5] bg-white p-6"
      >
        <h2 className="font-editorial text-2xl font-bold text-[#12352D]">Change Password</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            type="password"
            required
            placeholder="Current Password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className={inputCls}
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New Password (6+ chars)"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className={inputCls}
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Confirm New Password"
            value={passwords.confirmPassword}
            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
            className={inputCls}
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="btn-primary rounded-full px-6 py-2.5 text-sm disabled:opacity-60"
        >
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </DashboardLayout>
  );
}
