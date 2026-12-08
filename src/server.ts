import app from "./app";
import config from "./config";
import { initDB } from "./db";

const main = async () => {
    try {
        await initDB()
        app.listen(Number(config.port), () => {
            console.log(`EventHive listening on port ${config.port}`)
        })
    } catch (error) {
        console.error(error)
        process.exit(1)
    }
}

main()