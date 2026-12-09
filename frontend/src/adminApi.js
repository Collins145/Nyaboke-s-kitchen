const productionApiUrl =
  process.env.REACT_APP_API_URL || "https://parampara-and-palms.onrender.com";
const isLocalDevelopment =
  process.env.NODE_ENV === "development" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname);
const apiUrl = isLocalDevelopment
  ? `http://${window.location.hostname}:8000`
  : productionApiUrl.replace(/\/+$/, "");

const getCsrfToken = () => {
  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith("csrftoken="));
  return cookie
    ? decodeURIComponent(cookie.slice("csrftoken=".length))
    : "";
};

const resolveApiUrl = (url) => {
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return `${apiUrl}/api/${url.replace(/^\/+/, "")}`;
  }

  const apiPath = url.indexOf("/api/");
  return apiPath === -1
    ? url
    : `${apiUrl}/api/${url.slice(apiPath + 5)}`;
};

export const adminFetch = (url, options = {}) => {
  const headers = new Headers(options.headers || {});
  const method = (options.method || "GET").toUpperCase();
  if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
    const csrfToken = getCsrfToken();
    if (csrfToken) headers.set("X-CSRFToken", csrfToken);
  }

  return fetch(resolveApiUrl(url), {
    ...options,
    credentials: "include",
    headers,
  });
};

export const initializeAdminCsrf = async () => {
  const response = await adminFetch("admin-csrf/");
  if (!response.ok) throw new Error("Unable to initialize the admin login.");
};
