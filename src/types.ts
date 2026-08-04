export type GameMode = '4p' | '3p'; // 四人麻將 | 三人麻將

export interface Player {
  id: string;
  name: string;
  matchCount: number;
  createdAt: string;
  hidden?: boolean;
  avatar?: string;
}

export interface MahjongRule {
  id: string;
  name: string;
  mode: GameMode;
  startingScore: number; // 持ち点 (e.g. 25000)
  returnScore: number;   // 返し点 (e.g. 30000)
  uma: [number, number, number, number] | [number, number, number]; // 順位點 (pt)
  umaMode: 'fixed' | 'floating'; // 固定順位點 | 浮動
  decimalMode: 'valid' | 'round' | 'floor'; // 小數點有效 | 四捨五入 | 切捨
  tieBreakRule: 'east' | 'split'; // 上家為上位 | 同順位分配
  hasChip: boolean;
  chipPt: number;
  description?: string;
  isPreset?: boolean;
}

export interface PlayerGameScore {
  playerId: string;
  playerName: string;
  rawScore: number;  // 終局點數 (e.g. 35000)
  point: number;     // 計算後的 pt (e.g. +35.0)
  rank: number;      // 順位 1, 2, 3, 4
  seat?: 'east' | 'south' | 'west' | 'north'; // 東 南 西 北
}

export interface MatchRecord {
  id: string;
  date: string; // YYYY-MM-DD
  time?: string;
  mode: GameMode;
  ruleId: string;
  ruleName: string;
  scores: PlayerGameScore[];
  note?: string;
}

export interface League {
  id: string;
  name: string;
  type: 'individual' | 'team'; // 個人戰 | 團隊戰
  mode: GameMode;
  ruleId: string;
  ruleName: string;
  participantCount: number;
  description?: string;
  createdAt: string;
  playerIds: string[];
}

export interface MahjongParlor {
  id: string;
  name: string;
  city: string;
  address: string;
  rating: number;
  beginnerFriendlyScore: number; // 1-5
  tags: string[]; // e.g. "全自動麻將桌", "禁菸", "教學服務", "M聯賽規則"
  priceInfo: string;
  imageUrl?: string;
}

export interface MilestoneReward {
  id: string;
  title: string;
  reqGames: number;
  unlocked: boolean;
  rewardName: string;
  rewardType: 'badge' | 'avatar_frame' | 'parlor_coupon';
  description: string;
}
