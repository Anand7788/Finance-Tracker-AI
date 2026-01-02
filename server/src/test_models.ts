
const dotenv = require('dotenv');
dotenv.config();

// We use native fetch (available in Node 18+)
async function listAllModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("No API KEY found in .env");
        return;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    console.log("Fetching models from:", url.replace(apiKey, 'HIDDEN'));

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.error("API Error:", data.error.message);
        } else if (data.models) {
            console.log("\n--- AVAILABLE MODELS ---");
            data.models.forEach((m: any) => {
                // Filter for 'generateContent' support
                if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent')) {
                    console.log(`- ${m.name.replace('models/', '')} (${m.displayName})`);
                }
            });
            console.log("------------------------\n");
        } else {
            console.log("No models returned. check response:", data);
        }
    } catch (err) {
        console.error("Request Failed:", err);
    }
}

listAllModels();
