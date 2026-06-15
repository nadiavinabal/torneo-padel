import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Match } from '../matches/match.entity';
import { TournamentPlayer } from '../tournaments/tournament-player.entity';
import { User } from '../users/user.entity';
import { RankingsService } from './rankings.service';
import { RankingsController } from './rankings.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Match, TournamentPlayer, User])],
  providers: [RankingsService],
  controllers: [RankingsController],
})
export class RankingsModule {}
