import { PrismaClient, PrismaPg } from "@kept/db";
import { Injectable, type OnModuleDestroy } from "@nestjs/common";
import { env } from "../config/env.js";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    super({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
