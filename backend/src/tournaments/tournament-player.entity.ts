import { Entity, PrimaryGeneratedColumn, ManyToOne, Column, CreateDateColumn } from 'typeorm';
import { Tournament } from './tournament.entity';
import { User } from '../users/user.entity';

@Entity('tournament_players')
export class TournamentPlayer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Tournament, (t) => t.players, { onDelete: 'CASCADE' })
  tournament: Tournament;

  @Column()
  tournamentId: string;

  @ManyToOne(() => User, { eager: false })
  user: User;

  @Column()
  userId: string;

  @CreateDateColumn()
  registeredAt: Date;
}
