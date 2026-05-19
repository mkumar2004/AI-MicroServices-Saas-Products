import Groq   from "groq-sdk"
import dotenv from "dotenv"
import { resolveVariables } from "../resolver"

dotenv.config()

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const MODELS: Record<string, string> = {
  "llama-3.3-70b-versatile": "llama-3.3-70b-versatile",
  "mixtral-8x7b-32768":      "mixtral-8x7b-32768",
  "llama-3.1-8b-instant":    "llama-3.1-8b-instant",
  "gemini-1.5-flash":        "llama-3.3-70b-versatile", // fallback to groq
  "gemini-2.0-flash":        "llama-3.3-70b-versatile", // fallback to groq
  default:                   "llama-3.3-70b-versatile",
}

export const executeAINode = async (
  nodeData: any,
  context:  Record<string, any>
): Promise<Record<string, any>> => {

  const nodeType  = nodeData.nodeType as string
  const model     = MODELS[nodeData.model] || MODELS.default
  const outputVar = nodeData.outputVar || "ai_result"

  // Resolve variables in prompt
  const prompt = resolveVariables(nodeData.prompt || "", context)

  let systemPrompt = "You are a helpful AI assistant."
  let userPrompt   = prompt

  // ─── Node type specific prompts ───────────
  switch (nodeType) {
    case "ai_classify":
      systemPrompt = `Classify the input into one of these categories: ${nodeData.categories || "positive, negative, neutral"}.
Respond with ONLY the category name, nothing else.`
      break

    case "ai_extract":
      systemPrompt = `Extract the following fields from the input: ${nodeData.fields || "name, email, phone"}.
Respond with ONLY a JSON object, no explanation.
Example: {"name": "John", "email": "john@example.com"}`
      break

    case "ai_summarize":
      systemPrompt = `Summarize the following text concisely in ${nodeData.maxWords || 100} words or less.`
      break

    case "ai_translate":
      systemPrompt = `Translate the following text to ${nodeData.targetLanguage || "Spanish"}.
Respond with ONLY the translation, nothing else.`
      break

    case "ai_sentiment":
      systemPrompt = `Analyze the sentiment of the following text.
Respond with ONLY a JSON object: {"sentiment": "positive|negative|neutral", "score": 0.0-1.0, "reason": "brief reason"}`
      break

    case "ai_text":
    default:
      systemPrompt = nodeData.systemPrompt || "You are a helpful AI assistant. Be concise and professional."
      break
  }

  try {
    const completion = await groq.chat.completions.create({
      model,
      messages: [
        { role: "system",  content: systemPrompt },
        { role: "user",    content: userPrompt   },
      ],
      max_tokens:  nodeData.maxTokens  || 1024,
      temperature: nodeData.temperature || 0.7,
    })

    const rawResult = completion.choices[0]?.message?.content || ""

    // Try to parse JSON for extract/sentiment/classify
    let parsedResult: any = rawResult
    if (["ai_extract", "ai_sentiment"].includes(nodeType)) {
      try {
        const cleaned = rawResult
          .replace(/```json/g, "")
          .replace(/```/g, "")
          .trim()
        parsedResult = JSON.parse(cleaned)
      } catch {
        parsedResult = rawResult
      }
    }

    return {
      [outputVar]: parsedResult,
      [`${outputVar}_raw`]: rawResult,
      _lastNode: nodeData.label,
    }
  } catch (error: any) {
    throw new Error(`AI node failed: ${error.message}`)
  }
}