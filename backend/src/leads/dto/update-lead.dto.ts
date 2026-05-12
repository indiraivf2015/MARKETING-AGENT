import { IsBoolean, IsEnum, IsInt, IsOptional, Max, Min } from "class-validator";

export enum LeadState {
  NEW = "NEW", ENRICHED = "ENRICHED", CALL_QUEUED = "CALL_QUEUED", CALLING = "CALLING",
  CALL_COMPLETED = "CALL_COMPLETED", QUALIFIED = "QUALIFIED", UNQUALIFIED = "UNQUALIFIED",
  CALLBACK_REQUESTED = "CALLBACK_REQUESTED", APPOINTMENT_BOOKED = "APPOINTMENT_BOOKED",
  CONFIRMED = "CONFIRMED", ATTENDED = "ATTENDED", NO_SHOW = "NO_SHOW",
  CONVERTED = "CONVERTED", NURTURE = "NURTURE", LOST = "LOST", DO_NOT_CONTACT = "DO_NOT_CONTACT",
}

export class UpdateLeadDto {
  @IsOptional() @IsEnum(LeadState) state_?: LeadState;
  @IsOptional() @IsInt() @Min(0) @Max(100) score?: number;
  @IsOptional() @IsBoolean() consentCall?: boolean;
  @IsOptional() @IsBoolean() consentWhatsapp?: boolean;
  @IsOptional() @IsBoolean() consentSms?: boolean;
  @IsOptional() @IsBoolean() consentEmail?: boolean;
}
