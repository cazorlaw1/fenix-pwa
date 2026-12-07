import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useLoader } from '../context/LoaderContext';
import {
  Plus,
  Users,
  Bell,
  FileText,
  MapPin,
  DollarSign,
  AlertCircle,
  AlertTriangle,
  Package,
  ShoppingCart,
  UserCheck,
  Clock,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Box,
  RefreshCw,
  ArrowRight,
  Target,
  Wallet,
  Layers,
  ClipboardCheck,
  BarChart3,
} from 'lucide-react';

function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
}

const formatCurrency = (val) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val || 0));

const getCaracasDateStr = (dateObj) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Caracas',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dateObj);

const getCaracasMonthKey = (dateObj) => getCaracasDateStr(dateObj).slice(0, 7);

const getDaysOld = (isoString) => {
  if (!isoString) return 0;
  const created = new Date(isoString).getTime();
  if (Number.isNaN(created)) return 0;
  return Math.floor((Date.now() - created) / (1000 * 60 * 60 * 24));
};

const formatShortDate = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('es-VE', {
    timeZone: 'America/Caracas',
    day: '2-digit',
    month: 'short',
  });
};

const formatWeekdayShort = (dateStr) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return dt.toLocaleDateString('es-VE', { weekday: 'short' }).replace('.', '');
};

const ROLE_LABELS = {
  administrador: 'Administrador',
  admin: 'Administrador',
  gerente: 'Gerente',
  supervisor: 'Supervisor',
  vendedor: 'Vendedor',
  stock: 'Stock y Embalaje',
  pendiente: 'Pendiente',
};

