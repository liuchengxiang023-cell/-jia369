import { GoogleGenAI, Type } from "@google/genai";
import { ScriptTone, Platform } from '../types';

// Initialize the API client
// Note: We create a new instance in the function to ensure we capture the latest env var if needed,
// though standard practice is one instance.
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateScriptFromVideo = async (
  base64Video: string,
  mimeType: string,
  tone: ScriptTone,
  platform: Platform
): Promise<string> => {
  const ai = getAiClient();

  const prompt = `
    You are an expert social media scriptwriter and video analyst.
    
    Task:
    1. Analyze the provided video content visually.
    2. Generate a viral "talking head" or voiceover script based on the video's content.
    3. The target platform is ${platform}.
    4. The desired tone is ${tone}.
    5. **CRITICAL REQUIREMENT**: The output must be BILINGUAL (Chinese and English).
    
    Output Requirements:
    Return the response in a structured Markdown format. For EVERY section below, provide the content in **Chinese** first, followed immediately by the **English** translation.
    
    ## 👁️ Visual Analysis / 视觉分析
    (Briefly describe what is happening in the video and key visual hooks. / 简要描述视频内容和视觉钩子。)
    
    ## 🎣 The Hook / 黄金开头 (0-3 Seconds)
    (A catchy opening line to stop the scroll. / 吸引人的开场白，前3秒。)
    
    ## 📝 The Script / 口播脚本 (Body)
    (The main content, timed for roughly 15-45 seconds of speech. Include [Visual Cues] in brackets. / 主要内容，时长约15-45秒。在括号中包含[视觉提示]。)
    
    ## 📣 Call to Action / 互动引导 (CTA)
    (Strong instruction for the viewer to like, comment, or share. / 强有力的互动引导。)
    
    ## 🚀 Viral Tips / 爆款建议
    (3 bullet points on how to edit or caption this specific video for maximum reach. / 3条关于剪辑或字幕的建议，以获得最大流量。)
    
    Make the script engaging, natural, and optimized for high retention.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Video,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        temperature: 0.7,
      },
    });

    return response.text || "Failed to generate script. / 生成脚本失败。";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to analyze video. Please try again.");
  }
};