import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tournament, TournamentStatus } from './tournament.entity';
import { TournamentPlayer } from './tournament-player.entity';
import { RoundsService } from '../rounds/rounds.service';

export interface CreateTournamentDto {
  name: string;
  date: string;
  location?: string;
  minutesPerRound: number;
  courtsCount: number;
}

@Injectable()
export class TournamentsService {
  constructor(
    @InjectRepository(Tournament)
    private tournamentsRepo: Repository<Tournament>,
    @InjectRepository(TournamentPlayer)
    private playersRepo: Repository<TournamentPlayer>,
    private roundsService: RoundsService,
  ) {}

  async create(dto: CreateTournamentDto, userId: string): Promise<Tournament> {
    const tournament = this.tournamentsRepo.create({ ...dto, createdById: userId });
    return this.tournamentsRepo.save(tournament);
  }

  async findAll(): Promise<Tournament[]> {
    return this.tournamentsRepo.find({
      order: { date: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Tournament> {
    const t = await this.tournamentsRepo.findOne({
      where: { id },
      relations: { players: { user: true }, rounds: { matches: true } },
    });
    if (!t) throw new NotFoundException('Tournament not found');
    return t;
  }

  async addPlayer(tournamentId: string, userId: string): Promise<TournamentPlayer> {
    const tournament = await this.findOne(tournamentId);
    if (tournament.status !== TournamentStatus.DRAFT && tournament.status !== TournamentStatus.OPEN) {
      throw new BadRequestException('Cannot add players after tournament has started');
    }
    const existing = await this.playersRepo.findOne({ where: { tournamentId, userId } });
    if (existing) throw new BadRequestException('Player already registered');

    const tp = this.playersRepo.create({ tournamentId, userId });
    return this.playersRepo.save(tp);
  }

  async removePlayer(tournamentId: string, userId: string): Promise<void> {
    await this.playersRepo.delete({ tournamentId, userId });
  }

  async start(tournamentId: string): Promise<Tournament> {
    const tournament = await this.findOne(tournamentId);
    const playerCount = tournament.players.length;

    if (playerCount < 4) {
      throw new BadRequestException(
        `Se necesitan al menos 4 jugadores para iniciar. Actualmente: ${playerCount}`,
      );
    }

    tournament.status = TournamentStatus.IN_PROGRESS;
    await this.tournamentsRepo.save(tournament);

    const playerIds = tournament.players.map((p) => p.userId);
    await this.roundsService.generateRounds(tournamentId, playerIds, tournament.courtsCount);

    return this.findOne(tournamentId);
  }

  async finish(tournamentId: string): Promise<Tournament> {
    await this.tournamentsRepo.update(tournamentId, { status: TournamentStatus.FINISHED });
    return this.findOne(tournamentId);
  }
}
