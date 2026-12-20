import type { Metadata } from "next";
import { getMenuData } from "@/lib/store";
import { CategoriesManager } from "@/components/admin/CategoriesManager";

export const metadata: Metadata = { title: "Catégories" };

export default async function AdminCategoriesPage() {
  const data = await getMenuData();
  return <CategoriesManager data={data} />;
}
