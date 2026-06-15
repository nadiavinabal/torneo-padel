import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Round } from './round.entity';
import { Match } from '../matches/match.entity';
import { User } from '../users/user.entity';
import { RoundsService } from './rounds.service';
import { RoundsController } from './rounds.controller';
import { AmericanoPairingService } from './americano-pairing.service';

@Module({
  imports: [TypeOrmModule.forFeature([Round, Match, User])],
  providers: [RoundsService, AmericanoPairingService],
  controllers: [RoundsController],
  exports: [RoundsService],
})
export class RoundsModule {}
