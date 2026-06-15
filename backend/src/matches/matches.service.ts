import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match, MatchStatus } from './match.entity';
import { Round } from '../rounds/round.entity';
import { Tournament } from '../tournaments/tournament.entity';

export interface UpdateScoreDto {
  scoreTeam1: number;
  scoreTeam2: number;
}

@Injectable()
export class MatchesService {
  constructor(
    @InjectRepository(Match)
    private matchesRepo: Repository<Match>,
    @InjectRepository(Round)
    private roundsRepo: Repository<Round>,
    @InjectRepository(Tournament)
    private tournamentsRepo: Repository<Tournament>,
  ) {}

  async updateScore(matchId: string, userId: string, dto: UpdateScoreDto): Promise<Match> {
    const match = await this.matchesRepo.findOne({ where: { id: matchId } });
    if (!match) throw new NotFoundException('Match not found');

    const round = await this.roundsRepo.findOne({ where: { id: match.roundId } });
    if (!round) throw new NotFoundException('Round not found');

    const tournament = await this.tournamentsRepo.findOne({ where: { id: round.tournamentId } });
    if (!tournament) throw new NotFoundException('Tournament not found');

    if (tournament.createdById !== userId) {
      throw new ForbiddenException('Solo el creador del torneo puede cargar resultados');
    }

    match.scoreTeam1 = dto.scoreTeam1;
    match.scoreTeam2 = dto.scoreTeam2;
    match.status = MatchStatus.FINISHED;
    return this.matchesRepo.save(match);
  }
}
