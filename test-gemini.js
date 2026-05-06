import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config({ path: "./apps/api/.env" });

const apiKey = process.env.GEMINI_API_KEY;

console.log("Testing Gemini API...");
console.log("API Key:", apiKey ? `${apiKey.substring(0, 10)}...` : "NOT FOUND");

if (!apiKey) {
  console.error("❌ GEMINI_API_KEY not found in .env file");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function testGemini() {
  try {
    console.log("\n🔄 Testing model: gemini-3-flash-preview");
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
    
    const result = await model.generateContent("Say hello in JSON format: {\"message\": \"your message\"}");
    const response = await result.response;
    const text = response.text();
    
    console.log("✅ Success! Response:", text);
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error("Full error:", error);
  }
}

testGemini();
