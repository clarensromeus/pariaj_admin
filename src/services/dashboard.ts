// src/services/dashboard.ts
export type DashboardStats = {
  totalOngoingBets: number | null;
  totalSellers: number | null;
  totalUsers: number | null;
  totalMoney: number | null;
};

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const token = localStorage.getItem('pariaj_token');
  console.log("token", token);
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
  try {
    const [ongoingRes, sellersRes, usersRes, moneyRes] = await Promise.all([
      fetch(`${import.meta.env.VITE_API_URL}/auth/bets/ongoing/total`, { headers }),
      fetch(`${import.meta.env.VITE_API_URL}/global-users/sellers/total`, { headers }),
      fetch(`${import.meta.env.VITE_API_URL}/auth/users/total`, { headers }),
      fetch(`${import.meta.env.VITE_API_URL}/auth/amount/total`, { headers }),
    ]);
    const ongoingData = await ongoingRes.json();
    const sellersData = await sellersRes.json();
    const usersData = await usersRes.json();
    const moneyData = await moneyRes.json();
    return {
      totalOngoingBets: ongoingData.totalOngoingBets ?? null,
      totalSellers: sellersData.totalSellers ?? null,
      totalUsers: usersData.totalUsers ?? null,
      totalMoney: moneyData.total ?? null,
    };
  } catch (error) {
    return {
      totalOngoingBets: null,
      totalSellers: null,
      totalUsers: null,
      totalMoney: null,
    };
  }
}
