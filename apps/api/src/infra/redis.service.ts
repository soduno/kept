import { Injectable, type OnModuleDestroy } from "@nestjs/common";
import { Redis } from "ioredis";
import { env } from "../config/env.js";

/** A command gives up after one reconnect try, so a request never hangs on a Redis that is down. */
const MAX_RETRIES_PER_REQUEST = 1;

@Injectable()
export class RedisService extends Redis implements OnModuleDestroy {
  constructor() {
    super(env.REDIS_URL, { maxRetriesPerRequest: MAX_RETRIES_PER_REQUEST });
  }

  async onModuleDestroy(): Promise<void> {
    await this.quit();
  }
}
