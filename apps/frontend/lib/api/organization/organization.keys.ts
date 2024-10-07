export const organizationKeys = {
  all: ["organization"] as const,
  detail: () => [...organizationKeys.all, "detail"] as const,
  members: () => [...organizationKeys.all, "members"] as const,
};
