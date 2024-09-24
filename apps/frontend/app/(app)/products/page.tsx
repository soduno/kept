import { redirect } from "next/navigation";
import { NEW_PRODUCT_HREF } from "@/constants/navigation/navigation.constants";

/** The design has no product list yet, so the menu's Produkter opens the new-product form. */
export default function ProductsPage() {
  redirect(NEW_PRODUCT_HREF);
}
