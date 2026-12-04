import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const llm = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  maxRetries: 0, // fail immediately instead of retrying silently
});

console.time("gemini");
try {
  const res = await llm.invoke("Say hi in one word");
  console.log(res.content);
} catch (err) {
  console.error("ERROR:", err.message);
}
console.timeEnd("gemini");
