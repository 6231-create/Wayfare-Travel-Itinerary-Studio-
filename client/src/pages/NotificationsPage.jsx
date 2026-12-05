import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, CheckCheck, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/formatters';

export default function NotificationsPage() {
  const { setUnreadCount } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      toast.error('Unable to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkRead = async (e, item) => {
    e.stopPropagation();
    if (item.readAt) return;
    try {
      await api.patch(`/notifications/${item._id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === item._id ? { ...n, readAt: new Date().toISOString() } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      toast.error('Failed to mark notification read');
    }
  };

  const handleMarkAll = async () => {
    await api.patch('/notifications/read-all');
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() }))
    );
    setUnreadCount(0);
    toast.success('All notifications marked read');
  };

  const handleDelete = async (e, item) => {
    e.stopPropagation();
    await api.delete(`/notifications/${item._id}`);
    setNotifications((prev) => prev.filter((n) => n._id !== item._id));
    if (!item.readAt) setUnreadCount((c) => Math.max(0, c - 1));
  };

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Booking confirmations, partner updates, and itinerary alerts."
      actions={
        notifications.some((n) => !n.readAt) && (
          <button
            type="button"
            onClick={handleMarkAll}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs"
          >
            <CheckCheck className="h-4 w-4 text-[#E06D44]" />
            Mark all read
          </button>
        )
      }
    >
      {loading ? (
        <div className="skeleton h-64 rounded-[22px]" />
      ) : notifications.length === 0 ? (
        <div className="wayfare-card p-10 text-center text-sm text-[#5A6B65]">
          You have no notifications right now.
        </div>
      ) : (
        <div className="divide-y divide-[#E5DFD5] overflow-hidden rounded-[22px] border border-[#E5DFD5] bg-white">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center ${
                !n.readAt ? 'bg-[#E2EFEA]/45' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  if (n.relatedUrl) navigate(n.relatedUrl);
                }}
                className="min-w-0 flex-1 text-left"
              >
                <h3 className="text-sm font-extrabold text-[#12352D]">{n.title}</h3>
                <p className="mt-1 text-sm text-[#5A6B65]">{n.message}</p>
                <p className="mt-1 text-[11px] text-[#5A6B65]/80">{formatDateTime(n.createdAt)}</p>
              </button>
              <div className="flex shrink-0 items-center gap-2">
                {!n.readAt && (
                  <button
                    type="button"
                    onClick={(e) => handleMarkRead(e, n)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-white px-3 py-1 text-xs font-bold text-[#12352D]"
                  >
                    <Check className="h-3 w-3" /> Mark read
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => handleDelete(e, n)}
                  className="rounded-full p-2 text-[#5A6B65] hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
