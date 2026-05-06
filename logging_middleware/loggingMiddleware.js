const axios = require("axios");
const { BASE_URL, TOKEN } = require("../config");

const stack_list = ["backend", "frontend"];
const level_list = ["debug","info","warn","error","fatal"];
const backendPackages = [
    "cache","controller","cron_job","db","domain","handler",
    "repository","route","service"
    ]
const frontendPackages = [
    "api","component","hook","page","state","style"
]

const generalPackages = [
    "auth","config","middleware","utils"
]

const packages = [...backendPackages,...frontendPackages,...generalPackages];

const Log = async(stack,level,package,message)=>{
    stack = stack.toLowerCase();
    level = level.toLowerCase();
    package = package.toLowerCase();

    message = String(message).slice(0, 100);

    try{
        if(!stack_list.includes(stack)){
            throw new Error("Invalid stack input");
        }
        if(!level_list.includes(level)){
            throw new Error("Invalid level input");
        }
        if(!packages.includes(package)){
            throw new Error("Invalid package input");
        }

        const req = {
            stack: stack,
            level:level,
            package: package,
            message: message,
        };

        const res = await axios.post(
            `${BASE_URL}/logs`,
            req,
            {
                headers: {
                    Authorization: `Bearer ${TOKEN}`,
                    "Content-Type": "application/json"
                }
            }
        );
        return res.data;

    }catch(err){
        console.error("Error occured: ",err.message);
        throw err;
    }
}

module.exports = Log;