import { useState, useCallback, useEffect } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import {
  EyeIcon,
  NoSymbolIcon as BanIcon,
  CheckBadgeIcon,
  UserGroupIcon,
  FunnelIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import Layout from '@/components/Layout';
import DataTable, { Column } from '@/components/DataTable';
import toast from 'react-hot-toast';
import { fetchUsers, transformBackendUser, banUser, verifyUser, User } from '@/services/dashboard';

const roleColors: Record<string, string> = {
  user: 'bg-gray-100 text-gray-700',
  operator: 'bg-purple-100 text-purple-700',
  admin: 'bg-red-100 text-red-700',
  tn_admin: 'bg-blue-100 text-blue-700',
  moderator: 'bg-amber-100 text-amber-700',
};

const roleLabels: Record<string, string> = {
  user: 'Pengguna',
  operator: 'Operator',
  admin: 'Admin',
  tn_admin: 'TN Admin',
  moderator: 'Moderator',
};

const verificationLabels: Record<number, { label: string; color: string }> = {
  0: { label: 'Belum Terverifikasi', color: 'bg-gray-100 text-gray-600' },
  1: { label: 'Dasar', color: 'bg-blue-100 text-blue-700' },
  2: { label: 'Terverifikasi', color: 'bg-green-100 text-green-700' },
  3: { label: 'Premium', color: 'bg-purple-100 text-purple-700' },
};

const UsersPage: NextPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterVerification, setFilterVerification] = useState<string>('all');

  const fetchUsersData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch all users (large page size) for client-side pagination in DataTable
      const result = await fetchUsers({ page: 1, limit: 500 });
      const transformedUsers = result.data.map(transformBackendUser);
      setUsers(transformedUsers);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      toast.error('Gagal memuat data pengguna');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsersData();
  }, [fetchUsersData]);

  const handleBanUser = useCallback(async (userId: string) => {
    if (!confirm('Yakin ingin melarang pengguna ini?')) return;

    const success = await banUser(userId);
    if (success) {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'banned' } : u));
      toast.success('Pengguna telah dilarang');
    } else {
      toast.error('Gagal melarang pengguna');
    }
  }, []);

  const handleVerifyUser = useCallback(async (userId: string) => {
    const updated = await verifyUser(userId);
    if (updated) {
      const transformed = transformBackendUser(updated);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, verificationLevel: transformed.verificationLevel } : u));
      toast.success('Pengguna berhasil diverifikasi');
    } else {
      toast.error('Gagal memverifikasi pengguna');
    }
  }, []);

  const filteredUsers = users.filter((user) => {
    if (filterRole !== 'all' && user.role !== filterRole) return false;
    if (filterVerification !== 'all' && user.verificationLevel !== parseInt(filterVerification, 10)) return false;
    return true;
  });

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Pengguna',
      sortable: true,
      render: (user) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-primary-700">
              {user.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900">{user.name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Peran',
      sortable: true,
      render: (user) => (
        <span className={`badge ${roleColors[user.role]}`}>
          {roleLabels[user.role] ?? user.role}
        </span>
      ),
    },
    {
      key: 'verificationLevel',
      header: 'Verifikasi',
      sortable: true,
      render: (user) => (
        <span className={`badge ${verificationLabels[user.verificationLevel].color}`}>
          {verificationLabels[user.verificationLevel].label}
        </span>
      ),
    },
    {
      key: 'joinedAt',
      header: 'Bergabung',
      sortable: true,
      render: (user) => format(new Date(user.joinedAt), 'MMM d, yyyy'),
    },
    {
      key: 'tripsCount',
      header: 'Trip',
      sortable: true,
      render: (user) => user.tripsCount,
    },
    {
      key: 'status',
      header: 'Status',
      render: (user) => (
        <span className={`badge ${user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {user.status === 'active' ? 'Aktif' : 'Dilarang'}
        </span>
      ),
    },
  ];

  return (
    <>
      <Head>
        <title>Pengguna - Jejak</title>
      </Head>
      <Layout>
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Manajemen Pengguna</h1>
              <p className="text-gray-500 mt-1">Kelola dan verifikasi pengguna platform</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <FunnelIcon className="w-4 h-4 text-gray-400" />
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="all">Semua Peran</option>
                  <option value="user">Pengguna</option>
                  <option value="operator">Operator</option>
                  <option value="admin">Admin</option>
                  <option value="tn_admin">TN Admin</option>
                  <option value="moderator">Moderator</option>
                </select>
                <select
                  value={filterVerification}
                  onChange={(e) => setFilterVerification(e.target.value)}
                  className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="all">Semua Level</option>
                  <option value="0">Belum Terverifikasi</option>
                  <option value="1">Dasar</option>
                  <option value="2">Terverifikasi</option>
                  <option value="3">Premium</option>
                </select>
              </div>
              <button
                onClick={() => { fetchUsersData(); }}
                disabled={loading}
                className="btn-secondary flex items-center gap-2"
              >
                <ArrowPathIcon className="w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filteredUsers}
            keyExtractor={(user) => user.id}
            searchPlaceholder="Cari nama atau email..."
            pageSize={10}
            isLoading={loading}
            actions={(user) => (
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => toast.success('Melihat detail pengguna')}
                  className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                  title="Lihat"
                >
                  <EyeIcon className="w-4 h-4" />
                </button>
                {user.verificationLevel < 3 && user.role === 'user' && (
                  <button
                    onClick={() => handleVerifyUser(user.id)}
                    className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    title="Verifikasi"
                  >
                    <CheckBadgeIcon className="w-4 h-4" />
                  </button>
                )}
                {user.status === 'active' && user.role !== 'admin' && (
                  <button
                    onClick={() => handleBanUser(user.id)}
                    className="p-1.5 text-gray-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-colors"
                    title="Larang"
                  >
                    <BanIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          />
        </div>
      </Layout>
    </>
  );
};

export default UsersPage;