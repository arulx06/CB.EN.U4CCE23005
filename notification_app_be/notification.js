const axios = require("axios");
const { BASE_URL, TOKEN } = require("../config");

const weightMap = {
    Placement: 3,
    Result: 2,
    Event: 1
};

async function getNotifications() {
    const res = await axios.get(`${BASE_URL}/notifications`, {
        headers: {
            Authorization: `Bearer ${TOKEN}`
        }
    });

    return res.data.notifications;
}

function getTopNotifications(notifications, n=10) {
    return notifications.map(noti =>({
            ...noti,
            score: weightMap[noti.Type]
        })).sort((a, b) =>{
            if (b.score!==a.score) {
                return b.score-a.score; 
            }
            return new Date(b.Timestamp)-new Date(a.Timestamp); 
        }).slice(0, n);
}

async function run() {
    try {
        const notifications= await getNotifications();

        const top10=getTopNotifications(notifications, 10);

        console.log("\nTop 10 Priority Notifications:\n");

        top10.forEach((n, i)=> {
            console.log(`${i + 1}. [${n.Type}] ${n.Message} (${n.Timestamp})`);
        });

    } catch (err) {
        console.log("Error:", err.message);
    }
}

run();