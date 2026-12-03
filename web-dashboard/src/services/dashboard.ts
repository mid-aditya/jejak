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

// ─── User Management Types ───
export interface BackendUser {
  id: string;
  fullName?: string;
  name?: string;
  email: string;
  roles: string[];
  verificationLevel: number;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
  lastLoginAt?: string;
  emergencyContact?: { name: string; phone: string; email?: string };
  deviceToken?: string;
  isActive: boolean;
  _count?: { trips: number; bookings: number };
}

export interface UserFilters {
  page?: number;
  limit?: number;
  role?: string;
  verificationLevel?: number;
  status?: 'active' | 'banned' | 'suspended';
  search?: string;
}

export interface PaginatedUsers {
  data: BackendUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'operator' | 'admin' | 'tn_admin' | 'moderator';
  verificationLevel: 0 | 1 | 2 | 3;
  avatar?: string;
  joinedAt: string;
  lastActive: string;
  tripsCount: number;
  status: 'active' | 'banned' | 'suspended';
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

    // Extract values with fallbacks (backend returns raw shapes; tolerate an optional meta wrapper)
    const totalOf = (r: any): number => r?.meta?.pagination?.total ?? r?.meta?.total ?? r?.total ?? 0;
    const totalUsers = usersRes.status === "fulfilled" ? totalOf(usersRes.value) : 0;
    const totalTrips = tripsRes.status === "fulfilled" ? totalOf(tripsRes.value) : 0;
    const activeSosCount = sosRes.status === "fulfilled" ? ((sosRes.value as any)?.data ?? sosRes.value).length : 0;

    // Registration stats: backend returns `{ total, byStatus, byPayment, totalMembers }`
    // (or the same wrapped in `data`). No `revenue` field exists yet.
    const reg = registrationsStats.status === "fulfilled" ? (registrationsStats.value as any) : null;
    const regData = reg?.data ?? reg;
    const totalRegistrations = regData?.total ?? 0;
    const confirmedRegistrations = regData?.byStatus?.confirmed ?? regData?.confirmed ?? 0;
    const totalRevenue = regData?.revenue ?? 0;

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

// ─── User Management API ───

export async function fetchUsers(filters: UserFilters = {}): Promise<PaginatedUsers> {
  try {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;
    // Backend user controller has no filter params yet (role/status/search),
    // and returns the raw `{ data, total, page, limit }` shape.
    const res = await apiClient.getPaginated<BackendUser>("/users", { page, limit });
    const r = res as any;
    const data: BackendUser[] = r?.data ?? [];
    const total: number = r?.meta?.pagination?.total ?? r?.meta?.total ?? r?.total ?? 0;
    return {
      data,
      total,
      page,
      limit,
      totalPages: r?.meta?.pagination?.totalPages ?? Math.ceil(total / (limit || 10)),
    };
  } catch {
    return { data: [], total: 0, page: 1, limit: 10, totalPages: 0 };
  }
}

export async function banUser(userId: string): Promise<boolean> {
  try {
    // This would need a backend endpoint like PATCH /users/:id/ban
    // For now, just return success
    // await apiClient.patch(`/users/${userId}/ban`);
    return true;
  } catch {
    return false;
  }
}

export async function verifyUser(userId: string): Promise<BackendUser | null> {
  try {
    // Backend marks KTP verified and sets verificationLevel -> 2, returning the user.
    const res = await apiClient.post<BackendUser>("/users/verify-ktp", { userId });
    const user = (res as any)?.data ?? res;
    return user?.id ? (user as BackendUser) : null;
  } catch {
    return null;
  }
}

export function transformBackendUser(user: BackendUser): User {
  // Map backend roles to frontend role
  const roleMap: Record<string, User['role']> = {
    user: 'user',
    operator: 'operator',
    admin: 'admin',
    tn_admin: 'tn_admin',
    moderator: 'moderator',
  };
  const primaryRole = user.roles[0] || 'user';
  
  return {
    id: user.id,
    name: user.fullName || user.name || user.email,
    email: user.email,
    role: roleMap[primaryRole] || 'user',
    verificationLevel: user.verificationLevel as User['verificationLevel'],
    avatar: user.avatar,
    joinedAt: user.createdAt,
    lastActive: user.lastLoginAt || user.lastLogin || user.updatedAt,
    tripsCount: user._count?.trips ?? 0,
    status: user.isActive ? 'active' : 'banned',
  };
}