import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum UserRole {
    STUDENT = 'student',
    SECRETARY = 'secretary',
}

@Entity('users')
export class UserEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 80 })
    name: string;

    @Column({ type: 'varchar', length: 80 })
    lastname: string;

    @Column({ type: 'varchar', length: 120, unique: true })
    email: string;

    @Column({ type: 'varchar', length: 100 })
    password: string;

    @Column({ type: 'varchar', length: 20, default: UserRole.STUDENT })
    role: UserRole;

    @CreateDateColumn()
    created_at: Date;
}

export type PublicUser = Omit<UserEntity, 'password'>;

export const toPublicUser = (user: UserEntity): PublicUser => {
    const { password: _password, ...publicUser } = user;
    return publicUser;
};
