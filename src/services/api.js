const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "");
const API_BASE_URL = configuredApiBase && /\/api\/v1$/i.test(configuredApiBase)
    ? configuredApiBase
    : configuredApiBase && `${configuredApiBase}/api/v1`;

let refreshRequest;

export class ApiClientError extends Error {
    constructor(message, status) {
        super(message);
        this.name = "ApiClientError";
        this.status = status;
    }
}

async function sendRequest(path, options) {
    if (!API_BASE_URL) {
        throw new Error("VITE_API_BASE_URL is not configured");
    }

    return fetch(`${API_BASE_URL}${path}`, {
        ...options,
        credentials: "include",
    });
}

function refreshAccessToken() {
    if (!refreshRequest) {
        refreshRequest = sendRequest("/users/refresh-token", { method: "POST" })
            .finally(() => {
                refreshRequest = null;
            });
    }

    return refreshRequest.then((response) => response.clone());
}

async function readResponse(response) {
    const payload = await response.json().catch(() => null);

    if (!response.ok || !payload?.success) {
        throw new ApiClientError(
            payload?.message || `Request failed with status ${response.status}`,
            response.status
        );
    }

    return payload.data;
}

export async function apiRequest(path, { method = "GET", body } = {}) {
    const headers = body && !(body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : undefined;
    const options = {
        method,
        headers,
        body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
    };

    let response = await sendRequest(path, options);
    const canRefresh = response.status === 401 &&
        !["/users/login", "/users/register", "/users/refresh-token"].includes(path);

    if (canRefresh) {
        const refreshResponse = await refreshAccessToken();
        if (refreshResponse.ok) {
            response = await sendRequest(path, options);
        } else if (refreshResponse.status === 401) {
            window.dispatchEvent(new Event("auth:session-expired"));
        } else {
            return readResponse(refreshResponse);
        }
    }

    return readResponse(response);
}
