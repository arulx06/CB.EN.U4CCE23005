const httpClient = require("../utils/httpClient");
const Log = require("../../logging_middleware/loggingMiddleware");

async function getVehicles() {
    try {
        await Log("backend","info","service","Fetching vehicles");

        const res=await httpClient.get("/vehicles");
        await Log("backend","info","service","Vehicles fetched - success");

        return res.data.vehicles;

    } catch (err) {
        await Log(
            "backend",
            "error",
            "service",
            `failed to fetch vehicle: ${err.response?.data?.message || err.message}`
        );
        throw err;
    }
}

module.exports = { getVehicles };