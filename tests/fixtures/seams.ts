// Deterministic loaders for not-yet-implemented seams. A missing module or
// export gives an explicit message naming both, never a raw import error.
import { expect } from 'vitest';

export async function loadSeam<T>(
  specifier: string,
  exportName: string,
  reason: string,
): Promise<T> {
  let module: Record<string, unknown>;
  try {
    module = await import(/* @vite-ignore */ specifier);
  } catch (error) {
    throw new Error(`Missing module ${specifier} — ${reason}`, {
      cause: error,
    });
  }
  const member = module[exportName];
  expect(
    member,
    `${exportName} must be exported from ${specifier} (${reason})`,
  ).toBeTypeOf('function');
  return member as T;
}

// The mirror of loadSeam for a module the plan deletes: after the deletion the
// import must reject because the specifier no longer resolves. A specifier that
// exists but throws while evaluating is not proof of deletion, so the rejection
// is checked for the module-resolution code and for the named module.
export async function expectSeamDeleted(
  specifier: string,
  reason: string,
): Promise<void> {
  try {
    await import(/* @vite-ignore */ specifier);
  } catch (error: unknown) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? error.code
        : undefined;
    const message = error instanceof Error ? error.message : String(error);
    expect(
      code,
      `${specifier} must reject because it no longer resolves (${reason}), not because it threw while evaluating: ${message}`,
    ).toBe('ERR_MODULE_NOT_FOUND');
    expect(
      message,
      `the resolution error must name ${specifier} (${reason})`,
    ).toContain(specifier.replace(/^(?:\.\.?\/)+/u, ''));
    return;
  }
  expect.fail(`Module ${specifier} must be deleted (${reason})`);
}
