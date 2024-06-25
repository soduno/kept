import type { HealthDto } from "@kept/contracts";
import { Injectable } from "@nestjs/common";
import { HealthRepository } from "./health.repository.js";

@Injectable()
export class HealthService {
  constructor(private readonly healthRepository: HealthRepository) {}

  async check(): Promise<HealthDto> {
    await Promise.all([this.healthRepository.pingDatabase(), this.healthRepository.pingRedis()]);
    return { status: "ok" };
  }
}
