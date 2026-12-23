import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ErrorHandler } from '../ErrorHandler/ErrorHandler.js';
import { UserEntity } from './Entity/user.entity.js';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,
    ) {}

    public async findById(id: number): Promise<UserEntity | null> {
        try {
            return await this.userRepository.findOne({ where: { id } });
        } catch {
            throw new ErrorHandler('Failed to find user by id', HttpStatus.BAD_REQUEST);
        }
    }

    public async findByEmail(email: string): Promise<UserEntity | null> {
        try {
            return await this.userRepository.findOne({ where: { email } });
        } catch {
            throw new ErrorHandler('Failed to find user by email', HttpStatus.BAD_REQUEST);
        }
    }

    public async findByIds(ids: number[]): Promise<UserEntity[]> {
        if (ids.length === 0) return [];
        try {
            return await this.userRepository.find({ where: { id: In(ids) } });
        } catch {
            throw new ErrorHandler('Failed to find users', HttpStatus.BAD_REQUEST);
        }
    }

    public async count(): Promise<number> {
        return this.userRepository.count();
    }

    public async create(data: Partial<UserEntity>): Promise<UserEntity> {
        try {
            return await this.userRepository.save(this.userRepository.create(data));
        } catch {
            throw new ErrorHandler('Failed to create user', HttpStatus.BAD_REQUEST);
        }
    }
}
