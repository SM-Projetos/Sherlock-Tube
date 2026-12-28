export const MATERIAL_LIMITS = {
  maxFiles: 5,
  maxFileBytes: 1_000_000,
  maxTotalBytes: 3_000_000,
} as const;

export interface MaterialFileMetadata {
  name: string;
  size: number;
}

export type MaterialFileValidation =
  | { valid: true }
  | { valid: false; reason: string };

const ALLOWED_EXTENSIONS = new Set(['txt', 'md', 'csv', 'json']);

export function validateMaterialFile(
  file: MaterialFileMetadata,
  currentCount: number,
  currentTotalBytes: number,
): MaterialFileValidation {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (!extension || !ALLOWED_EXTENSIONS.has(extension)) {
    return { valid: false, reason: 'Formato não suportado. Use TXT, MD, CSV ou JSON.' };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { valid: false, reason: 'O arquivo está vazio ou tem tamanho inválido.' };
  }

  if (currentCount >= MATERIAL_LIMITS.maxFiles) {
    return { valid: false, reason: 'Limite de 5 arquivos por sessão atingido.' };
  }

  if (file.size > MATERIAL_LIMITS.maxFileBytes) {
    return { valid: false, reason: 'Cada arquivo deve ter no máximo 1 MB.' };
  }

  if (currentTotalBytes + file.size > MATERIAL_LIMITS.maxTotalBytes) {
    return { valid: false, reason: 'O total de arquivos não pode ultrapassar 3 MB.' };
  }

  return { valid: true };
}

export function validateMaterialContent(content: string): MaterialFileValidation {
  if (!content.trim()) {
    return { valid: false, reason: 'O arquivo não contém texto útil.' };
  }

  if (content.includes('\u0000')) {
    return { valid: false, reason: 'O arquivo parece conter dados binários, não texto.' };
  }

  return { valid: true };
}
