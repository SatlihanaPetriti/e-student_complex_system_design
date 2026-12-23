import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class ApproveRequestDto {
    // Versioni qe sekretaria sheh ne ekran.
    @IsInt()
    @Min(0)
    version: number;
}

export class RejectRequestDto {
    @IsInt()
    @Min(0)
    version: number;

    @IsNotEmpty()
    @IsString()
    @MaxLength(500)
    reason: string;
}
