import type { Metadata } from "next";
import { MovementPage, type Search } from "@/components/painel/MovementPage";

export const metadata: Metadata = { title: "Despesas" };

export default function Page({ searchParams }: { searchParams: Search }) {
  return <MovementPage kind="despesa" searchParams={searchParams} />;
}
