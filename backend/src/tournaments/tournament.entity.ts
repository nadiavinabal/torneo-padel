import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { User } from '../users/user.entity';
import { TournamentPlayer } from './tournament-player.entity';
import { Round } from '../rounds/round.entity';

export enum TournamentStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  FINISHED = 'finished',
}

@Entity('tournaments')
export class Tournament {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'date' })
  date: string;

  @Column({ nullable: true })
  location: string;

  @Column({ type: 'enum', enum: TournamentStatus, default: TournamentStatus.DRAFT })
  status: TournamentStatus;

  @Column({ type: 'int', default: 20 })
  minutesPerRound: number;

  @Column({ type: 'int' })
  courtsCount: number;

  @ManyToOne(() => User)
  createdBy: User;

  @Column()
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => TournamentPlayer, (tp) => tp.tournament)
  players: TournamentPlayer[];

  @OneToMany(() => Round, (r) => r.tournament)
  rounds: Round[];
}
