import type { NavigationDto } from "@kept/contracts";
import { Injectable } from "@nestjs/common";
import { NavigationRepository } from "./navigation.repository.js";

@Injectable()
export class NavigationService {
  constructor(private readonly navigationRepository: NavigationRepository) {}

  get(organizationId: string): Promise<NavigationDto> {
    return this.navigationRepository.badges(organizationId);
  }
}
