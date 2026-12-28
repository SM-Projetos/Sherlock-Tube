import { describe, expect, it } from 'vitest';
import {
  MATERIAL_LIMITS,
  validateMaterialContent,
  validateMaterialFile,
} from './editorial-material';

describe('validateMaterialFile', () => {
  it('accepts supported text formats within limits', () => {
    expect(validateMaterialFile({ name: 'briefing.md', size: 120 }, 0, 0)).toEqual({ valid: true });
    expect(validateMaterialFile({ name: 'dados.CSV', size: 120 }, 0, 0)).toEqual({ valid: true });
    expect(validateMaterialFile({ name: 'referencia.json', size: 120 }, 0, 0)).toEqual({ valid: true });
  });

  it('rejects unsupported formats', () => {
    expect(validateMaterialFile({ name: 'video.mp4', size: 120 }, 0, 0).valid).toBe(false);
    expect(validateMaterialFile({ name: 'sem-extensao', size: 120 }, 0, 0).valid).toBe(false);
  });

  it('rejects empty or invalid sizes', () => {
    expect(validateMaterialFile({ name: 'vazio.txt', size: 0 }, 0, 0).valid).toBe(false);
    expect(validateMaterialFile({ name: 'invalido.txt', size: Number.NaN }, 0, 0).valid).toBe(false);
  });

  it('enforces the file count limit', () => {
    expect(validateMaterialFile({ name: 'novo.txt', size: 1 }, MATERIAL_LIMITS.maxFiles, 0).valid).toBe(false);
  });

  it('enforces the per-file size limit', () => {
    expect(validateMaterialFile({ name: 'grande.txt', size: MATERIAL_LIMITS.maxFileBytes + 1 }, 0, 0).valid).toBe(false);
  });

  it('enforces the aggregate size limit', () => {
    expect(validateMaterialFile({ name: 'outro.txt', size: 100 }, 1, MATERIAL_LIMITS.maxTotalBytes - 50).valid).toBe(false);
  });
});

describe('validateMaterialContent', () => {
  it('accepts non-empty text', () => {
    expect(validateMaterialContent('Briefing do vídeo').valid).toBe(true);
  });

  it('rejects whitespace-only content', () => {
    expect(validateMaterialContent('  \n  ').valid).toBe(false);
  });

  it('rejects content containing a null byte', () => {
    expect(validateMaterialContent('texto\u0000binário').valid).toBe(false);
  });
});
