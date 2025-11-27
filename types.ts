export enum ScriptTone {
  PROFESSIONAL = 'Professional & Informative / 专业严谨',
  FUNNY = 'Humorous & Witty / 幽默风趣',
  EMOTIONAL = 'Emotional & Touching / 情感共鸣',
  HIGH_ENERGY = 'High Energy & Hype / 激情亢奋',
  CONTROVERSIAL = 'Debate & Opinion / 观点犀利'
}

export enum Platform {
  TIKTOK = 'TikTok / Douyin (抖音)',
  YOUTUBE_SHORTS = 'YouTube Shorts',
  INSTAGRAM_REELS = 'Instagram Reels / 小红书'
}

export interface ScriptAnalysisResult {
  visualSummary: string;
  hook: string;
  body: string;
  callToAction: string;
  viralTips: string[];
}

export interface VideoFile {
  file: File;
  previewUrl: string;
  base64Data?: string;
}