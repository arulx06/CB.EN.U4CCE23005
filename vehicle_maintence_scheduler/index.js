const { getDepots } = require("./services/depot");
const { getVehicles } = require("./services/vehicle");
const { scheduleTasks } = require("./services/scheduler");

async function run() {
    try {
        const depots= await getDepots();
        const vehicles=await getVehicles();

        for (const depot of depots) {
            console.log(`\nDepot${depot.ID}(Hours: ${depot.MechanicHours})`);

            const result = await scheduleTasks(
                vehicles,depot.MechanicHours);

            console.log("Max impact:",result.maxImpact);
            console.log("Tasks selected:",result.selectedTasks.length);
        }

    } catch (err) {
        console.log("Error in scheduler");
    }
}

run();