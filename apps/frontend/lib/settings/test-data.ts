import settingsJson from "@/data/settings.json";
import type { Settings } from "@/types/settings";

/** The signed-in user's settings in `data/settings.json`, typed. */
export const SETTINGS: Settings = settingsJson;
