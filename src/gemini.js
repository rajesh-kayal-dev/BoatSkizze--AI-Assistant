import { prevUser } from "./context/UserContext";

const Api_Url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${import.meta.env.VITE_GEMINI_API_KEY}`;

export async function generateResponse() {
  let parts = [];

  if (prevUser.prompt) {
    parts.push({ text: prevUser.prompt });
  }

  if (prevUser.data) {
    parts.push({
      inline_data: {
        mime_type: prevUser.mime_type,
        data: prevUser.data,
      },
    });
  }

  const requestOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: parts,
        },
      ],
    }),
  };

  try {
    const response = await fetch(Api_Url, requestOptions);
    const data = await response.json();

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error("No text content returned from Gemini.");
    }

    const cleanText = rawText.replace(/\*\*(.*?)\*\*/g, "$1").trim();
    return cleanText;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I couldn't process your request.";
  }
}
