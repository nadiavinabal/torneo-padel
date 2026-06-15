import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Round } from '../rounds/round.entity';
import { User } from '../users/user.entity';

export enum MatchStatus {
  PENDING = 'pending',
  FINISHED = 'finished',
}

@Entity('matches')
export class Match {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Round, (r) => r.matches, { onDelete: 'CASCADE' })
  round: Round;

  @Column()
  roundId: string;

  @Column({ type: 'int' })
  courtNumber: number;

  @ManyToOne(() => User, { eager: false })
  team1Player1: User;

  @Column()
  team1Player1Id: string;

  @ManyToOne(() => User, { eager: false })
  team1Player2: User;

  @Column()
  team1Player2Id: string;

  @ManyToOne(() => User, { eager: false })
  team2Player1: User;

  @Column()
  team2Player1Id: string;

  @ManyToOne(() => User, { eager: false })
  team2Player2: User;

  @Column()
  team2Player2Id: string;

  @Column({ type: 'int', nullable: true })
  scoreTeam1: number;

  @Column({ type: 'int', nullable: true })
  scoreTeam2: number;

  @Column({ type: 'enum', enum: MatchStatus, default: MatchStatus.PENDING })
  status: MatchStatus;
}
