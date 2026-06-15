import { Controller, Patch, Param, Body, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MatchesService } from './matches.service';
import type { UpdateScoreDto } from './matches.service';

@Controller('matches')
@UseGuards(JwtAuthGuard)
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Patch(':id/score')
  updateScore(@Param('id') id: string, @Body() dto: UpdateScoreDto, @Req() req: any) {
    return this.matchesService.updateScore(id, req.user.id, dto);
  }
}
