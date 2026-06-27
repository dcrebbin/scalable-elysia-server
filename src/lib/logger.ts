function timestamp(): string {
  return new Date().toISOString();
}

export function logInfo(message: string, details?: Record<string, unknown>) {
  if (details) {
    console.log(`[${timestamp()}] INFO  ${message}`, details);
    return;
  }

  console.log(`[${timestamp()}] INFO  ${message}`);
}

export function logWarn(message: string, details?: Record<string, unknown>) {
  if (details) {
    console.warn(`[${timestamp()}] WARN  ${message}`, details);
    return;
  }

  console.warn(`[${timestamp()}] WARN  ${message}`);
}

export function logError(message: string, error?: unknown) {
  if (error instanceof Error) {
    console.error(`[${timestamp()}] ERROR ${message}`, {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
    return;
  }

  if (error !== undefined) {
    console.error(`[${timestamp()}] ERROR ${message}`, error);
    return;
  }

  console.error(`[${timestamp()}] ERROR ${message}`);
}
