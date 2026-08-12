export const MAX_IMPORT_BYTES: number;
export const MAX_SERVICES: number;
export const MAX_ITEMS_PER_SERVICE: number;
export const MAX_NOTES_PER_ITEM: number;
export const MAX_TEXT_LENGTH: number;
export const MAX_COMMON_HTML_LENGTH: number;
export function sanitizeRichHtml(value: unknown): string;
export function escapeHtml(value: unknown): string;
export function buildCommonRulesHtml(value: unknown, enabled?: boolean): string;
export function validateImportedProject(parsed: unknown, sourceBytes?: number): {
  data: Record<string, unknown[]>;
  serviceTitles: Record<string, string>;
  commonErrors: string;
};
export function safeStorageSet(storage: Pick<Storage, "setItem">, key: string, value: string): boolean;
