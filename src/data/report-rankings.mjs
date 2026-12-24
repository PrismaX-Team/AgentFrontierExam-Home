// AFE v1.0, overall performance table. Ranks cover every task, with missing scores
// ranked last. Means include rule-assigned zeros and omit unscored sessions.
const round = (rank, top, bottom, score) => ({rank, top, bottom, score});

export const reportRankings = {
  GPT:      {name:'GPT-6.2 Sol',         harness:'Codex',         first:round(2.18, 26, 3, 19.48), second:round(3.12, 17, 6, 22.30)},
  Gemini:   {name:'Gemini 4 Neon',      harness:'Antigravity',   first:round(2.59, 22, 1, 15.97), second:round(3.24, 16, 7, 22.88)},
  Claude:   {name:'Claude Opus 5.5',    harness:'Claude Code',   first:round(4.07, 3, 5, 10.60), second:round(4.53, 4, 13, 16.88)},
  MiniMax:  {name:'MiniMax M4',         harness:'MiniMax Code',  first:round(4.53, 4, 12, 9.63), second:round(4.91, 6, 15, 17.17)},
  Qwen:     {name:'Qwen4 Max',          harness:'Qwen Code',     first:round(4.72, 3, 10, 9.93), second:round(3.69, 10, 6, 21.24)},
  DeepSeek: {name:'DeepSeek V4.1 Flash', harness:'DeepSeek CLI',  first:round(4.88, 2, 13, 10.13), second:round(4.78, 5, 13, 16.16)},
  Kimi:     {name:'Kimi K3.1 Pro',      harness:'Kimi Code',     first:round(5.03, 2, 16, 10.09), second:round(3.74, 10, 5, 22.55)},
};
