import type { Metadata } from "next";
import { getMenuData } from "@/lib/store";
import { ProductsManager } from "@/components/admin/ProductsManager";

export const metadata: Metadata = { title: "Plats" };

export default async function AdminProductsPage() {
  const data = await getMenuData();
  return <ProductsManager data={data} />;
}
