const API_BASE_URL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");
let refreshRequest = null;
let authRevision = 0;

const notifyAuthChange = () => {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth-change"));
    }
};

export const saveToken = ({ access, refresh }) => {
    if (!access || !refresh) {
        throw new Error("The login response did not include both JWT tokens.");
    }

    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);
    authRevision += 1;
    notifyAuthChange();
};

export const clearToken = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    authRevision += 1;
    notifyAuthChange();
};

export const getAccessToken = () => localStorage.getItem("access_token");

const getRefreshToken = () => localStorage.getItem("refresh_token");

const createHeaders = (options, token) => {
    const headers = new Headers(options.headers);
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }
    if (typeof options.body === "string" && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }
    return headers;
};

const refreshAccessToken = () => {
    if (refreshRequest) {
        return refreshRequest;
    }

    const refresh = getRefreshToken();
    if (!refresh || !API_BASE_URL) {
        clearToken();
        return Promise.resolve(null);
    }

    const revision = authRevision;
    refreshRequest = fetch(`${API_BASE_URL}/api/token/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
    })
        .then(async (response) => {
            if (revision !== authRevision) {
                return null;
            }
            if (!response.ok) {
                if (response.status === 400 || response.status === 401) {
                    clearToken();
                    return null;
                }
                throw new Error(`Unable to refresh your session (${response.status}).`);
            }

            const data = await response.json();
            if (!data.access) {
                clearToken();
                return null;
            }

            localStorage.setItem("access_token", data.access);
            if (data.refresh) {
                localStorage.setItem("refresh_token", data.refresh);
            }
            return data.access;
        })
        .finally(() => {
            refreshRequest = null;
        });

    return refreshRequest;
};

export const authFetch = async (url, options = {}) => {
    const response = await fetch(url, {
        ...options,
        headers: createHeaders(options, getAccessToken()),
    });

    const requestUrl =
        typeof Request !== "undefined" && url instanceof Request
            ? url.url
            : String(url);
    const isTokenEndpoint = requestUrl.includes("/api/token/");
    if (response.status !== 401 || isTokenEndpoint) {
        return response;
    }

    const access = await refreshAccessToken();
    if (!access) {
        return response;
    }

    const retryResponse = await fetch(url, {
        ...options,
        headers: createHeaders(options, access),
    });
    if (retryResponse.status === 401) {
        clearToken();
    }
    return retryResponse;
};
