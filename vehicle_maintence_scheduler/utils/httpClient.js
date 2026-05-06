const axios = require("axios");
const config = require("../../config");
const Log = require("../../logging_middleware/loggingMiddleware");

const httpClient = axios.create({
    baseURL: config.BASE_URL,
    timeout: 5000,
    headers: {
        Authorization: `Bearer ${config.TOKEN}`,
        "Content-Type": "application/json"
    }
});

httpClient.interceptors.request.use(async (req) => {
    await Log("backend","info","service",`Request: ${req.method.toUpperCase()} ${req.url}`);
    return req;
});

httpClient.interceptors.response.use(
    async (res) => {
        await Log("backend","info","service", `Response: ${res.status} ${res.config.url}`);
        return res;
    },
    async (err) => {
        await Log(
            "backend",
            "error",
            "service",
            `error: ${err.response?.status} ${err.response?.data?.message || err.message}`
        );
        return Promise.reject(err);
    }
);

module.exports = httpClient;