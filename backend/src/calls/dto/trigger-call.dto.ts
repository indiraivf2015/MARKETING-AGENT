import { IsEnum, IsOptional, IsString } from "class-validator";

export class TriggerCallDto {
  @IsString()
  leadId: string;

  @IsOptional()
  @IsEnum(["hi", "en"])
  language?: "hi" | "en";
}
