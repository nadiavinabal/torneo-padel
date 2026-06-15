import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TournamentsService } from './tournaments.service';
import type { CreateTournamentDto } from './tournaments.service';

@Controller('tournaments')
@UseGuards(JwtAuthGuard)
export class TournamentsController {
  constructor(private readonly tournamentsService: TournamentsService) {}

  @Post()
  create(@Body() dto: CreateTournamentDto, @Req() req: any) {
    return this.tournamentsService.create(dto, req.user.id);
  }

  @Get()
  findAll() {
    return this.tournamentsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tournamentsService.findOne(id);
  }

  @Post(':id/players')
  addPlayer(@Param('id') id: string, @Req() req: any) {
    return this.tournamentsService.addPlayer(id, req.user.id);
  }

  @Delete(':id/players/:userId')
  removePlayer(@Param('id') id: string, @Param('userId') userId: string) {
    return this.tournamentsService.removePlayer(id, userId);
  }

  @Post(':id/start')
  start(@Param('id') id: string) {
    return this.tournamentsService.start(id);
  }

  @Post(':id/finish')
  finish(@Param('id') id: string) {
    return this.tournamentsService.finish(id);
  }
}
