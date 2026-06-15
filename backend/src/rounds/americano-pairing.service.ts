import { Injectable } from '@nestjs/common';

export interface MatchConfig {
  courtNumber: number;
  team1Player1Id: string;
  team1Player2Id: string;
  team2Player1Id: string;
  team2Player2Id: string;
}

export interface RoundSchedule {
  matches: MatchConfig[];
  restingPlayerIds: string[];
}

/**
 * Generates an Americano schedule supporting any number of players >= 4.
 *
 * When players > courts*4, a fair rest rotation is applied each round:
 *   - restPerRound = N - courts*4 players sit out
 *   - Active players are paired using the circle-method
 *   - Rest slots rotate so every player sits out roughly the same number of times
 */
@Injectable()
export class AmericanoPairingService {
  private circleMethod(playerIds: string[]): MatchConfig[][] {
    const n = playerIds.length;
    const indices = Array.from({ length: n }, (_, i) => i);
    const rounds: MatchConfig[][] = [];

    for (let r = 0; r < n - 1; r++) {
      const rest = indices.slice(1);
      const rotated = [...rest.slice(r), ...rest.slice(0, r)];
      const arrangement = [0, ...rotated];
      const top = arrangement.slice(0, n / 2);
      const bottom = arrangement.slice(n / 2).reverse();

      const matches: MatchConfig[] = [];
      for (let c = 0; c < n / 4; c++) {
        matches.push({
          courtNumber: c + 1,
          team1Player1Id: playerIds[top[c * 2]],
          team1Player2Id: playerIds[bottom[c * 2]],
          team2Player1Id: playerIds[top[c * 2 + 1]],
          team2Player2Id: playerIds[bottom[c * 2 + 1]],
        });
      }
      rounds.push(matches);
    }

    return rounds;
  }

  generateSchedule(playerIds: string[], courtsCount: number): RoundSchedule[] {
    const N = playerIds.length;
    // How many players actively play each round (multiple of 4, capped by courts)
    const slotsPerRound = Math.min(Math.floor(N / 4) * 4, courtsCount * 4);
    const restPerRound = N - slotsPerRound;

    // Standard case: everyone plays, no byes
    if (restPerRound === 0) {
      return this.circleMethod(playerIds).map((matches) => ({
        matches,
        restingPlayerIds: [],
      }));
    }

    // Base schedule for the active slot count (slotsPerRound players, all positions)
    const baseIds = Array.from({ length: slotsPerRound }, (_, i) => String(i));
    const baseSchedule = this.circleMethod(baseIds); // slotsPerRound-1 configurations

    const numRounds = N - 1;
    const result: RoundSchedule[] = [];

    for (let r = 0; r < numRounds; r++) {
      // Determine resting players for this round via circular rotation
      const restingIndices = new Set<number>();
      for (let i = 0; i < restPerRound; i++) {
        restingIndices.add((r * restPerRound + i) % N);
      }

      const restingPlayerIds = [...restingIndices].map((i) => playerIds[i]);
      const activePlayers = playerIds.filter((_, i) => !restingIndices.has(i));

      // Pick which base configuration to use (cycle through all available)
      const baseRound = baseSchedule[r % (slotsPerRound - 1)];

      const matches = baseRound.map((m) => ({
        courtNumber: m.courtNumber,
        team1Player1Id: activePlayers[parseInt(m.team1Player1Id)],
        team1Player2Id: activePlayers[parseInt(m.team1Player2Id)],
        team2Player1Id: activePlayers[parseInt(m.team2Player1Id)],
        team2Player2Id: activePlayers[parseInt(m.team2Player2Id)],
      }));

      result.push({ matches, restingPlayerIds });
    }

    return result;
  }
}
