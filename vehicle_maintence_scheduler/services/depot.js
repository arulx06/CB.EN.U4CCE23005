const httpClient = require("../utils/httpClient");
const Log = require("../../logging_middleware/loggingMiddleware");

async function getDepots() {
    try {
        await Log("backend","info","service","Fetching depots");
        const res = await httpClient.get("/depots");
        await Log("backend","info", "service","Depots fetching sucess");

        return res.data.depots;

    } catch (err) {
        await Log(
            "backend",
            "error",
            "service",
            `Failed to fetch depots: ${err.response?.data?.message || err.message}`
        );
        throw err;
    }
}

module.exports = { getDepots };