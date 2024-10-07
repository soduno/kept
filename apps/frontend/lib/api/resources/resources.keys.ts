export const resourceKeys = {
  all: ["resources"] as const,
  options: () => [...resourceKeys.all, "options"] as const,
};