const ROLE_PILL_STYLES = {
  administrador: { bg: '#eef2ff', color: '#4338ca', border: '#c7d2fe' },
  admin: { bg: '#eef2ff', color: '#4338ca', border: '#c7d2fe' },
  gerente: { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' },
  supervisor: { bg: '#f0fdfa', color: '#0f766e', border: '#99f6e4' },
  vendedor: { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  stock: { bg: '#fffbeb', color: '#b45309', border: '#fde68a' },
  pendiente: { bg: '#f3f4f6', color: '#4b5563', border: '#e5e7eb' },
};

const TONE_STYLES = {
  rose: {
    bg: '#fff1f2',
    border: '#fecdd3',
    iconBg: '#ffe4e6',
    iconColor: '#e11d48',
    badgeBg: '#e11d48',
  },
  amber: {
    bg: '#fffbeb',
    border: '#fde68a',
    iconBg: '#fef3c7',
    iconColor: '#d97706',
    badgeBg: '#d97706',
  },
  blue: {
    bg: '#eff6ff',
    border: '#bfdbfe',
    iconBg: '#dbeafe',
    iconColor: '#2563eb',
    badgeBg: '#2563eb',
  },
  emerald: {
    bg: '#ecfdf5',
    border: '#a7f3d0',
    iconBg: '#d1fae5',
    iconColor: '#059669',
    badgeBg: '#059669',
  },
  indigo: {
    bg: '#eef2ff',
    border: '#c7d2fe',
    iconBg: '#e0e7ff',
    iconColor: '#4f46e5',
    badgeBg: '#4f46e5',
  },
  slate: {
    bg: '#f8fafc',
    border: '#cbd5e1',
    iconBg: '#e2e8f0',
    iconColor: '#334155',
    badgeBg: '#334155',
  },
};

export default function Dashboard({ overrideRole }) {
  const { profile } = useAuth();
  const { showLoader, hideLoader } = useLoader();
  const { width } = useWindowSize();
  const isMobile = width < 768;

  const [refreshing, setRefreshing] = useState(false);

  const userRole =
    profile?.role?.toString().toLowerCase().trim() || 'pendiente';
  const effectiveRole =
    userRole === 'tecnico' ? overrideRole || 'administrador' : userRole;

  const isAdmin =
    effectiveRole === 'administrador' || effectiveRole === 'admin';
  const isManager =
    effectiveRole === 'gerente' || effectiveRole === 'supervisor';
  const isSeller = effectiveRole === 'vendedor';
  const isStock = effectiveRole === 'stock';

  // Inventario común
  const [inventoryStats, setInventoryStats] = useState({
    bombillos: 0,
    fluidos: 0,
    total: 0,
    zeroStockCount: 0,
    lowStockCount: 0,
    totalSkus: 0,
  });
  const [criticalProducts, setCriticalProducts] = useState([]);

  // Métricas generales
  const [metrics, setMetrics] = useState({
    totalSales: 0,
    pendingCobranza: 0,
    pendingBalance: 0,
    myClients: 0,
    myPotentials: 0,
    monthlyFullSales: 0,
    monthlyGoal: 2000,
    monthlyProgress: 0,
  });

  // Notificaciones competentes al rol
  const [notifications, setNotifications] = useState([]);

  // Métricas de equipo (Gerente / Supervisor)
  const [teamStats, setTeamStats] = useState({
    activeSellers: 0,
    totalGoal: 0,
    achievedSales: 0,
    goalProgress: 0,
    closedNECount: 0,
    pendingNECount: 0,
    visits: 0,
    potentials: 0,
  });

  // Cola operativa para Stock / Embalaje
  const [stockQueueStats, setStockQueueStats] = useState({
    porEmbalar: 0,
    enPreparacion: 0,
    embalado: 0,
    pendingRevisions: 0,
  });
  const [packingQueue, setPackingQueue] = useState([]);

  // Actividad reciente y gráfica
  const [recentActivities, setRecentActivities] = useState([]);
  const [dailySalesData, setDailySalesData] = useState([]);

  const navigateTo = (path) => {
    window.location.href = path;
  };

  const buildLast7DaysChart = (ordersList) => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return getCaracasDateStr(d);
    });

    return last7Days.map((dateStr) => {
      const dayOrders =
        ordersList?.filter((s) => {
          if (!s.created_at || s.status === 'rechazada') return false;
          return getCaracasDateStr(new Date(s.created_at)) === dateStr;
        }) || [];
      const amountUsd = dayOrders.reduce(
        (acc, curr) =>
          acc + Number(curr.total_base_usd ?? curr.final_price_usd ?? 0),
        0
      );
      return {
        date: dateStr,
        label: formatWeekdayShort(dateStr),
        count: dayOrders.length,
        amountUsd,
      };
    });
  };

  // --- CARGA ADMINISTRADOR ---
  const fetchAdminData = async (invStats) => {
    const [
      { count: pendingUsersCount },
      { count: pendingNECount },
      { count: pendingPaymentsCount },
      { count: pendingValesCount },
      { count: pendingRevisionsCount },
      { data: allOpenAndRecentOrders },
      { data: recentNotes },
    ] = await Promise.all([
      supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'pendiente'),
      supabase
        .from('sales_orders')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pendiente'),
      supabase
        .from('seller_payment_notifications')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending'),
      supabase
        .from('vales')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pendiente'),
      supabase
        .from('packing_revision_requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pendiente'),
      supabase
        .from('sales_orders')
        .select(
          'id, total_base_usd, final_price_usd, balance_due_usd, payment_status, status, created_at'
        )
        .neq('status', 'rechazada'),
      supabase
        .from('sales_orders')
        .select('*, client:client_id(name), seller:seller_id(full_name)')
        .order('created_at', { ascending: false })
        .limit(6),
    ]);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recent30 = (allOpenAndRecentOrders || []).filter(
      (s) => s.created_at && new Date(s.created_at) >= thirtyDaysAgo
    );

    const totalSales = recent30
      .filter(
        (s) => s.payment_status === 'cerrada' || s.payment_status === 'abonada'
      )
      .reduce((acc, curr) => acc + Number(curr.final_price_usd || 0), 0);

    const pendingCobranza = (allOpenAndRecentOrders || [])
      .filter((s) => s.payment_status !== 'cerrada')
      .reduce(
        (acc, curr) =>
          acc + Number(curr.balance_due_usd ?? curr.final_price_usd ?? 0),
        0
      );

    const overdue30Count = (allOpenAndRecentOrders || []).filter(
      (s) => s.payment_status !== 'cerrada' && getDaysOld(s.created_at) >= 30
    ).length;

    setMetrics((prev) => ({
      ...prev,
      totalSales,
      pendingCobranza,
    }));

    const nextNotifications = [];
    if ((pendingUsersCount || 0) > 0) {
      nextNotifications.push({
        id: 'adm-users',
        title: 'Usuarios por admitir',
        detail: `${pendingUsersCount} solicitud(es) esperando rol`,
        count: pendingUsersCount,
        tone: 'rose',
        icon: UserCheck,
        path: '/usuarios?tab=admitir',
      });
    }
    if ((pendingNECount || 0) > 0) {
      nextNotifications.push({
        id: 'adm-ne',
        title: 'N.E. por aprobar',
        detail: `${pendingNECount} nota(s) pendientes de revisión`,
        count: pendingNECount,
        tone: 'amber',
        icon: FileText,
        path: '/administrativo?tab=aprobaciones',
      });
    }
    if ((pendingPaymentsCount || 0) > 0) {
      nextNotifications.push({
        id: 'adm-pay',
        title: 'Abonos reportados',
        detail: `${pendingPaymentsCount} pago(s) por conciliar`,
        count: pendingPaymentsCount,
        tone: 'blue',
        icon: DollarSign,
        path: '/administrativo?tab=cobranza',
      });
    }
    if ((pendingValesCount || 0) > 0) {
      nextNotifications.push({
        id: 'adm-vales',
        title: 'Vales pendientes',
        detail: `${pendingValesCount} solicitud(es) por aprobar`,
        count: pendingValesCount,
        tone: 'indigo',
        icon: Wallet,
        path: '/administrativo?tab=vales_penalizaciones',
      });
    }
    if ((pendingRevisionsCount || 0) > 0) {
      nextNotifications.push({
        id: 'adm-rev',
        title: 'Revisiones de embalaje',
        detail: `${pendingRevisionsCount} ajuste(s) reportado(s)`,
        count: pendingRevisionsCount,
        tone: 'amber',
        icon: ClipboardCheck,
        path: '/administrativo?tab=aprobaciones',
      });
    }
    if (overdue30Count > 0) {
      nextNotifications.push({
        id: 'adm-overdue',
        title: 'Cobranza crítica (+30d)',
        detail: `${overdue30Count} nota(s) con 30+ días abiertas`,
        count: overdue30Count,
        tone: 'rose',
        icon: AlertTriangle,
        path: '/administrativo?tab=cobranza',
      });
    }
    if ((invStats?.zeroStockCount || 0) > 0) {
      nextNotifications.push({
        id: 'adm-stock0',
        title: 'Productos agotados',
        detail: `${invStats.zeroStockCount} SKU(s) en stock 0`,
        count: invStats.zeroStockCount,
        tone: 'slate',
        icon: Package,
        path: '/inventario',
      });
    }

    setNotifications(nextNotifications);
    setRecentActivities(recentNotes || []);
    setDailySalesData(buildLast7DaysChart(recent30));
  };

  // --- CARGA GERENTE / SUPERVISOR ---
  const fetchManagerData = async () => {
    const [{ data: cfg }, { data: assignRows }, { data: allProfiles }] =
      await Promise.all([
        supabase
          .from('hierarchy_config')
          .select('*')
          .eq('parent_user_id', profile?.id)
          .maybeSingle(),
        supabase
          .from('hierarchy_assignments')
          .select('*')
          .eq('parent_user_id', profile?.id),
        supabase
          .from('profiles')
          .select('id, role, sales_goal_usd')
          .not('role', 'is', null)
          .neq('role', 'pendiente')
          .neq('role', 'stock'),
      ]);

    const assignments = assignRows || [];
    if (!allProfiles) {
      setTeamStats({
        activeSellers: 0,
        totalGoal: 0,
        achievedSales: 0,
        goalProgress: 0,
        closedNECount: 0,
        pendingNECount: 0,
        visits: 0,
        potentials: 0,
      });
      setNotifications([]);
      setRecentActivities([]);
      setDailySalesData([]);
      return;
    }

    const eligibleSellers = allProfiles.filter(
      (p) => String(p.id).trim() !== String(profile?.id).trim()
    );

    let filteredProfiles = [];
    if (cfg && cfg.is_global) {
      const exceptionIds = assignments
        .filter((a) => a.is_exception)
        .map((a) => String(a.target_seller_id).trim());
      filteredProfiles = eligibleSellers.filter(
        (p) => !exceptionIds.includes(String(p.id).trim())
      );
    } else {
      const assignedIds = assignments
        .filter((a) => !a.is_exception)
        .map((a) => String(a.target_seller_id).trim());
      filteredProfiles = eligibleSellers.filter((p) =>
        assignedIds.includes(String(p.id).trim())
      );
    }

    const subordinateIds = filteredProfiles.map((p) => p.id);

    if (subordinateIds.length === 0) {
      setTeamStats({
        activeSellers: 0,
        totalGoal: 0,
        achievedSales: 0,
        goalProgress: 0,
        closedNECount: 0,
        pendingNECount: 0,
        visits: 0,
        potentials: 0,
      });
      setNotifications([]);
      setRecentActivities([]);
      setDailySalesData([]);
      return;
    }

    const totalGoal = filteredProfiles.reduce(
      (acc, curr) => acc + Number(curr.sales_goal_usd || 2000),
      0
    );

    const [
      { count: potentialCount },
      { count: officialCount },
      { data: teamSales },
      { count: teamPackingPending },
    ] = await Promise.all([
      supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })
        .in('assigned_seller_id', subordinateIds)
        .eq('is_potential', true),
      supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })
        .in('assigned_seller_id', subordinateIds)
        .eq('is_potential', false),
      supabase
        .from('sales_orders')
        .select(
          'id, total_base_usd, final_price_usd, balance_due_usd, payment_status, status, created_at, transaction_number, client:client_id(name), seller:seller_id(full_name)'
        )
        .in('seller_id', subordinateIds)
        .order('created_at', { ascending: false }),
      supabase
        .from('packing_orders')
        .select('*', { count: 'exact', head: true })
        .in('seller_id', subordinateIds)
        .in('status', ['por_embalar', 'en_preparacion']),
    ]);

    const currentMonthKey = getCaracasMonthKey(new Date());
    const monthTeamSales = (teamSales || []).filter(
      (s) =>
        s.created_at &&
        s.status !== 'rechazada' &&
        getCaracasMonthKey(new Date(s.created_at)) === currentMonthKey
    );

    // Meta del equipo basada en monto FULL (total_base_usd) sin descuentos
    const achievedSales = monthTeamSales.reduce(
      (acc, curr) =>
        acc + Number(curr.total_base_usd ?? curr.final_price_usd ?? 0),
      0
    );

    const closedNECount = monthTeamSales.filter(
      (s) => s.payment_status === 'cerrada'
    ).length;

    const pendingNECount = (teamSales || []).filter(
      (s) => s.status !== 'rechazada' && s.payment_status !== 'cerrada'
    ).length;

    const pendingApprovalCount = (teamSales || []).filter(
      (s) => s.status === 'pendiente'
    ).length;

    const rejectedCount = (teamSales || []).filter(
      (s) => s.status === 'rechazada'
    ).length;

    const overdue30Count = (teamSales || []).filter(
      (s) =>
        s.status !== 'rechazada' &&
        s.payment_status !== 'cerrada' &&
        getDaysOld(s.created_at) >= 30
    ).length;

    const progress =
      totalGoal > 0 ? Math.min(100, (achievedSales / totalGoal) * 100) : 0;

    setTeamStats({
      activeSellers: subordinateIds.length,
      totalGoal,
      achievedSales,
      goalProgress: progress,
      closedNECount,
      pendingNECount,
      visits: (officialCount || 0) + (potentialCount || 0),
      potentials: potentialCount || 0,
    });

    const nextNotifications = [];
    if (overdue30Count > 0) {
      nextNotifications.push({
        id: 'mgr-overdue',
        title: 'Notas del equipo (+30d)',
        detail: `${overdue30Count} nota(s) con cobranza crítica`,
        count: overdue30Count,
        tone: 'rose',
        icon: AlertTriangle,
        path: '/vendedores?tab=resumen',
      });
    }
    if (pendingApprovalCount > 0) {
      nextNotifications.push({
        id: 'mgr-pending',
        title: 'N.E. por aprobar',
        detail: `${pendingApprovalCount} nota(s) del equipo en espera`,
        count: pendingApprovalCount,
        tone: 'amber',
        icon: Clock,
        path: '/vendedores?tab=resumen',
      });
    }
    if (rejectedCount > 0) {
      nextNotifications.push({
        id: 'mgr-rejected',
        title: 'N.E. rechazadas',
        detail: `${rejectedCount} nota(s) requieren corrección`,
        count: rejectedCount,
        tone: 'rose',
        icon: XCircle,
        path: '/vendedores?tab=resumen',
      });
    }
    if ((teamPackingPending || 0) > 0) {
      nextNotifications.push({
        id: 'mgr-packing',
        title: 'Pedidos en depósito',
        detail: `${teamPackingPending} pedido(s) por embalar o en armado`,
        count: teamPackingPending,
        tone: 'blue',
        icon: Box,
        path: '/vendedores?tab=resumen',
      });
    }

    setNotifications(nextNotifications);
    setRecentActivities(teamSales?.slice(0, 6) || []);
    setDailySalesData(buildLast7DaysChart(teamSales));
  };

  // --- CARGA VENDEDOR ---
  const fetchSellerData = async () => {
    const sellerId = profile?.id;
    if (!sellerId) return;

    const [
      { data: mySales },
      { count: myClientsCount },
      { count: myPotentialsCount },
      { count: packedReadyCount },
      { count: pendingAbonosCount },
    ] = await Promise.all([
      supabase
        .from('sales_orders')
        .select(
          'id, total_base_usd, final_price_usd, payment_status, status, balance_due_usd, created_at, transaction_number, client:client_id(name)'
        )
        .eq('seller_id', sellerId)
        .order('created_at', { ascending: false }),
      supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })
        .eq('assigned_seller_id', sellerId)
        .eq('is_potential', false),
      supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })
        .eq('assigned_seller_id', sellerId)
        .eq('is_potential', true),
      supabase
        .from('packing_orders')
        .select('*', { count: 'exact', head: true })
        .eq('seller_id', sellerId)
        .eq('status', 'embalado'),
      supabase
        .from('seller_payment_notifications')
        .select('*', { count: 'exact', head: true })
        .eq('seller_id', sellerId)
        .eq('status', 'pending'),
    ]);

    const validSales = (mySales || []).filter((s) => s.status !== 'rechazada');

    const totalSales = validSales.reduce(
      (acc, curr) => acc + Number(curr.final_price_usd || 0),
      0
    );

    const pendingBalance = validSales
      .filter((s) => s.payment_status !== 'cerrada')
      .reduce(
        (acc, curr) =>
          acc + Number(curr.balance_due_usd ?? curr.final_price_usd ?? 0),
        0
      );

    // Meta mensual del vendedor basada en monto FULL (total_base_usd) sin descuentos
    const currentMonthKey = getCaracasMonthKey(new Date());
    const monthlyFullSales = validSales
      .filter(
        (s) =>
          s.created_at &&
          getCaracasMonthKey(new Date(s.created_at)) === currentMonthKey
      )
      .reduce(
        (acc, curr) =>
          acc + Number(curr.total_base_usd ?? curr.final_price_usd ?? 0),
        0
      );

    const monthlyGoal = Number(profile?.sales_goal_usd || 2000);
    const monthlyProgress =
      monthlyGoal > 0
        ? Math.min(100, (monthlyFullSales / monthlyGoal) * 100)
        : 0;

    setMetrics({
      totalSales,
      pendingBalance,
      myClients: myClientsCount || 0,
      myPotentials: myPotentialsCount || 0,
      monthlyFullSales,
      monthlyGoal,
      monthlyProgress,
    });

    const rejectedCount = (mySales || []).filter(
      (s) => s.status === 'rechazada'
    ).length;
    const pendingApprovalCount = (mySales || []).filter(
      (s) => s.status === 'pendiente'
    ).length;
    const overdue30Count = validSales.filter(
      (s) => s.payment_status !== 'cerrada' && getDaysOld(s.created_at) >= 30
    ).length;

    const nextNotifications = [];
    if (rejectedCount > 0) {
      nextNotifications.push({
        id: 'sel-rejected',
        title: 'N.E. rechazadas',
        detail: `${rejectedCount} nota(s) devueltas para revisar`,
        count: rejectedCount,
        tone: 'rose',
        icon: XCircle,
        path: '/ventas?tab=historial_ventas',
      });
    }
    if ((packedReadyCount || 0) > 0) {
      nextNotifications.push({
        id: 'sel-packed',
        title: 'Pedidos embalados listos',
        detail: `${packedReadyCount} pedido(s) listos para despacho`,
        count: packedReadyCount,
        tone: 'emerald',
        icon: CheckCircle2,
        path: '/ventas?tab=historial_ventas',
      });
    }
    if (overdue30Count > 0) {
      nextNotifications.push({
        id: 'sel-overdue',
        title: 'Cobranza pendiente (+30d)',
        detail: `${overdue30Count} nota(s) requieren seguimiento`,
        count: overdue30Count,
        tone: 'amber',
        icon: AlertTriangle,
        path: '/ventas?tab=historial_ventas',
      });
    }
    if (pendingApprovalCount > 0) {
      nextNotifications.push({
        id: 'sel-pending',
        title: 'N.E. en aprobación',
        detail: `${pendingApprovalCount} nota(s) esperando validación`,
        count: pendingApprovalCount,
        tone: 'blue',
        icon: Clock,
        path: '/ventas?tab=historial_ventas',
      });
    }
    if ((pendingAbonosCount || 0) > 0) {
      nextNotifications.push({
        id: 'sel-abonos',
        title: 'Abonos en revisión',
        detail: `${pendingAbonosCount} pago(s) reportados por conciliar`,
        count: pendingAbonosCount,
        tone: 'indigo',
        icon: DollarSign,
        path: '/ventas?tab=historial_ventas',
      });
    }

    setNotifications(nextNotifications);
    setRecentActivities(mySales?.slice(0, 6) || []);
    setDailySalesData(buildLast7DaysChart(mySales));
  };

  // --- CARGA STOCK Y EMBALAJE ---
  const fetchStockData = async (invStats) => {
    const [{ data: packingOrders }, { count: pendingRevisionsCount }] =
      await Promise.all([
        supabase
          .from('packing_orders')
          .select(
            'id, order_id, transaction_number, status, is_edit_addition, created_at, client:client_id(name), seller:seller_id(full_name)'
          )
          .in('status', ['por_embalar', 'en_preparacion', 'embalado'])
          .order('created_at', { ascending: true }),
        supabase
          .from('packing_revision_requests')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pendiente'),
      ]);

    const orders = packingOrders || [];
    const porEmbalar = orders.filter((o) => o.status === 'por_embalar').length;
    const enPreparacion = orders.filter(
      (o) => o.status === 'en_preparacion'
    ).length;
    const embalado = orders.filter((o) => o.status === 'embalado').length;

    setStockQueueStats({
      porEmbalar,
      enPreparacion,
      embalado,
      pendingRevisions: pendingRevisionsCount || 0,
    });
    setPackingQueue(orders.slice(0, 8));

    const nextNotifications = [];
    if (porEmbalar > 0) {
      nextNotifications.push({
        id: 'stk-por-embalar',
        title: 'Pedidos por embalar',
        detail: `${porEmbalar} orden(es) esperando armado`,
        count: porEmbalar,
        tone: 'amber',
        icon: Box,
        path: '/embalaje',
      });
    }
    if (enPreparacion > 0) {
      nextNotifications.push({
        id: 'stk-prep',
        title: 'En preparación',
        detail: `${enPreparacion} pedido(s) en proceso`,
        count: enPreparacion,
        tone: 'blue',
        icon: Clock,
        path: '/embalaje',
      });
    }
    if ((pendingRevisionsCount || 0) > 0) {
      nextNotifications.push({
        id: 'stk-rev',
        title: 'Revisiones en Admin',
        detail: `${pendingRevisionsCount} ajuste(s) esperando aprobación`,
        count: pendingRevisionsCount,
        tone: 'indigo',
        icon: ClipboardCheck,
        path: '/embalaje',
      });
    }
    if ((invStats?.zeroStockCount || 0) > 0) {
      nextNotifications.push({
        id: 'stk-zero',
        title: 'Productos agotados (0)',
        detail: `${invStats.zeroStockCount} producto(s) sin existencia`,
        count: invStats.zeroStockCount,
        tone: 'rose',
        icon: AlertTriangle,
        path: '/inventario',
      });
    }
    if ((invStats?.lowStockCount || 0) > 0) {
      nextNotifications.push({
        id: 'stk-low',
        title: 'Stock bajo (1 – 10 uds)',
        detail: `${invStats.lowStockCount} producto(s) próximos a agotarse`,
        count: invStats.lowStockCount,
        tone: 'slate',
        icon: Package,
        path: '/inventario',
      });
    }

    setNotifications(nextNotifications);
    setRecentActivities([]);
    setDailySalesData([]);
  };

  const fetchDashboardData = useCallback(async () => {
    setRefreshing(true);
    showLoader('Cargando panel...');
    try {
      const { data: products } = await supabase
        .from('products')
        .select('id, code, description, category, stock_current, price_usd');

      let invStats = {
        bombillos: 0,
        fluidos: 0,
        total: 0,
        zeroStockCount: 0,
        lowStockCount: 0,
        totalSkus: 0,
      };

      if (products) {
        const bombillos = products
          .filter((p) => p.category?.toLowerCase() === 'bombillos')
          .reduce((acc, curr) => acc + Number(curr.stock_current || 0), 0);
        const fluidos = products
          .filter((p) => p.category?.toLowerCase() === 'fluidos')
          .reduce((acc, curr) => acc + Number(curr.stock_current || 0), 0);
        const zeroStockCount = products.filter(
          (p) => Number(p.stock_current || 0) === 0
        ).length;
        const lowStockCount = products.filter((p) => {
          const s = Number(p.stock_current || 0);
          return s > 0 && s <= 10;
        }).length;

        invStats = {
          bombillos,
          fluidos,
          total: bombillos + fluidos,
          zeroStockCount,
          lowStockCount,
          totalSkus: products.length,
        };
        setInventoryStats(invStats);

        const crit = [...products]
          .filter((p) => Number(p.stock_current || 0) <= 10)
          .sort(
            (a, b) =>
              Number(a.stock_current || 0) - Number(b.stock_current || 0)
          )
          .slice(0, 8);
        setCriticalProducts(crit);
      }

      if (isAdmin) {
        await fetchAdminData(invStats);
      } else if (isManager) {
        await fetchManagerData();
      } else if (isSeller) {
        await fetchSellerData();
      } else if (isStock) {
        await fetchStockData(invStats);
      } else {
        setNotifications([]);
        setRecentActivities([]);
        setDailySalesData([]);
      }
    } catch (err) {
      console.error('Error cargando dashboard:', err);
    } finally {
      setRefreshing(false);
      hideLoader();
    }
  }, [effectiveRole, profile?.id]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const firstName = profile?.full_name?.split(' ')[0] || 'Usuario';
  const todayLabel = new Date().toLocaleDateString('es-VE', {
    timeZone: 'America/Caracas',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const roleBadge =
    ROLE_PILL_STYLES[effectiveRole] || ROLE_PILL_STYLES.pendiente;

  const cardStyle = {
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: isMobile ? '14px' : '16px',
    padding: isMobile ? '14px' : '18px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.02)',
  };

  const renderPrimaryCTA = () => {
    const baseBtn = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: isMobile ? '8px 12px' : '10px 16px',
      borderRadius: '10px',
      border: 'none',
      color: '#ffffff',
      fontSize: isMobile ? '12px' : '13px',
      fontWeight: '700',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
    };

    if (isAdmin) {
      return (
        <button
          onClick={() => navigateTo('/administrativo?tab=crear_ne')}
          style={{ ...baseBtn, backgroundColor: '#DC2626' }}
        >
          <Plus size={16} />
          <span>Nueva N.E.</span>
        </button>
      );
    }
    if (isSeller) {
      return (
        <button
          onClick={() => navigateTo('/ventas?tab=nota_entrega')}
          style={{ ...baseBtn, backgroundColor: '#DC2626' }}
        >
          <Plus size={16} />
          <span>Nueva N.E.</span>
        </button>
      );
    }
    if (isManager) {
      return (
        <button
          onClick={() => navigateTo('/vendedores?tab=resumen')}
          style={{ ...baseBtn, backgroundColor: '#059669' }}
        >
          <BarChart3 size={16} />
          <span>Ver Equipo</span>
        </button>
      );
    }
    if (isStock) {
      return (
        <button
          onClick={() => navigateTo('/embalaje')}
          style={{ ...baseBtn, backgroundColor: '#d97706' }}
        >
          <Box size={16} />
          <span>Ir a Embalaje</span>
        </button>
      );
    }
    return null;
  };

  const getQuickActions = () => {
    if (isAdmin) {
      return [
        {
          label: 'Administrativo',
          sub: 'Aprobaciones y cobranza',
          icon: FileText,
          color: '#4f46e5',
          iconBg: '#eef2ff',
          path: '/administrativo',
        },
        {
          label: 'Usuarios',
          sub: 'Roles y jerarquías',
          icon: Users,
          color: '#2563eb',
          iconBg: '#eff6ff',
          path: '/usuarios',
        },
        {
          label: 'Inventario',
          sub: 'Stock y precios',
          icon: Package,
          color: '#d97706',
          iconBg: '#fffbeb',
          path: '/inventario',
        },
        {
          label: 'Embalaje',
          sub: 'Despacho y armado',
          icon: Box,
          color: '#059669',
          iconBg: '#ecfdf5',
          path: '/embalaje',
        },
      ];
    }
    if (isManager) {
      return [
        {
          label: 'Resumen Equipo',
          sub: 'Ventas y notas',
          icon: BarChart3,
          color: '#059669',
          iconBg: '#ecfdf5',
          path: '/vendedores?tab=resumen',
        },
        {
          label: 'Metas',
          sub: 'Seguimiento mensual',
          icon: Target,
          color: '#2563eb',
          iconBg: '#eff6ff',
          path: '/vendedores?tab=metas',
        },
        {
          label: 'Comisiones',
          sub: 'Liquidaciones',
          icon: DollarSign,
          color: '#4f46e5',
          iconBg: '#eef2ff',
          path: '/vendedores?tab=comisiones',
        },
        {
          label: 'Visitas',
          sub: 'Clientes del equipo',
          icon: MapPin,
          color: '#d97706',
          iconBg: '#fffbeb',
          path: '/vendedores?tab=visitas',
        },
      ];
    }
    if (isSeller) {
      return [
        {
          label: 'Nueva N.E.',
          sub: 'Facturar pedido',
          icon: ShoppingCart,
          color: '#DC2626',
          iconBg: '#fef2f2',
          path: '/ventas?tab=nota_entrega',
        },
        {
          label: 'Mis Clientes',
          sub: 'Cartera y saldos',
          icon: Users,
          color: '#2563eb',
          iconBg: '#eff6ff',
          path: '/ventas?tab=clientes',
        },
        {
          label: 'Visitas',
          sub: 'Potenciales y ruta',
          icon: MapPin,
          color: '#059669',
          iconBg: '#ecfdf5',
          path: '/ventas?tab=visitas',
        },
        {
          label: 'Historial',
          sub: 'Mis notas y metas',
          icon: FileText,
          color: '#d97706',
          iconBg: '#fffbeb',
          path: '/ventas?tab=historial_ventas',
        },
      ];
    }
    if (isStock) {
      return [
        {
          label: 'Módulo Embalaje',
          sub: 'Armar y despachar',
          icon: Box,
          color: '#d97706',
          iconBg: '#fffbeb',
          path: '/embalaje',
        },
        {
          label: 'Inventario',
          sub: 'Stock y reposición',
          icon: Package,
          color: '#2563eb',
          iconBg: '#eff6ff',
          path: '/inventario',
        },
      ];
    }
    return [];
  };

  const quickActions = getQuickActions();

  const renderQuickActions = () => {
    if (quickActions.length === 0) return null;
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile
            ? 'repeat(2, minmax(0, 1fr))'
            : `repeat(${quickActions.length}, minmax(0, 1fr))`,
          gap: isMobile ? '10px' : '12px',
        }}
      >
        {quickActions.map((act) => {
          const IconComp = act.icon;
          return (
            <button
              key={act.label}
              onClick={() => navigateTo(act.path)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: isMobile ? '10px' : '12px 14px',
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                cursor: 'pointer',
                textAlign: 'left',
                boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                transition: 'transform 0.15s, box-shadow 0.15s',
                width: '100%',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.07)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.04)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div
                style={{
                  width: isMobile ? '34px' : '38px',
                  height: isMobile ? '34px' : '38px',
                  borderRadius: '10px',
                  backgroundColor: act.iconBg,
                  color: act.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <IconComp size={18} />
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: isMobile ? '12px' : '13px',
                    fontWeight: '700',
                    color: '#111827',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {act.label}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#6b7280',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {act.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  const renderNotifications = () => (
    <section style={cardStyle}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '12px',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '10px',
              backgroundColor: '#111827',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Bell size={16} />
          </div>
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: isMobile ? '14px' : '15px',
                fontWeight: '800',
                color: '#111827',
              }}
            >
              Centro de Notificaciones
            </h2>
            <p style={{ margin: 0, fontSize: '11px', color: '#6b7280' }}>
              Alertas prioritarias según tu función
            </p>
          </div>
        </div>
        {notifications.length > 0 && (
          <span
            style={{
              fontSize: '11px',
              fontWeight: '700',
              color: '#be123c',
              backgroundColor: '#fff1f2',
              border: '1px solid #fecdd3',
              borderRadius: '999px',
              padding: '3px 10px',
              whiteSpace: 'nowrap',
            }}
          >
            {notifications.length} activa{notifications.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {notifications.length === 0 ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 14px',
            borderRadius: '10px',
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontSize: '13px',
            fontWeight: '500',
          }}
        >
          <CheckCircle2 size={18} style={{ flexShrink: 0, color: '#059669' }} />
          <span>
            Todo al día. No tienes alertas pendientes en este momento.
          </span>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile
              ? '1fr'
              : 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '10px',
          }}
        >
          {notifications.map((n) => {
            const tone = TONE_STYLES[n.tone] || TONE_STYLES.slate;
            const IconComp = n.icon || AlertCircle;
            return (
              <button
                key={n.id}
                onClick={() => navigateTo(n.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  backgroundColor: tone.bg,
                  border: `1px solid ${tone.border}`,
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    minWidth: 0,
                    flex: 1,
                  }}
                >
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '9px',
                      backgroundColor: tone.iconBg,
                      color: tone.iconColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <IconComp size={16} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: '700',
                        color: '#111827',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {n.title}
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        color: '#4b5563',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {n.detail}
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      minWidth: '22px',
                      padding: '2px 7px',
                      borderRadius: '999px',
                      backgroundColor: tone.badgeBg,
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: '800',
                      textAlign: 'center',
                    }}
                  >
                    {n.count}
                  </span>
                  <ArrowRight size={14} color="#6b7280" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );

  const renderKpiCards = () => {
    if (isAdmin) {
      return (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile
              ? 'repeat(2, minmax(0, 1fr))'
              : 'repeat(4, minmax(0, 1fr))',
            gap: isMobile ? '10px' : '14px',
          }}
        >
          <ModernMetricCard
            title="Ventas (30 días)"
            value={formatCurrency(metrics.totalSales)}
            subtitle="Notas abonadas y cerradas"
            icon={<TrendingUp size={18} />}
            color="#059669"
            iconBg="#ecfdf5"
            isMobile={isMobile}
            onClick={() => navigateTo('/administrativo?tab=cobranza')}
          />
          <ModernMetricCard
            title="Por Cobrar Global"
            value={formatCurrency(metrics.pendingCobranza)}
            subtitle="Saldo abierto en cobranza"
            icon={<DollarSign size={18} />}
            color="#DC2626"
            iconBg="#fef2f2"
            isMobile={isMobile}
            onClick={() => navigateTo('/administrativo?tab=cobranza')}
          />
          <ModernMetricCard
            title="Inventario Total"
            value={`${inventoryStats.total.toLocaleString('es-VE')} uds`}
            subtitle={`B: ${inventoryStats.bombillos} · F: ${inventoryStats.fluidos}`}
            icon={<Package size={18} />}
            color="#2563eb"
            iconBg="#eff6ff"
            isMobile={isMobile}
            onClick={() => navigateTo('/inventario')}
          />
          <ModernMetricCard
            title="Salud de Stock"
            value={`${inventoryStats.zeroStockCount} en 0`}
            subtitle={`${inventoryStats.lowStockCount} con stock ≤ 10`}
            icon={<Layers size={18} />}
            color="#d97706"
            iconBg="#fffbeb"
            isMobile={isMobile}
            onClick={() => navigateTo('/inventario')}
          />
        </div>
      );
    }

    if (isManager) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Meta Mensual del Equipo (Monto Full sin descuentos) */}
          <div
            onClick={() => navigateTo('/vendedores?tab=metas')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ')
                navigateTo('/vendedores?tab=metas');
            }}
            style={{
              borderRadius: '16px',
              padding: isMobile ? '16px' : '20px',
              background: 'linear-gradient(135deg, #059669 0%, #0f766e 100%)',
              color: '#ffffff',
              boxShadow: '0 6px 18px rgba(5, 150, 105, 0.22)',
              cursor: 'pointer',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                justifyContent: 'space-between',
                alignItems: isMobile ? 'flex-start' : 'center',
                gap: '10px',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: 'rgba(255,255,255,0.18)',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    fontSize: '11px',
                    fontWeight: '700',
                  }}
                >
                  <Target size={13} />
                  <span>Meta Mensual del Equipo (Monto Full)</span>
                </div>
                <div
                  style={{
                    marginTop: '10px',
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '8px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    style={{
                      fontSize: isMobile
                        ? 'clamp(18px, 6vw, 24px)'
                        : 'clamp(22px, 2.5vw, 30px)',
                      fontWeight: '800',
                      fontVariantNumeric: 'tabular-nums',
                      overflowWrap: 'anywhere',
                      maxWidth: '100%',
                    }}
                  >
                    {formatCurrency(teamStats.achievedSales)}
                  </span>
                  <span style={{ fontSize: '13px', opacity: 0.9 }}>
                    de {formatCurrency(teamStats.totalGoal)}
                  </span>
                </div>
              </div>
              <div style={{ textAlign: isMobile ? 'left' : 'right' }}>
                <div
                  style={{
                    fontSize: isMobile ? '22px' : '28px',
                    fontWeight: '800',
                  }}
                >
                  {teamStats.goalProgress.toFixed(1)}%
                </div>
                <div style={{ fontSize: '12px', opacity: 0.9 }}>
                  {teamStats.activeSellers} vendedor(es) asignado(s)
                </div>
              </div>
            </div>
            <div
              style={{
                marginTop: '14px',
                height: '10px',
                width: '100%',
                borderRadius: '999px',
                backgroundColor: 'rgba(0,0,0,0.22)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(100, teamStats.goalProgress)}%`,
                  backgroundColor: '#ffffff',
                  borderRadius: '999px',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile
                ? 'repeat(2, minmax(0, 1fr))'
                : 'repeat(4, minmax(0, 1fr))',
              gap: isMobile ? '10px' : '14px',
            }}
          >
            <ModernMetricCard
              title="Vendedores Activos"
              value={teamStats.activeSellers}
              subtitle="Bajo tu jerarquía"
              icon={<Users size={18} />}
              color="#4f46e5"
              iconBg="#eef2ff"
              isMobile={isMobile}
              onClick={() => navigateTo('/vendedores?tab=resumen')}
            />
            <ModernMetricCard
              title="N.E. Cerradas (Mes)"
              value={teamStats.closedNECount}
              subtitle={`Pendientes: ${teamStats.pendingNECount}`}
              icon={<CheckCircle2 size={18} />}
              color="#059669"
              iconBg="#ecfdf5"
              isMobile={isMobile}
              onClick={() => navigateTo('/vendedores?tab=resumen')}
            />
            <ModernMetricCard
              title="Cartera del Equipo"
              value={teamStats.visits}
              subtitle={`Potenciales: ${teamStats.potentials}`}
              icon={<MapPin size={18} />}
              color="#2563eb"
              iconBg="#eff6ff"
              isMobile={isMobile}
              onClick={() => navigateTo('/vendedores?tab=visitas')}
            />
            <ModernMetricCard
              title="Inventario Disponible"
              value={`${inventoryStats.total.toLocaleString('es-VE')} uds`}
              subtitle={`B: ${inventoryStats.bombillos} · F: ${inventoryStats.fluidos}`}
              icon={<Package size={18} />}
              color="#d97706"
              iconBg="#fffbeb"
              isMobile={isMobile}
              onClick={() => navigateTo('/inventario')}
            />
          </div>
        </div>
      );
    }

    if (isSeller) {
      const remaining = Math.max(
        0,
        metrics.monthlyGoal - metrics.monthlyFullSales
      );
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Meta Mensual Personal (Monto Full sin descuentos) */}
          <div
            onClick={() => navigateTo('/ventas?tab=historial_ventas')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ')
                navigateTo('/ventas?tab=historial_ventas');
            }}
            style={{
              borderRadius: '16px',
              padding: isMobile ? '16px' : '20px',
              background: 'linear-gradient(135deg, #2563eb 0%, #4338ca 100%)',
              color: '#ffffff',
              boxShadow: '0 6px 18px rgba(37, 99, 235, 0.22)',
              cursor: 'pointer',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                justifyContent: 'space-between',
                alignItems: isMobile ? 'flex-start' : 'center',
                gap: '10px',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: 'rgba(255,255,255,0.18)',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    fontSize: '11px',
                    fontWeight: '700',
                  }}
                >
                  <Target size={13} />
                  <span>Mi Meta Mensual (Monto Full)</span>
                </div>
                <div
                  style={{
                    marginTop: '10px',
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '8px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    style={{
                      fontSize: isMobile
                        ? 'clamp(18px, 6vw, 24px)'
                        : 'clamp(22px, 2.5vw, 30px)',
                      fontWeight: '800',
                      fontVariantNumeric: 'tabular-nums',
                      overflowWrap: 'anywhere',
                      maxWidth: '100%',
                    }}
                  >
                    {formatCurrency(metrics.monthlyFullSales)}
                  </span>
                  <span style={{ fontSize: '13px', opacity: 0.9 }}>
                    de {formatCurrency(metrics.monthlyGoal)}
                  </span>
                </div>
              </div>
              <div style={{ textAlign: isMobile ? 'left' : 'right' }}>
                <div
                  style={{
                    fontSize: isMobile ? '22px' : '28px',
                    fontWeight: '800',
                  }}
                >
                  {metrics.monthlyProgress.toFixed(1)}%
                </div>
                <div style={{ fontSize: '12px', opacity: 0.9 }}>
                  {remaining > 0
                    ? `Faltan ${formatCurrency(remaining)}`
                    : '¡Meta mensual alcanzada!'}
                </div>
              </div>
            </div>
            <div
              style={{
                marginTop: '14px',
                height: '10px',
                width: '100%',
                borderRadius: '999px',
                backgroundColor: 'rgba(0,0,0,0.22)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(100, metrics.monthlyProgress)}%`,
                  backgroundColor: '#ffffff',
                  borderRadius: '999px',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile
                ? 'repeat(2, minmax(0, 1fr))'
                : 'repeat(4, minmax(0, 1fr))',
              gap: isMobile ? '10px' : '14px',
            }}
          >
            <ModernMetricCard
              title="Ventas Acumuladas"
              value={formatCurrency(metrics.totalSales)}
              subtitle="Monto neto de notas"
              icon={<TrendingUp size={18} />}
              color="#059669"
              iconBg="#ecfdf5"
              isMobile={isMobile}
              onClick={() => navigateTo('/ventas?tab=historial_ventas')}
            />
            <ModernMetricCard
              title="Saldo por Cobrar"
              value={formatCurrency(metrics.pendingBalance)}
              subtitle="Notas abiertas"
              icon={<DollarSign size={18} />}
              color="#DC2626"
              iconBg="#fef2f2"
              isMobile={isMobile}
              onClick={() => navigateTo('/ventas?tab=historial_ventas')}
            />
            <ModernMetricCard
              title="Mis Clientes"
              value={metrics.myClients}
              subtitle={`Potenciales: ${metrics.myPotentials}`}
              icon={<Users size={18} />}
              color="#2563eb"
              iconBg="#eff6ff"
              isMobile={isMobile}
              onClick={() => navigateTo('/ventas?tab=clientes')}
            />
            <ModernMetricCard
              title="Stock Disponible"
              value={`${inventoryStats.total.toLocaleString('es-VE')} uds`}
              subtitle={`B: ${inventoryStats.bombillos} · F: ${inventoryStats.fluidos}`}
              icon={<Package size={18} />}
              color="#d97706"
              iconBg="#fffbeb"
              isMobile={isMobile}
              onClick={() => navigateTo('/inventario')}
            />
          </div>
        </div>
      );
    }

    if (isStock) {
      return (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile
              ? 'repeat(2, minmax(0, 1fr))'
              : 'repeat(4, minmax(0, 1fr))',
            gap: isMobile ? '10px' : '14px',
          }}
        >
          <ModernMetricCard
            title="Por Embalar"
            value={stockQueueStats.porEmbalar}
            subtitle={`En preparación: ${stockQueueStats.enPreparacion}`}
            icon={<Box size={18} />}
            color="#d97706"
            iconBg="#fffbeb"
            isMobile={isMobile}
            onClick={() => navigateTo('/embalaje')}
          />
          <ModernMetricCard
            title="Listos / Embalados"
            value={stockQueueStats.embalado}
            subtitle={`Revisiones admin: ${stockQueueStats.pendingRevisions}`}
            icon={<CheckCircle2 size={18} />}
            color="#059669"
            iconBg="#ecfdf5"
            isMobile={isMobile}
            onClick={() => navigateTo('/embalaje')}
          />
          <ModernMetricCard
            title="Unidades Totales"
            value={inventoryStats.total.toLocaleString('es-VE')}
            subtitle={`B: ${inventoryStats.bombillos} · F: ${inventoryStats.fluidos}`}
            icon={<Package size={18} />}
            color="#2563eb"
            iconBg="#eff6ff"
            isMobile={isMobile}
            onClick={() => navigateTo('/inventario')}
          />
          <ModernMetricCard
            title="Stock Crítico"
            value={`${inventoryStats.zeroStockCount} en 0`}
            subtitle={`${inventoryStats.lowStockCount} con stock ≤ 10`}
            icon={<AlertTriangle size={18} />}
            color="#DC2626"
            iconBg="#fef2f2"
            isMobile={isMobile}
            onClick={() => navigateTo('/inventario')}
          />
        </div>
      );
    }

    return null;
  };

  const render7DayChart = () => {
    const maxCount = Math.max(1, ...dailySalesData.map((d) => d.count));
    const totalWeek = dailySalesData.reduce((acc, curr) => acc + curr.count, 0);

    const chartTarget = isAdmin
      ? '/administrativo?tab=cobranza'
      : isManager
      ? '/vendedores?tab=resumen'
      : '/ventas?tab=historial_ventas';

    return (
      <div
        onClick={() => navigateTo(chartTarget)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') navigateTo(chartTarget);
        }}
        style={{ ...cardStyle, cursor: 'pointer' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
            gap: '8px',
          }}
        >
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: isMobile ? '14px' : '15px',
                fontWeight: '800',
                color: '#111827',
              }}
            >
              Actividad de Notas (Últimos 7 días)
            </h3>
            <p
              style={{ margin: '2px 0 0', fontSize: '11px', color: '#6b7280' }}
            >
              N.E. registradas por día (hora Caracas)
            </p>
          </div>
          <span
            style={{
              backgroundColor: '#f3f4f6',
              color: '#374151',
              borderRadius: '8px',
              padding: '4px 10px',
              fontSize: '11px',
              fontWeight: '700',
              whiteSpace: 'nowrap',
            }}
          >
            Total: {totalWeek} N.E.
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: isMobile ? '6px' : '10px',
            height: '165px',
            paddingTop: '10px',
          }}
        >
          {dailySalesData.map((d) => {
            const heightPct =
              d.count === 0 ? 6 : Math.max(16, (d.count / maxCount) * 100);
            return (
              <div
                key={d.date}
                title={`${d.date}: ${d.count} N.E. (${formatCurrency(
                  d.amountUsd
                )})`}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  height: '100%',
                  gap: '6px',
                }}
              >
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    color: d.count > 0 ? '#111827' : '#9ca3af',
                  }}
                >
                  {d.count}
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: '42px',
                    flex: 1,
                    backgroundColor: '#f3f4f6',
                    borderRadius: '10px',
                    padding: '3px',
                    display: 'flex',
                    alignItems: 'flex-end',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: `${heightPct}%`,
                      borderRadius: '7px',
                      background:
                        d.count > 0
                          ? 'linear-gradient(180deg, #DC2626 0%, #991b1b 100%)'
                          : '#e5e7eb',
                      transition: 'height 0.3s ease',
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '600',
                    color: '#6b7280',
                    textTransform: 'capitalize',
                  }}
                >
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderRecentTransactions = () => {
    const getStatusBadge = (order) => {
      if (order.status === 'rechazada') {
        return {
          label: 'Rechazada',
          bg: '#fff1f2',
          color: '#be123c',
          border: '#fecdd3',
        };
      }
      if (order.status === 'pendiente') {
        return {
          label: 'Por aprobar',
          bg: '#fffbeb',
          color: '#b45309',
          border: '#fde68a',
        };
      }
      if (order.payment_status === 'cerrada') {
        return {
          label: 'Cerrada',
          bg: '#ecfdf5',
          color: '#047857',
          border: '#a7f3d0',
        };
      }
      if (order.payment_status === 'abonada') {
        return {
          label: 'Abonada',
          bg: '#eff6ff',
          color: '#1d4ed8',
          border: '#bfdbfe',
        };
      }
      return {
        label: 'Pendiente pago',
        bg: '#f3f4f6',
        color: '#374151',
        border: '#e5e7eb',
      };
    };

    return (
      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '14px',
            gap: '8px',
          }}
        >
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: isMobile ? '14px' : '15px',
                fontWeight: '800',
                color: '#111827',
              }}
            >
              Últimas Notas de Entrega
            </h3>
            <p
              style={{ margin: '2px 0 0', fontSize: '11px', color: '#6b7280' }}
            >
              Movimientos recientes registrados
            </p>
          </div>
          <button
            onClick={() =>
              navigateTo(
                isAdmin
                  ? '/administrativo?tab=cobranza'
                  : isManager
                  ? '/vendedores?tab=resumen'
                  : '/ventas?tab=historial_ventas'
              )
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              background: 'none',
              border: 'none',
              color: '#2563eb',
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <span>Ver todas</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {recentActivities.length === 0 ? (
          <p
            style={{
              textAlign: 'center',
              padding: '28px 0',
              fontSize: '13px',
              color: '#9ca3af',
              margin: 0,
            }}
          >
            No hay transacciones recientes.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {recentActivities.map((act, idx) => {
              const badge = getStatusBadge(act);
              const rowTarget = isAdmin
                ? '/administrativo?tab=cobranza'
                : isManager
                ? '/vendedores?tab=resumen'
                : '/ventas?tab=historial_ventas';
              return (
                <div
                  key={act.id}
                  onClick={() => navigateTo(rowTarget)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ')
                      navigateTo(rowTarget);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '10px 6px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    borderBottom:
                      idx < recentActivities.length - 1
                        ? '1px solid #f3f4f6'
                        : 'none',
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = '#f9fafb')
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = 'transparent')
                  }
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '13px',
                          fontWeight: '800',
                          color: '#111827',
                        }}
                      >
                        {act.transaction_number || 'N.E.'}
                      </span>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: '700',
                          padding: '2px 8px',
                          borderRadius: '999px',
                          backgroundColor: badge.bg,
                          color: badge.color,
                          border: `1px solid ${badge.border}`,
                        }}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <div
                      style={{
                        marginTop: '3px',
                        fontSize: '11px',
                        color: '#6b7280',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {act.client?.name || 'Cliente'}
                      {act.seller?.full_name
                        ? ` · ${act.seller.full_name}`
                        : ''}
                      {act.created_at
                        ? ` · ${formatShortDate(act.created_at)}`
                        : ''}
                    </div>
                  </div>
                  <div
                    style={{
                      textAlign: 'right',
                      flexShrink: 0,
                      maxWidth: '46%',
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 'clamp(11px, 3.2vw, 13px)',
                        fontWeight: '800',
                        color: '#111827',
                        fontVariantNumeric: 'tabular-nums',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {formatCurrency(act.final_price_usd)}
                    </div>
                    {act.payment_status !== 'cerrada' &&
                      act.status !== 'rechazada' && (
                        <div
                          style={{
                            fontSize: '11px',
                            fontWeight: '600',
                            color: '#DC2626',
                            fontVariantNumeric: 'tabular-nums',
                            overflowWrap: 'anywhere',
                          }}
                        >
                          Saldo:{' '}
                          {formatCurrency(
                            act.balance_due_usd ?? act.final_price_usd
                          )}
                        </div>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderStockOperationalPanels = () => {
    const getPackingBadge = (status) => {
      if (status === 'por_embalar') {
        return {
          label: 'Por embalar',
          bg: '#fffbeb',
          color: '#b45309',
          border: '#fde68a',
        };
      }
      if (status === 'en_preparacion') {
        return {
          label: 'En preparación',
          bg: '#eff6ff',
          color: '#1d4ed8',
          border: '#bfdbfe',
        };
      }
      return {
        label: 'Embalado',
        bg: '#ecfdf5',
        color: '#047857',
        border: '#a7f3d0',
      };
    };

    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
          gap: '16px',
        }}
      >
        {/* Cola de Embalaje */}
        <div style={cardStyle}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px',
              gap: '8px',
            }}
          >
            <div>
              <h3
                style={{
                  margin: 0,
                  fontSize: isMobile ? '14px' : '15px',
                  fontWeight: '800',
                  color: '#111827',
                }}
              >
                Cola de Embalaje Activa
              </h3>
              <p
                style={{
                  margin: '2px 0 0',
                  fontSize: '11px',
                  color: '#6b7280',
                }}
              >
                Órdenes en depósito ordenadas por llegada
              </p>
            </div>
            <button
              onClick={() => navigateTo('/embalaje')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: 'none',
                border: 'none',
                color: '#d97706',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <span>Abrir módulo</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {packingQueue.length === 0 ? (
            <p
              style={{
                textAlign: 'center',
                padding: '28px 0',
                fontSize: '13px',
                color: '#9ca3af',
                margin: 0,
              }}
            >
              No hay órdenes pendientes en embalaje.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {packingQueue.map((ord, idx) => {
                const badge = getPackingBadge(ord.status);
                return (
                  <div
                    key={ord.id}
                    onClick={() => navigateTo('/embalaje')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ')
                        navigateTo('/embalaje');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '10px 6px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      borderBottom:
                        idx < packingQueue.length - 1
                          ? '1px solid #f3f4f6'
                          : 'none',
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = '#f9fafb')
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = 'transparent')
                    }
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '13px',
                            fontWeight: '800',
                            color: '#111827',
                          }}
                        >
                          {ord.transaction_number || 'Orden'}
                        </span>
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: '700',
                            padding: '2px 8px',
                            borderRadius: '999px',
                            backgroundColor: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                          }}
                        >
                          {badge.label}
                        </span>
                        {ord.is_edit_addition && (
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: '700',
                              padding: '2px 7px',
                              borderRadius: '999px',
                              backgroundColor: '#f3e8ff',
                              color: '#7e22ce',
                              border: '1px solid #d8b4fe',
                            }}
                          >
                            Adición
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          marginTop: '3px',
                          fontSize: '11px',
                          color: '#6b7280',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {ord.client?.name || 'Cliente'}
                        {ord.seller?.full_name
                          ? ` · ${ord.seller.full_name}`
                          : ''}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: '600',
                        color: '#6b7280',
                        flexShrink: 0,
                      }}
                    >
                      {formatShortDate(ord.created_at)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Alertas de Reposición */}
        <div style={cardStyle}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px',
              gap: '8px',
            }}
          >
            <div>
              <h3
                style={{
                  margin: 0,
                  fontSize: isMobile ? '14px' : '15px',
                  fontWeight: '800',
                  color: '#111827',
                }}
              >
                Alertas de Reposición (Stock ≤ 10)
              </h3>
              <p
                style={{
                  margin: '2px 0 0',
                  fontSize: '11px',
                  color: '#6b7280',
                }}
              >
                Productos agotados o con existencia mínima
              </p>
            </div>
            <button
              onClick={() => navigateTo('/inventario')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: 'none',
                border: 'none',
                color: '#2563eb',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <span>Ver inventario</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {criticalProducts.length === 0 ? (
            <p
              style={{
                textAlign: 'center',
                padding: '28px 0',
                fontSize: '13px',
                color: '#059669',
                margin: 0,
              }}
            >
              Todos los productos tienen stock saludable (&gt; 10 uds).
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {criticalProducts.map((prod, idx) => {
                const qty = Number(prod.stock_current || 0);
                return (
                  <div
                    key={prod.id}
                    onClick={() => navigateTo('/inventario')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ')
                        navigateTo('/inventario');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '9px 6px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      borderBottom:
                        idx < criticalProducts.length - 1
                          ? '1px solid #f3f4f6'
                          : 'none',
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = '#f9fafb')
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = 'transparent')
                    }
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: '600',
                          color: '#1f2937',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {prod.description}
                      </div>
                      <div style={{ fontSize: '11px', color: '#6b7280' }}>
                        Cód: {prod.code || '—'} ·{' '}
                        <span style={{ textTransform: 'capitalize' }}>
                          {prod.category}
                        </span>
                      </div>
                    </div>
                    <span
                      style={{
                        flexShrink: 0,
                        borderRadius: '999px',
                        padding: '3px 10px',
                        fontSize: '11px',
                        fontWeight: '800',
                        backgroundColor: qty === 0 ? '#ffe4e6' : '#fef3c7',
                        color: qty === 0 ? '#be123c' : '#92400e',
                      }}
                    >
                      {qty === 0 ? 'Agotado (0)' : `${qty} uds`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        padding: isMobile ? '12px' : '20px',
        backgroundColor: '#f9fafb',
        minHeight: 'calc(100vh - 120px)',
        paddingBottom: '88px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: isMobile ? '14px' : '18px',
        }}
      >
        {/* Header Moderno */}
        <header
          style={{
            ...cardStyle,
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            justifyContent: 'space-between',
            alignItems: isMobile ? 'flex-start' : 'center',
            gap: '12px',
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <h1
                style={{
                  margin: 0,
                  fontSize: isMobile ? '20px' : '24px',
                  fontWeight: '800',
                  color: '#111827',
                  letterSpacing: '-0.02em',
                }}
              >
                Hola, {firstName}
              </h1>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: '700',
                  backgroundColor: roleBadge.bg,
                  color: roleBadge.color,
                  border: `1px solid ${roleBadge.border}`,
                }}
              >
                {ROLE_LABELS[effectiveRole] || effectiveRole}
              </span>
            </div>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: '12px',
                color: '#6b7280',
                textTransform: 'capitalize',
              }}
            >
              {todayLabel} · Fenix Auto Part C.A.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: isMobile ? '100%' : 'auto',
              justifyContent: isMobile ? 'flex-start' : 'flex-end',
            }}
          >
            <button
              onClick={fetchDashboardData}
              disabled={refreshing}
              title="Actualizar datos"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: isMobile ? '8px 12px' : '10px 14px',
                backgroundColor: '#ffffff',
                border: '1px solid #d1d5db',
                borderRadius: '10px',
                color: '#374151',
                fontSize: isMobile ? '12px' : '13px',
                fontWeight: '700',
                cursor: refreshing ? 'not-allowed' : 'pointer',
                opacity: refreshing ? 0.65 : 1,
              }}
            >
              <RefreshCw size={15} />
              <span>Actualizar</span>
            </button>
            {renderPrimaryCTA()}
          </div>
        </header>

        {/* Accesos Rápidos por Rol */}
        {renderQuickActions()}

        {/* Centro de Notificaciones Competentes */}
        {renderNotifications()}

        {/* KPIs y Metas por Rol */}
        {renderKpiCards()}

        {/* Gráfica + Actividad Reciente (Admin / Gerente / Vendedor) */}
        {(isAdmin || isManager || isSeller) && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
              gap: '16px',
            }}
          >
            {render7DayChart()}
            {renderRecentTransactions()}
          </div>
        )}

        {/* Paneles Operativos (Stock) */}
        {isStock && renderStockOperationalPanels()}
      </div>
    </div>
  );
}

