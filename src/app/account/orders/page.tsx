import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCustomerSession } from "@/lib/auth/session";

export const metadata = { title: "Orders | Prime Printing" };

export default async function AccountOrdersPage() {
  const session = await getCustomerSession();
  if (!session?.user) redirect("/account/login");
  const orders = await db.order.findMany({
    where: { customerId: session.user.customerId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-navy-900 dark:text-white">Orders</h1>
      <div className="mt-6 rounded-2xl border border-line bg-card p-6 shadow-sm dark:border-navy-800 dark:bg-navy-900">
        {orders.length === 0 ? (
          <p className="text-sm text-muted dark:text-navy-100/70">You have no orders yet.</p>
        ) : (
          <ul className="space-y-3 text-sm">
            {orders.map((order) => (
              <li key={order.id} className="flex items-center justify-between gap-3 border-b border-line pb-2 last:border-0 dark:border-navy-800">
                <Link href={`/order/${order.orderNo}`} className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400">
                  {order.orderNo}
                </Link>
                <span className="text-muted dark:text-navy-100/70">{order.status.replace(/_/g, " ")}</span>
                <span className="text-navy-900 dark:text-white">MK {order.total}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
