import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Round, RoundStatus } from './round.entity';
import { Match, MatchStatus } from '../matches/match.entity';
import { User } from '../users/user.entity';
import { AmericanoPairingService } from './americano-pairing.service';

@Injectable()
export class RoundsService {
  constructor(
    @InjectRepository(Round)
    private roundsRepo: Repository<Round>,
    @InjectRepository(Match)
    private matchesRepo: Repository<Match>,
    @InjectRepository(User)
    private usersRepo: Repository<User>,
    private pairingService: AmericanoPairingService,
  ) {}

  async generateRounds(
    tournamentId: string,
    playerIds: string[],
    courtsCount: number,
  ): Promise<void> {
    const schedule = this.pairingService.generateSchedule(playerIds, courtsCount);

    for (let i = 0; i < schedule.length; i++) {
      const { matches: matchConfigs, restingPlayerIds } = schedule[i];

      const round = (await this.roundsRepo.save(
        this.roundsRepo.create({
          tournamentId,
          roundNumber: i + 1,
          status: i === 0 ? RoundStatus.IN_PROGRESS : RoundStatus.PENDING,
          restingPlayerIds: restingPlayerIds.length ? restingPlayerIds : undefined,
        }),
      )) as Round;

      const matches = matchConfigs.map((m) =>
        this.matchesRepo.create({ ...m, roundId: round.id }),
      );
      await this.matchesRepo.save(matches);
    }
  }

  private async populateRestingPlayers(round: Round): Promise<Round> {
    const ids = round.restingPlayerIds?.filter(Boolean) ?? [];
    if (ids.length === 0) {
      round.restingPlayers = [];
      return round;
    }
    const users = await this.usersRepo.findBy({ id: In(ids) });
    round.restingPlayers = users.map((u) => ({
      id: u.id,
      name: u.name,
      avatar: u.avatar,
    }));
    return round;
  }

  async findByTournament(tournamentId: string): Promise<Round[]> {
    const rounds = await this.roundsRepo.find({
      where: { tournamentId },
      relations: { matches: { team1Player1: true, team1Player2: true, team2Player1: true, team2Player2: true } },
      order: { roundNumber: 'ASC' },
    });
    return Promise.all(rounds.map((r) => this.populateRestingPlayers(r)));
  }

  async findOne(id: string): Promise<Round> {
    const round = await this.roundsRepo.findOne({
      where: { id },
      relations: { matches: { team1Player1: true, team1Player2: true, team2Player1: true, team2Player2: true } },
    });
    if (!round) throw new NotFoundException('Round not found');
    return this.populateRestingPlayers(round);
  }

  async finishRound(roundId: string): Promise<Round> {
    const round = await this.findOne(roundId);
    const allFinished = round.matches.every((m) => m.status === MatchStatus.FINISHED);
    if (!allFinished) {
      throw new BadRequestException('All matches must have scores before finishing the round');
    }

    round.status = RoundStatus.FINISHED;
    await this.roundsRepo.save(round);

    // Activate the next round
    const next = await this.roundsRepo.findOne({
      where: { tournamentId: round.tournamentId, roundNumber: round.roundNumber + 1 },
    });
    if (next) {
      next.status = RoundStatus.IN_PROGRESS;
      await this.roundsRepo.save(next);
    }

    return this.findOne(roundId);
  }
}
