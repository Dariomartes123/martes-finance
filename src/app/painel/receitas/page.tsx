import type { Metadata } from "next";
import { MovementPage, type Search } from "@/components/painel/MovementPage";

export const metadata: Metadata = { title: "Receitas" };

export default function Page({ searchParams }: { searchParams: Search }) {
  return <MovementPage kind="receita" searchParams={searchParams} />;
}
