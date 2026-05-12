import { IsOptional, IsString, MaxLength } from "class-validator";

export class RunResearchDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  query?: string;
}
