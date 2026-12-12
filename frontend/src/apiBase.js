const DEFAULT_LOCAL_ORIGIN = "http://localhost:5000";

export function getApiBaseUrl(resourcePath = "") {
    const rawEnvUrl = import.meta.env.VITE_API_URL;
    let baseOrigin = DEFAULT_LOCAL_ORIGIN;

    if (rawEnvUrl && String(rawEnvUrl).trim()) {
        const cleaned = String(rawEnvUrl).trim().replace(/\/+$/, "");
        baseOrigin = cleaned.replace(/\/api(?:\/[a-zA-Z0-9_-]+)?$/, "");
    }

    const normalizedPath = String(resourcePath).trim().replace(/^\/+/, "");
    return normalizedPath ? `${baseOrigin}/${normalizedPath}` : baseOrigin;
}
