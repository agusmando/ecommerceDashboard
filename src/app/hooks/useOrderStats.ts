import { useMemo } from 'react';
import { useOrderStatsQuery } from '../api/resources';
import type { OrderStatsResponse, OrderStatus } from '../api/types';

const EMPTY: OrderStatsResponse = {
  revenue: 0,
  chargedRevenue: 0,
  shipping: { revenue: 0, deliveries: 0, pickups: 0, avgCost: 0, paidDeliveries: 0, byZone: [], byProvider: [] },
  byChannel: { web: { count: 0, revenue: 0 }, counter: { count: 0, revenue: 0 } },
  validCount: 0,
  avgTicket: 0,
  discounts: 0,
  byDay: [],
  byStatus: {},
  byPayment: [],
  topProducts: [],
  totalAmount: 0,
  truncated: false,
};

/**
 * Agregados de ventas desde una fecha. Los calcula el backend
 * (GET /order/stats): antes el panel bajaba hasta 300 órdenes completas
 * con detalle para hacer la cuenta en el cliente.
 */
export function useOrderStats(sinceDay: string) {
  const { data, isLoading, isFetching, error, refetch } = useOrderStatsQuery(sinceDay);

  const stats = useMemo(
    () => ({
      ...(data ?? EMPTY),
      byStatus: new Map(Object.entries(data?.byStatus ?? {}) as [OrderStatus, number][]),
    }),
    [data],
  );

  return {
    ...stats,
    totalAmount: data?.totalAmount ?? 0,
    truncated: data?.truncated ?? false,
    isLoading,
    isFetching,
    error,
    refetch,
  };
}
