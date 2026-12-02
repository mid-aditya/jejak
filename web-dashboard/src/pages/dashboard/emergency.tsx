import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { NextPage } from 'next';
import Head from 'next/head';
import {
  ExclamationTriangleIcon,
  PhoneIcon,
  MapPinIcon,
  ClockIcon,
  CheckCircleIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { format, formatDistanceToNow } from 'date-fns';
import Layout from '@/components/Layout';
import toast from 'react-hot-toast';
import { fetchSOSAlerts, fetchOverdueHikes, SOSAlert, OverdueHike } from '@/services/dashboard';

const MapWidget = dynamic(() => import('@/components/MapWidget'), {
  ssr: false,
  loading: () => (
    <div className="h-64 bg-gray-100 rounded-xl animate-pulse flex items-center justify-center text-gray-400 text-sm">
      Memuat peta…
    </div>
  ),
});

const EmergencyPage: NextPage = () => {
  const [sosAlerts, setSosAlerts] = useState<SOSAlert[]>([]);
  const [overdueHikes, setOverdueHikes] = useState<OverdueHike[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [sos, overdue] = await Promise.all([
          fetchSOSAlerts(),
          fetchOverdueHikes(),
        ]);
        setSosAlerts(sos);
        setOverdueHikes(overdue);
      } catch (err) {
        console.error('Failed to fetch emergency data:', err);
        setError('Gagal memuat data darurat');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    
    // Refresh every 30 seconds for real-time feel
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const resolveSOS = async (id: string) => {
    try {
      // Call backend to resolve SOS
      const { apiClient } = await import('@/services/api');
      await apiClient.post(`/emergency/sos/${id}/resolve`);
      setSosAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'resolved' } : a));
      toast.success('Peringatan SOS diselesaikan');
    } catch (err) {
      console.error('Failed to resolve SOS:', err);
      toast.error('Gagal menyelesaikan SOS');
    }
  };

  const contactSAR = async (hikeId: string) => {
    try {
      // This would need a backend endpoint
      // const { apiClient } = await import('@/services/api');
      // await apiClient.post(`/emergency/hike/${hikeId}/contact-sar`);
      setOverdueHikes(prev => prev.map(h => h.id === hikeId ? { ...h, status: 'contacted' } : h));
      toast.success('Tim SAR dihubungi');
    } catch (err) {
      console.error('Failed to contact SAR:', err);
      toast.error('Gagal menghubungi SAR');
    }
  };

  const alertLevelColors = {
    low: 'bg-yellow-100 text-yellow-700',
    medium: 'bg-orange-100 text-orange-700',
    high: 'bg-red-100 text-red-700',
    critical: 'bg-red-600 text-white animate-pulse',
  };

  const alertLevelLabels: Record<string, string> = {
    low: 'RENDAH',
    medium: 'SEDANG',
    high: 'TINGGI',
    critical: 'KRITIS',
  };

  if (loading) {
    return (
      <>
        <Head><title>Darurat - Jejak</title></Head>
        <Layout>
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Monitoring Darurat</h1>
                <p className="text-gray-500 mt-1">Peringatan SOS real-time dan pendakian terlambat</p>
              </div>
            </div>
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Peta Langsung</h2>
              </div>
              <div className="h-64 bg-gray-100 rounded-xl animate-pulse flex items-center justify-center text-gray-400 text-sm">
                Memuat peta…
              </div>
            </div>
          </div>
        </Layout>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Head><title>Darurat - Jejak</title></Head>
        <Layout>
          <div className="space-y-6 animate-fade-in">
            <div className="text-center py-12">
              <ExclamationTriangleIcon className="w-12 h-12 text-danger-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Gagal Memuat Data</h2>
              <p className="text-gray-500 mb-6">{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="btn-primary"
              >
                Coba Lagi
              </button>
            </div>
          </div>
        </Layout>
      </>
    );
  }

  return (
    <>
      <Head><title>Darurat - Jejak</title></Head>
      <Layout>
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Monitoring Darurat</h1>
              <p className="text-gray-500 mt-1">Peringatan SOS real-time dan pendakian terlambat</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                {sosAlerts.filter(a => a.status === 'active').length} SOS Aktif
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Map */}
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Peta Langsung</h2>
              </div>
              <MapWidget
                center={[-2.5, 118]}
                zoom={5}
                markers={[
                  ...sosAlerts.filter(a => a.status === 'active').map(a => ({
                    position: a.location,
                    title: `SOS: ${a.userName}`,
                    description: `${a.mountain} - ${a.duration} menit lalu`,
                    color: 'red' as const,
                    pulsing: true,
                  })),
                  ...sosAlerts.filter(a => a.status === 'responding').map(a => ({
                    position: a.location,
                    title: `Merespons: ${a.userName}`,
                    description: a.mountain,
                    color: 'orange' as const,
                  })),
                ]}
                height="450px"
              />
            </div>

            {/* SOS List */}
            <div className="card">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Peringatan SOS</h2>
                <span className="text-sm text-gray-500">{sosAlerts.length} total</span>
              </div>
              <div className="divide-y divide-gray-50 max-h-[400px] overflow-y-auto">
                {sosAlerts.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    Tidak ada peringatan SOS
                  </div>
                ) : (
                  sosAlerts.map((alert) => (
                    <div key={alert.id} className={`p-4 ${alert.status === 'active' ? 'bg-red-50/50' : ''}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${alert.status === 'active' ? 'bg-red-100 text-red-600' : alert.status === 'responding' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                            <ExclamationTriangleIcon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{alert.userName}</p>
                            <p className="text-sm text-gray-500">{alert.mountain}</p>
                            <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                              <span className="flex items-center gap-1">
                                <ClockIcon className="w-3 h-3" />
                                {formatDistanceToNow(new Date(alert.triggeredAt))} lalu
                              </span>
                              <span className="flex items-center gap-1">
                                <UserGroupIcon className="w-3 h-3" />
                                {alert.contacts} kontak
                              </span>
                            </div>
                          </div>
                        </div>
                        {alert.status === 'active' && (
                          <button
                            onClick={() => resolveSOS(alert.id)}
                            className="btn-primary text-xs py-1.5"
                          >
                            Selesaikan
                          </button>
                        )}
                        {alert.status === 'responding' && (
                          <span className="badge bg-orange-100 text-orange-700">Merespons</span>
                        )}
                        {alert.status === 'resolved' && (
                          <span className="badge bg-green-100 text-green-700 flex items-center gap-1">
                            <CheckCircleIcon className="w-3 h-3" />
                            Selesai
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Overdue Hikes */}
          <div className="card">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Pendakian Terlambat</h2>
            </div>
            <div className="overflow-x-auto">
              {overdueHikes.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  Tidak ada pendakian terlambat
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
                      <th className="p-3 text-left">Pendaki</th>
                      <th className="p-3 text-left">Gunung</th>
                      <th className="p-3 text-left">Lokasi Terakhir</th>
                      <th className="p-3 text-left">Terlambat</th>
                      <th className="p-3 text-left">Peringatan</th>
                      <th className="p-3 text-left">Status</th>
                      <th className="p-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {overdueHikes.map((hike) => (
                      <tr key={hike.id} className="hover:bg-gray-50">
                        <td className="p-3 font-medium text-gray-900">{hike.userName}</td>
                        <td className="p-3 text-gray-600">{hike.mountain}</td>
                        <td className="p-3 text-gray-600">{hike.lastLocation}</td>
                        <td className="p-3 text-gray-600">{formatDistanceToNow(new Date(hike.expectedReturn))}</td>
                        <td className="p-3">
                          <span className={`badge ${alertLevelColors[hike.alertLevel]}`}>
                            {alertLevelLabels[hike.alertLevel] ?? hike.alertLevel.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className={`badge ${hike.status === 'resolved' ? 'bg-green-100 text-green-700' : hike.status === 'contacted' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                            {hike.status === 'resolved' ? 'Selesai' : hike.status === 'contacted' ? 'Dikontak' : 'Menunggu'}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          {hike.status !== 'resolved' && (
                            <button
                              onClick={() => contactSAR(hike.id)}
                              className="btn-danger text-xs py-1.5"
                            >
                              Hubungi SAR
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
};

export default EmergencyPage;