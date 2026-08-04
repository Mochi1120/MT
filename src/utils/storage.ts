import {
  Player,
  MahjongRule,
  MatchRecord,
  League,
  MahjongParlor,
  MilestoneReward,
} from '../types';
import {
  INITIAL_PLAYERS,
  INITIAL_RULES,
  INITIAL_MATCHES,
  INITIAL_LEAGUES,
  INITIAL_PARLORS,
  INITIAL_MILESTONES,
} from '../data/initialData';

const KEYS = {
  PLAYERS: 'mt_players_v1',
  RULES: 'mt_rules_v1',
  MATCHES: 'mt_matches_v1',
  LEAGUES: 'mt_leagues_v1',
  PARLORS: 'mt_parlors_v1',
  MILESTONES: 'mt_milestones_v1',
};

const LEGACY_KEYS = {
  PLAYERS: 'janreco_players_v1',
  RULES: 'janreco_rules_v1',
  MATCHES: 'janreco_matches_v1',
  LEAGUES: 'janreco_leagues_v1',
  PARLORS: 'janreco_parlors_v1',
  MILESTONES: 'janreco_milestones_v1',
};

export function getStoredPlayers(): Player[] {
  try {
    const item = localStorage.getItem(KEYS.PLAYERS) || localStorage.getItem(LEGACY_KEYS.PLAYERS);
    return item ? JSON.parse(item) : INITIAL_PLAYERS;
  } catch {
    return INITIAL_PLAYERS;
  }
}

export function saveStoredPlayers(players: Player[]) {
  localStorage.setItem(KEYS.PLAYERS, JSON.stringify(players));
}

export function getStoredRules(): MahjongRule[] {
  try {
    const item = localStorage.getItem(KEYS.RULES) || localStorage.getItem(LEGACY_KEYS.RULES);
    return item ? JSON.parse(item) : INITIAL_RULES;
  } catch {
    return INITIAL_RULES;
  }
}

export function saveStoredRules(rules: MahjongRule[]) {
  localStorage.setItem(KEYS.RULES, JSON.stringify(rules));
}

export function getStoredMatches(): MatchRecord[] {
  try {
    const item = localStorage.getItem(KEYS.MATCHES) || localStorage.getItem(LEGACY_KEYS.MATCHES);
    return item ? JSON.parse(item) : INITIAL_MATCHES;
  } catch {
    return INITIAL_MATCHES;
  }
}

export function saveStoredMatches(matches: MatchRecord[]) {
  localStorage.setItem(KEYS.MATCHES, JSON.stringify(matches));
}

export function getStoredLeagues(): League[] {
  try {
    const item = localStorage.getItem(KEYS.LEAGUES) || localStorage.getItem(LEGACY_KEYS.LEAGUES);
    return item ? JSON.parse(item) : INITIAL_LEAGUES;
  } catch {
    return INITIAL_LEAGUES;
  }
}

export function saveStoredLeagues(leagues: League[]) {
  localStorage.setItem(KEYS.LEAGUES, JSON.stringify(leagues));
}

export function getStoredParlors(): MahjongParlor[] {
  try {
    const item = localStorage.getItem(KEYS.PARLORS) || localStorage.getItem(LEGACY_KEYS.PARLORS);
    return item ? JSON.parse(item) : INITIAL_PARLORS;
  } catch {
    return INITIAL_PARLORS;
  }
}

export function getStoredMilestones(): MilestoneReward[] {
  try {
    const item = localStorage.getItem(KEYS.MILESTONES) || localStorage.getItem(LEGACY_KEYS.MILESTONES);
    return item ? JSON.parse(item) : INITIAL_MILESTONES;
  } catch {
    return INITIAL_MILESTONES;
  }
}

export function saveStoredMilestones(milestones: MilestoneReward[]) {
  localStorage.setItem(KEYS.MILESTONES, JSON.stringify(milestones));
}
