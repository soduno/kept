export const productKeys = {
  all: ["products"] as const,
  options: () => [...productKeys.all, "options"] as const,
  invoiceOptions: () => [...productKeys.all, "invoice-options"] as const,
  categories: () => [...productKeys.all, "categories"] as const,
};
