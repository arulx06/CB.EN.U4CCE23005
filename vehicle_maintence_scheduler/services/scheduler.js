const Log = require("../../logging_middleware/loggingMiddleware")

async function scheduleTasks(vehicles, capacity) {
    try {
        await Log("backend","info","service", "Starting knapsack scheduling")

        const n= vehicles.length
        const dp= Array(n + 1).fill().map(() => Array(capacity + 1).fill(0))

        for (let i=1; i<=n;i++) {
        const { duration, impact } =vehicles[i - 1]

            for (let w =0;w<= capacity;w++) {
                if (duration <=w) {
                    dp[i][w]= Math.max(impact+dp[i - 1][w - duration],dp[i - 1][w]);
                } else {
                    dp[i][w]=dp[i - 1][w];
                }
            }
        }

        await Log("backend","info","service","DP table ready")

        let w =capacity;
        const selected= [];

        for (let i=n;i>0;i--) {
            if (dp[i][w] !==dp[i - 1][w]) {
                selected.push(vehicles[i - 1]);
                w -=vehicles[i - 1].duration;
            }
        }

        await Log("backend","info","service", "Tasks selection over");

        return {
            maximpact: dp[n][capacity],
            selectedTasks: selected.reverse()
        };

    } catch (err) {
        await Log(
            "backend","error","service",`scheduler error: ${err.message}`
        );
        throw err;
    }
}

module.exports = { scheduleTasks };