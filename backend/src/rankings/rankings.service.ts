import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match, MatchStatus } from '../matches/match.entity';
import { TournamentPlayer } from '../tournaments/tournament-player.entity';
import { User } from '../users/user.entity';

export interface PlayerRanking {
  userId: string;
  name: string;
  avatar: string;
  matchesPlayed: number;
  pointsFor: number;
  pointsAgainst: number;
  pointsDiff: number;
}

@Injectable()
export class RankingsService {
  constructor(
    @InjectRepository(Match)
    private matchesRepo: Repository<Match>,
    @InjectRepository(TournamentPlayer)
    private tournamentPlayersRepo: Repository<TournamentPlayer>,
    @InjectRepository(User)
    private usersRepo: Repository<User>,
  ) {}

  async getRanking(tournamentId: string): Promise<PlayerRanking[]> {
    const players = await this.tournamentPlayersRepo.find({
      where: { tournamentId },
      relations: { user: true },
    });

    const matches = await this.matchesRepo
      .createQueryBuilder('match')
      .innerJoin('match.round', 'round')
      .where('round.tournamentId = :tournamentId', { tournamentId })
      .andWhere('match.status = :status', { status: MatchStatus.FINISHED })
      .getMany();

    const stats: Record<string, PlayerRanking> = {};

    for (const tp of players) {
      stats[tp.userId] = {
        userId: tp.userId,
        name: tp.user.name,
        avatar: tp.user.avatar,
        matchesPlayed: 0,
        pointsFor: 0,
        pointsAgainst: 0,
        pointsDiff: 0,
      };
    }

    for (const match of matches) {
      const team1 = [match.team1Player1Id, match.team1Player2Id];
      const team2 = [match.team2Player1Id, match.team2Player2Id];

      for (const pid of team1) {
        if (stats[pid]) {
          stats[pid].matchesPlayed++;
          stats[pid].pointsFor += match.scoreTeam1 ?? 0;
          stats[pid].pointsAgainst += match.scoreTeam2 ?? 0;
        }
      }
      for (const pid of team2) {
        if (stats[pid]) {
          stats[pid].matchesPlayed++;
          stats[pid].pointsFor += match.scoreTeam2 ?? 0;
          stats[pid].pointsAgainst += match.scoreTeam1 ?? 0;
        }
      }
    }

    return Object.values(stats)
      .map((s) => ({ ...s, pointsDiff: s.pointsFor - s.pointsAgainst }))
      .sort((a, b) => b.pointsFor - a.pointsFor || b.pointsDiff - a.pointsDiff);
  }
}
