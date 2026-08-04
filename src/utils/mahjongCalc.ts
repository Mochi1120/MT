import { MahjongRule, PlayerGameScore } from '../types';

/**
 * Calculates Oka and Uma to derive net points (pt) for each player.
 * Example for M-League Rule:
 * Starting: 25,000, Return: 30,000
 * Total Oka = (30,000 - 25,000) * 4 = 20,000 pts = 20.0 pt.
 * 1st place gets Oka (+20pt) plus 1st Uma (+30pt) = +50pt total bonus.
 * 2nd gets Uma (+10pt).
 * 3rd gets Uma (-10pt).
 * 4th gets Uma (-30pt).
 * Formula for raw diff: (rawScore - returnScore) / 1000.
 */
export function calculateMatchPoints(
  rawScores: { playerId: string; playerName: string; rawScore: number; seat?: 'east' | 'south' | 'west' | 'north' }[],
  rule: MahjongRule
): PlayerGameScore[] {
  const is4P = rule.mode === '4p';
  const count = is4P ? 4 : 3;

  // Calculate Oka in pt (e.g. (30000 - 25000) * 4 / 1000 = 20.0 pt)
  const okaTotalPt = ((rule.returnScore - rule.startingScore) * count) / 1000;

  // Placement base bonuses array for positions 0, 1, 2, ...
  const baseBonuses = Array.from({ length: count }, (_, i) => {
    let bonus = rule.uma[i] || 0;
    if (i === 0) {
      bonus += okaTotalPt;
    }
    return bonus;
  });

  // Sort rawScores descending (keep original order for identical scores)
  const sortedRawScores = [...rawScores].map((item, originalIndex) => ({
    ...item,
    originalIndex,
  }));

  sortedRawScores.sort((a, b) => {
    if (b.rawScore !== a.rawScore) {
      return b.rawScore - a.rawScore;
    }
    return a.originalIndex - b.originalIndex;
  });

  // Group players by rawScore to handle ties and split placement bonuses
  const scoreGroups: { rawScore: number; players: typeof sortedRawScores; startIndex: number }[] = [];

  for (let i = 0; i < sortedRawScores.length; i++) {
    if (i === 0 || sortedRawScores[i].rawScore !== sortedRawScores[i - 1].rawScore) {
      scoreGroups.push({
        rawScore: sortedRawScores[i].rawScore,
        players: [sortedRawScores[i]],
        startIndex: i,
      });
    } else {
      scoreGroups[scoreGroups.length - 1].players.push(sortedRawScores[i]);
    }
  }

  // Map each player ID to their calculated result
  const playerResultMap = new Map<string, PlayerGameScore>();

  scoreGroups.forEach((group) => {
    const tiedCount = group.players.length;
    const startIndex = group.startIndex; // 0-indexed position
    const displayRank = startIndex + 1;

    // Sum placement bonuses for all positions covered by this group
    let groupBonusSum = 0;
    for (let pos = startIndex; pos < startIndex + tiedCount; pos++) {
      groupBonusSum += baseBonuses[pos] || 0;
    }

    const splitBonus = groupBonusSum / tiedCount;

    group.players.forEach((player) => {
      const basePt = (player.rawScore - rule.returnScore) / 1000;
      let finalPt = basePt + splitBonus;

      // Decimal rounding mode
      if (rule.decimalMode === 'round') {
        finalPt = Math.round(finalPt);
      } else if (rule.decimalMode === 'floor') {
        finalPt = Math.floor(finalPt);
      } else {
        // Decimal valid: keep 1 decimal place
        finalPt = Math.round(finalPt * 10) / 10;
      }

      playerResultMap.set(player.playerId, {
        playerId: player.playerId,
        playerName: player.playerName,
        rawScore: player.rawScore,
        point: finalPt,
        rank: displayRank,
        seat: player.seat,
      });
    });
  });

  // Preserve original order of input rawScores array
  return rawScores.map((p) => playerResultMap.get(p.playerId)!);
}

/**
 * Validates if the total score matches expected total sum.
 * e.g. 4x 25,000 = 100,000 for 4P, 3x 35,000 = 105,000 for 3P.
 */
export function validateTotalScore(scores: number[], rule: MahjongRule): boolean {
  const count = rule.mode === '4p' ? 4 : 3;
  const expectedTotal = rule.startingScore * count;
  const currentTotal = scores.reduce((a, b) => a + b, 0);
  return currentTotal === expectedTotal;
}
