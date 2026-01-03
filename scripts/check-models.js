const { GoogleGenerativeAI } = require("@google/generative-ai");

async function check() {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error("GEMINI_API_KEY not found in environment variables");
            return;
        }
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        if (data.models) {
            data.models
                .filter(m => m.name.includes("gemini"))
                .forEach(m => console.log(m.name));
        } else {
            console.log("No models found or error", data);
        }
    } catch (e) {
        console.error(e);
    }
}

check();
