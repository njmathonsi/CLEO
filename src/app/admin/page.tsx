import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";
import AdminLogoutButton from "./AdminLogoutButton";
import OrderStatusSelect from "./OrderStatusSelect";

export const dynamic = "force-dynamic";

async function getDashboardData() {
  const supabase = createServiceClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("*, customers(full_name, email, phone), order_items(*)")
    .order("created_at", { ascending: false })
    .limit(50);

  const { count: productCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true });

  const paidOrders = (orders ?? []).filter((o) => o.status !== "pending" && o.status !== "cancelled");
  const revenue = paidOrders.reduce((sum, o) => sum + Number(o.total), 0);

  return { orders: orders ?? [], productCount: productCount ?? 0, revenue, orderCount: paidOrders.length };
}

export default async function AdminDashboard() {
  const { orders, productCount, revenue, orderCount } = await getDashboardData();

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-3xl text-charcoal">Admin Dashboard</h1>
        <div className="flex items-center gap-4">
          <Link href="/admin/products" className="text-sm uppercase tracking-widest text-accent hover:underline">
            Manage Products
          </Link>
          <AdminLogoutButton />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-10">
        <div className="bg-white border border-neutral-200 p-6">
          <p className="text-xs uppercase tracking-widest text-charcoal/50">Confirmed Revenue</p>
          <p className="font-serif text-3xl text-charcoal mt-2">R{revenue.toFixed(0)}</p>
        </div>
        <div className="bg-white border border-neutral-200 p-6">
          <p className="text-xs uppercase tracking-widest text-charcoal/50">Paid Orders</p>
          <p className="font-serif text-3xl text-charcoal mt-2">{orderCount}</p>
        </div>
        <div className="bg-white border border-neutral-200 p-6">
          <p className="text-xs uppercase tracking-widest text-charcoal/50">Active Products</p>
          <p className="font-serif text-3xl text-charcoal mt-2">{productCount}</p>
        </div>
      </div>

      <h2 className="font-serif text-xl text-charcoal mb-4">Recent Orders</h2>
      <div className="bg-white border border-neutral-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-charcoal text-white text-xs uppercase tracking-widest">
            <tr>
              <th className="text-left px-4 py-3">Order #</th>
              <th className="text-left px-4 py-3">Customer</th>
              <th className="text-left px-4 py-3">Items</th>
              <th className="text-left px-4 py-3">Total</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {orders.map((order: any) => (
              <tr key={order.id}>
                <td className="px-4 py-3 font-medium text-charcoal">{order.order_number}</td>
                <td className="px-4 py-3 text-charcoal/80">
                  {order.customers?.full_name ?? "—"}
                  <div className="text-xs text-charcoal/40">{order.customers?.email}</div>
                </td>
                <td className="px-4 py-3 text-charcoal/60">
                  {order.order_items?.length ?? 0} item{(order.order_items?.length ?? 0) === 1 ? "" : "s"}
                </td>
                <td className="px-4 py-3 text-charcoal font-medium">R{Number(order.total).toFixed(0)}</td>
                <td className="px-4 py-3">
                  <OrderStatusSelect orderId={order.id} currentStatus={order.status} />
                </td>
                <td className="px-4 py-3 text-charcoal/50 text-xs">
                  {new Date(order.created_at).toLocaleDateString("en-ZA")}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-charcoal/50">
                  No orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
