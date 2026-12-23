import { IsEnum, IsOptional } from 'class-validator';
import { RequestStatus } from '../Entity/document-request.entity.js';

export class ListRequestsDto {
    @IsOptional()
    @IsEnum(RequestStatus)
    status?: RequestStatus;
}
