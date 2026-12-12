function getErrorMessage(payload: unknown): string | undefined {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }
  return undefined;
}

export async function parseApiResponse<T>(
  response: Response,
  fallbackMessage: string,
): Promise<T> {
  const body = await response.text();
  let payload: unknown;

  if (body) {
    try {
      payload = JSON.parse(body);
    } catch {
      throw new Error(
        `Server mengirim respons non-JSON (HTTP ${response.status}).`,
      );
    }
  }

  if (!response.ok) {
    throw new Error(
      getErrorMessage(payload) ??
        `${fallbackMessage} (HTTP ${response.status}).`,
    );
  }
  if (payload === undefined) {
    throw new Error(
      `Server mengirim respons kosong (HTTP ${response.status}).`,
    );
  }

  return payload as T;
}
