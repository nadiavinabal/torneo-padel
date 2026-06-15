import { Controller, Get, Param } from '@nestjs/common';
import { RankingsService } from './rankings.service';

// Public endpoint — no JWT required so the live view works without auth
@Controller('rankings')
export class RankingsController {
  constructor(private readonly rankingsService: RankingsService) {}

  @Get('tournament/:tournamentId')
  getRanking(@Param('tournamentId') tournamentId: string) {
    return this.rankingsService.getRanking(tournamentId);
  }
}
