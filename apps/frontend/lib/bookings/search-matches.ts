import type { CustomerOption, ProductOption } from "@kept/contracts";
import { PRICE_UNIT_LABELS, SEARCH_MATCHES_MAX } from "@/constants/bookings/bookings.constants";
import { initials } from "@/lib/customers/customer-view";
import { formatPrice } from "@/lib/format/money";
import type { CustomerMatch, ProductMatch } from "@/types/bookings";

function contactOf(customer: CustomerOption): string {
  return [customer.email, customer.phone].filter(Boolean).join(" · ");
}

/** The name around the first place the query occurs in it; nothing marked when only contact matches. */
function nameParts(name: string, query: string): Pick<CustomerMatch, "before" | "match" | "after"> {
  const index = name.toLocaleLowerCase("da-DK").indexOf(query);
  if (index === -1) return { before: name, match: "", after: "" };
  return {
    before: name.slice(0, index),
    match: name.slice(index, index + query.length),
    after: name.slice(index + query.length),
  };
}

/** Customers whose name, e-mail or phone holds the query. */
export function customerMatches(customers: CustomerOption[], text: string): CustomerMatch[] {
  const query = text.trim().toLocaleLowerCase("da-DK");
  if (query === "") return [];
  const digits = query.replace(/\s/g, "");

  return customers
    .filter((customer) => {
      const phone = (customer.phone ?? "").replace(/\s/g, "");
      return (
        customer.name.toLocaleLowerCase("da-DK").includes(query) ||
        customer.email.toLocaleLowerCase("da-DK").includes(query) ||
        (digits !== "" && phone.includes(digits))
      );
    })
    .slice(0, SEARCH_MATCHES_MAX)
    .map((customer) => ({
      id: customer.id,
      initials: initials(customer.name),
      ...nameParts(customer.name, query),
      contact: contactOf(customer),
    }));
}

/** "jens@madsen.dk · 28 76 54 32 · 4 tidligere bookinger". */
export function customerSummary(customer: CustomerOption): string {
  const count = customer.bookingCount;
  const history = count === 1 ? "1 tidligere booking" : `${count} tidligere bookinger`;
  return [contactOf(customer), history].filter(Boolean).join(" · ");
}

/** "195 kr. pr. dag", or that it has no price yet. */
export function productPriceLabel(product: ProductOption): string {
  if (!product.price) return "Ingen pris";
  return `${formatPrice(product.price.amount)} ${PRICE_UNIT_LABELS[product.price.unit]}`;
}

/** Products whose name or type holds the query. */
export function productMatches(products: ProductOption[], text: string): ProductMatch[] {
  const query = text.trim().toLocaleLowerCase("da-DK");
  if (query === "") return [];

  return products
    .filter(
      (product) =>
        product.name.toLocaleLowerCase("da-DK").includes(query) ||
        product.typeName.toLocaleLowerCase("da-DK").includes(query),
    )
    .slice(0, SEARCH_MATCHES_MAX)
    .map((product) => ({
      id: product.id,
      name: product.name,
      detail: `${product.typeName} · ${productPriceLabel(product)} · ${product.stock} på lager`,
    }));
}
