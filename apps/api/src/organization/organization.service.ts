import type { MemberDto, OrganizationDto, UpdateOrganizationBody } from "@kept/contracts";
import { Injectable } from "@nestjs/common";
import { OrganizationRepository } from "./organization.repository.js";

@Injectable()
export class OrganizationService {
  constructor(private readonly organizationRepository: OrganizationRepository) {}

  get(organizationId: string): Promise<OrganizationDto> {
    return this.organizationRepository.find(organizationId);
  }

  update(organizationId: string, body: UpdateOrganizationBody): Promise<OrganizationDto> {
    return this.organizationRepository.update(organizationId, body);
  }

  async members(organizationId: string, userId: string): Promise<MemberDto[]> {
    const members = await this.organizationRepository.members(organizationId);
    return members.map(({ role, user }) => ({
      userId: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role,
      current: user.id === userId,
    }));
  }
}
