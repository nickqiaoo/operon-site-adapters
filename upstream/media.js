import { downloadMedia as upstream } from "./engine.js"
import { downloadMedia as restricted } from "../runtime/download.ts"
export const downloadMedia = (items, options) => (options?.allowedHosts ? restricted : upstream)(items, options)
