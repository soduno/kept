"use client";

import type { MemberDto } from "@kept/contracts";
import { MEMBER_ROLE_LABELS } from "@/constants/navigation/navigation.constants";
import { useMembers } from "@/hooks/settings/use-members";

function memberName(member: MemberDto): string {
  return `${member.firstName} ${member.lastName}`.trim();
}

/** Roles can't be changed here yet, so the role is shown in a disabled select. */
export function useSettingsTeam() {
  const members = useMembers();

  return {
    members: (members.data ?? []).map((member) => ({
      id: member.userId,
      name: memberName(member),
      initials: `${member.firstName.charAt(0)}${member.lastName.charAt(0)}`.toUpperCase(),
      note: member.current ? "Dig" : member.email,
      role: member.role,
    })),
    roles: Object.entries(MEMBER_ROLE_LABELS).map(([value, label]) => ({ value, label })),
  };
}
