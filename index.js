import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  const { conversation } = req.body;

  try {
   if (!conversation || !Array.isArray(conversation)) {
      return res.status(400).json({ error: "Invalid conversation format" });
    }

    const contents = conversation.map(({role, text}) => {
      return {
        role,
        parts: [
          {
            text
          },
        ],
      };
    });
    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config : {
        temperature: 0.9,
        systemInstruction : "Jawab hanya menggunakan bahasa indonesia, jika tidak tahu jawabannya, katakan tidak tahu. Jangan buat jawaban yang tidak pasti. Jawab dengan singkat dan jelas.",
      }
    });

    res.status(200).json({ result: response.text });

  } catch (error) {
    console.error("Error generating response:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});