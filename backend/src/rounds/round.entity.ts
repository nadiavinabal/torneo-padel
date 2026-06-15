import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { Tournament } from '../tournaments/tournament.entity';
import { Match } from '../matches/match.entity';

export enum RoundStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  FINISHED = 'finished',
}

@Entity('rounds')
export class Round {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Tournament, (t) => t.rounds, { onDelete: 'CASCADE' })
  tournament: Tournament;

  @Column()
  tournamentId: string;

  @Column({ type: 'int' })
  roundNumber: number;

  @Column({ type: 'enum', enum: RoundStatus, default: RoundStatus.PENDING })
  status: RoundStatus;

  @Column({ type: 'simple-array', nullable: true })
  restingPlayerIds: string[];

  @OneToMany(() => Match, (m) => m.round)
  matches: Match[];

  // Populated on load, not persisted
  restingPlayers?: { id: string; name: string; avatar: string }[];
}
