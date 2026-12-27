import { ACT1 } from "./act1";
import { ACT2 } from "./act2";
import { ACT3 } from "./act3";
import { ACT4 } from "./act4";
import type { Shot } from "../px";

export const SHOTS: Record<string, Shot> = { ...ACT1, ...ACT2, ...ACT3, ...ACT4 };
