import type { Metadata } from "next";
import { NewProduct } from "@/components/products/new-product";

export const metadata: Metadata = {
  title: "Nyt produkt · Kept",
};

export default function NewProductPage() {
  return <NewProduct />;
}
