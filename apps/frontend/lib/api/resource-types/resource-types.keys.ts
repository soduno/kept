export const resourceTypeKeys = {
  all: ["resource-types"] as const,
  lists: () => [...resourceTypeKeys.all, "list"] as const,
};
