const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "");

const API_PREFIX = "/api/v1";

export class ApiClientError extends Error {
    constructor(message, status) {
        super(message);
        this.name = "ApiClientError";
        this.status = status;
    }
}

async function sendRequest(path, options = {}) {
    if (!API_BASE_URL) {
        throw new Error("VITE_API_BASE_URL is not configured");
    }

    return fetch(`${API_BASE_URL}${API_PREFIX}${path}`, {
        ...options,
        credentials: "include",
    });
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
        body: body instanceof FormData
            ? body
            : body === undefined
                ? undefined
                : JSON.stringify(body),
    };

    let response = await sendRequest(path, options);

    const authEndpoints = [
        "/users/login",
        "/users/register",
        "/users/refresh-token"
    ];

    const canRefresh =
        response.status === 401 &&
        !authEndpoints.includes(path);

    if (canRefresh) {
        const refreshResponse = await sendRequest(
            "/users/refresh-token",
            { method: "POST" }
        );

        if (refreshResponse.ok) {
            response = await sendRequest(path, options);
        } else {
            window.dispatchEvent(
                new Event("auth:session-expired")
            );
        }
    }

    return readResponse(response);
}