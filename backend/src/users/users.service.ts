import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

interface FindOrCreateDto {
  googleId: string;
  email: string;
  name: string;
  avatar?: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepo: Repository<User>,
  ) {}

  async findOrCreate(dto: FindOrCreateDto): Promise<User> {
    let user = await this.usersRepo.findOne({ where: { googleId: dto.googleId } });
    if (!user) {
      user = this.usersRepo.create(dto);
      await this.usersRepo.save(user);
    }
    return user;
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepo.findOne({ where: { id } });
  }
}
