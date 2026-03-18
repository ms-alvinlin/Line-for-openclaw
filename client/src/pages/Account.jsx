import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Account() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState({ name: '', email: '' });
  const [profilePassword, setProfilePassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) setProfile({ name: user.name || '', email: user.email || '' });
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload = { name: profile.name, email: profile.email };
      if (profile.email !== user.email) payload.currentPassword = profilePassword;
      const res = await api.put('/auth/profile', payload);
      setUser((prev) => ({ ...prev, name: res.data.user.name, email: res.data.user.email }));
      setProfilePassword('');
      toast.success('個人資料已更新');
    } catch (err) {
      toast.error(err.response?.data?.error || '更新失敗');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    const { currentPassword, newPassword, confirmPassword } = pwForm;
    if (newPassword.length < 8) return toast.error('新密碼至少需要 8 個字元');
    if (newPassword !== confirmPassword) return toast.error('新密碼與確認密碼不一致');
    setSavingPw(true);
    try {
      await api.put('/auth/password', { currentPassword, newPassword });
      toast.success('密碼已更新');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || '密碼更新失敗');
    } finally {
      setSavingPw(false);
    }
  };

  const emailChanged = profile.email !== (user?.email || '');

  return (
    <div className="p-6 space-y-6 max-w-lg">
      <h1 className="text-xl font-semibold">帳號設定</h1>

      {/* Profile */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h2 className="font-medium text-gray-700">個人資料</h2>
        <form onSubmit={handleProfileSave} className="space-y-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">顯示名稱</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="管理員名稱"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Email（登入帳號）</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="admin@example.com"
            />
          </div>
          {emailChanged && (
            <div>
              <label className="block text-sm text-gray-600 mb-1">目前密碼（變更 Email 需要驗證）</label>
              <input
                type="password"
                value={profilePassword}
                onChange={(e) => setProfilePassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="輸入目前密碼確認身份"
                required
              />
            </div>
          )}
          <button
            type="submit"
            disabled={savingProfile}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg disabled:opacity-50"
          >
            {savingProfile ? '儲存中...' : '儲存資料'}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h2 className="font-medium text-gray-700">修改密碼</h2>
        <form onSubmit={handlePasswordSave} className="space-y-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">目前密碼</label>
            <input
              type="password"
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="輸入目前密碼"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">新密碼</label>
            <input
              type="password"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="至少 8 個字元"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">確認新密碼</label>
            <input
              type="password"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="再次輸入新密碼"
              required
            />
          </div>
          <button
            type="submit"
            disabled={savingPw}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg disabled:opacity-50"
          >
            {savingPw ? '更新中...' : '更新密碼'}
          </button>
        </form>
      </div>
    </div>
  );
}
