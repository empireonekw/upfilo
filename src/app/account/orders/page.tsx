import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Empty, OrderRows, PageTitle } from "@/components/account/bits";
import { requireUser } from "@/server/auth";
import { ordersFor, orderTitle } from "@/server/records";

export const metadata: Metadata = { title: "Orders" };

export default async function Orders({ searchParams }: PageProps<"/account/orders">) {
  const user = await requireUser("/account/orders");
  const q = String((await searchParams).q ?? "").trim().toLowerCase();
  const all = await ordersFor(user.id);
  const orders = q ? all.filter((o) => `${o.reference} ${o.companyName} ${orderTitle(o)}`.toLowerCase().includes(q)) : all;
  return (
    <>
      <PageTitle title="Orders">Open an order to follow it or print a receipt.</PageTitle>
      {all.length > 0 && <Form action="/account/orders" className="mb-4 flex gap-2"><input key={q} name="q" defaultValue={q} aria-label="Search orders" placeholder="Company, service or reference" className="field max-w-sm" /><button className="btn btn-light">Search</button></Form>}
      {orders.length ? <OrderRows orders={orders} /> : <Empty>{all.length ? <>No orders match that. <Link href="/account/orders" className="link">Show all</Link></> : <>No orders yet. <Link href="/start" className="link">Start a business</Link></>}</Empty>}
    </>
  );
}