function ModernMetricCard({
  title,
  value,
  subtitle,
  icon,
  color,
  iconBg,
  isMobile,
  onClick,
}) {
  const valStr = String(value ?? '');
  const len = valStr.length;
  const valueFontSize =
    len >= 13
      ? isMobile
        ? '13px'
        : '16px'
      : len >= 10
      ? isMobile
        ? '15px'
        : '18px'
      : isMobile
      ? '18px'
      : '22px';

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: isMobile ? '14px' : '16px',
        padding: isMobile ? '12px' : '16px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.02)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        textAlign: 'left',
        width: '100%',
        minWidth: 0,
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.15s, box-shadow 0.15s',
      }}
      onMouseEnter={(e) => {
        if (!onClick) return;
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={(e) => {
        if (!onClick) return;
        e.currentTarget.style.boxShadow =
          '0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.02)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '6px',
          width: '100%',
          minWidth: 0,
        }}
      >
        <span
          style={{
            fontSize: isMobile ? '10px' : '11px',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            color: '#6b7280',
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </span>
        <div
          style={{
            width: isMobile ? '28px' : '34px',
            height: isMobile ? '28px' : '34px',
            borderRadius: '10px',
            backgroundColor: iconBg,
            color: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
      </div>
      <div
        style={{
          marginTop: '10px',
          fontSize: valueFontSize,
          fontWeight: '800',
          color: '#111827',
          lineHeight: 1.15,
          fontVariantNumeric: 'tabular-nums',
          overflowWrap: 'anywhere',
          wordBreak: 'break-word',
          maxWidth: '100%',
        }}
      >
        {value}
      </div>
      {subtitle && (
        <div
          style={{
            marginTop: '4px',
            fontSize: '11px',
            color: '#6b7280',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            width: '100%',
          }}
        >
          {subtitle}
        </div>
      )}
    </button>
  );
}
