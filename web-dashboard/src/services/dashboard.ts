import { apiClient } from "./api";

// ─── Types ───
export interface DashboardStats {
  totalUsers: number;
  activeTrips: number;
  revenue: number;
  sosIncidents: number;
  userGrowth: number;
  tripGrowth: number;
  revenueGrowth: number;
  sosGrowth: number;
}

export interface RevenueDataPoint {
  month: string;
  revenue: number;
}

export interface UserGrowthDataPoint {
  month: string;
  users: number;
}

export interface BookingTrendDataPoint {
  week: string;
  rinjani: number;
  semeru: number;
  merbabu: number;
}

export interface ConversionFunnelDataPoint {
  stage: string;
  count: number;
}

export interface PopularMountain {
  name: string;
  trips: number;
  revenue: number;
  change: number;
}

export interface DashboardAnalytics {
  revenueData: RevenueDataPoint[];
  userGrowthData: UserGrowthDataPoint[];
  bookingTrendsData: BookingTrendDataPoint[];
  conversionData: ConversionFunnelDataPoint[];
  popularMountains: PopularMountain[];
}

export interface SOSAlert {
  id: string;
  userId: string;
  userName: string;
  mountain: string;
  location: [number, number];
  status: 'active' | 'responding' | 'resolved';
  triggeredAt: string;
  duration: number;
  contacts: number;
}

export interface OverdueHike {
  id: string;
  userName: string;
  mountain: string;
  lastLocation: string;
  expectedReturn: string;
  alertLevel: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'contacted' | 'resolved';
}

// ─── API Calls ───

export async function fetchDashboardStats(): Promise<DashboardStats> {
  try {
    // Fetch data from multiple endpoints in parallel
    const [
      usersRes,
      registrationsStats,
      tripsRes,
      sosRes,
      marketplaceRes,
    ] = await Promise.allSettled([
      apiClient.getPaginated<{ id: string }>("/users", { page: 1, limit: 1 }),
      apiClient.get<{ total: number; confirmed: number; pending: number; cancelled: number; revenue: number }>("/registrations/stats"),
      apiClient.getPaginated<{ id: string }>("/trips", { page: 1, limit: 1 }),
      apiClient.get<{ id: string; status: string }[]>("/emergency/sos/active"),
      apiClient.getPaginated<{ id: string; status: string }>("/marketplace", { page: 1, limit: 1 }),
    ]);

    // Extract values with fallbacks
    const totalUsers = usersRes.status === "fulfilled" ? usersRes.value.meta.total : 0;
    const totalTrips = tripsRes.status === "fulfilled" ? tripsRes.value.meta.total : 0;
    const activeSosCount = sosRes.status === "fulfilled" ? ((sosRes.value as any)?.data ?? sosRes.value).length : 0;
    
    // Registration stats
    const totalRegistrations = registrationsStats.status === "fulfilled" ? registrationsStats.value.data?.total ?? 0 : 0;
    const confirmedRegistrations = registrationsStats.status === "fulfilled" ? registrationsStats.value.data?.confirmed ?? 0 : 0;
    const totalRevenue = registrationsStats.status === "fulfilled" ? registrationsStats.value.data?.revenue ?? 0 : 0;

    // Calculate growth percentages (placeholder - would need historical data)
    // For now, return the raw numbers and 0 growth
    return {
      totalUsers,
      activeTrips: confirmedRegistrations,
      revenue: totalRevenue,
      sosIncidents: activeSosCount,
      userGrowth: 0,
      tripGrowth: 0,
      revenueGrowth: 0,
      sosGrowth: 0,
    };
  } catch {
    return {
      totalUsers: 0,
      activeTrips: 0,
      revenue: 0,
      sosIncidents: 0,
      userGrowth: 0,
      tripGrowth: 0,
      revenueGrowth: 0,
      sosGrowth: 0,
    };
  }
}

export async function fetchDashboardAnalytics(): Promise<DashboardAnalytics> {
  try {
    // For now, return empty arrays - would need historical analytics endpoints
    // These would require backend endpoints that don't exist yet
    return {
      revenueData: [],
      userGrowthData: [],
      bookingTrendsData: [],
      conversionData: [],
      popularMountains: [],
    };
  } catch {
    return {
      revenueData: [],
      userGrowthData: [],
      bookingTrendsData: [],
      conversionData: [],
      popularMountains: [],
    };
  }
}

// Helper to fetch popular mountains from trips/registrations
export async function fetchPopularMountains(): Promise<PopularMountain[]> {
  try {
    // Get mountains with their trip counts
    const mountainsRes = await apiClient.getPaginated<{ 
      id: string; 
      name: string; 
      _count?: { routes: number; trips: number } 
    }>("/mountains", { page: 1, limit: 20 });
    
    return (mountainsRes.data || []).map(m => ({
      name: m.name,
      trips: m._count?.trips ?? 0,
      revenue: 0,
      change: 0,
    })).sort((a, b) => b.trips - a.trips).slice(0, 5);
  } catch {
    return [];
  }
}

// Fetch active SOS alerts from backend
export async function fetchSOSAlerts(): Promise<SOSAlert[]> {
  try {
    const res = await apiClient.get<{ id: string; userId: string; userName: string; mountain: string; location: [number, number]; status: string; triggeredAt: string; duration: number; contacts: number }[]>("/emergency/sos/active");
    const data = (res as any)?.data ?? res;
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// Fetch overdue hikes - would need a backend endpoint
export async function fetchOverdueHikes(): Promise<OverdueHike[]> {
  // This would require a backend endpoint like /emergency/overdue-hikes
  // For now, return empty array
  return [];
}