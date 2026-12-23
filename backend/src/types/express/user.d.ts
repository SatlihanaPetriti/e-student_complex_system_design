import { UserEntity } from '../../users/Entity/user.entity.js';

declare global {
    namespace Express {
        interface Request {
            user?: UserEntity;
        }
    }
}
export {};
