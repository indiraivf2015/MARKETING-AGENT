import { IsDateString, IsEnum, IsOptional, IsString } from "class-validator";

export enum ConsultationType {
  initial = "initial",
  telehealth = "telehealth",
  follow_up = "follow_up",
}

export class CreateAppointmentDto {
  @IsString() leadId: string;
  @IsString() centreId: string;
  @IsString() doctorId: string;
  @IsDateString() scheduledAt: string;
  @IsOptional() @IsEnum(ConsultationType) consultationType?: ConsultationType;
  @IsOptional() @IsString() notes?: string;
}

export enum AppointmentStatus {
  PROPOSED = "PROPOSED", BOOKED = "BOOKED", CONFIRMED = "CONFIRMED",
  ATTENDED = "ATTENDED", NO_SHOW = "NO_SHOW", RESCHEDULED = "RESCHEDULED", CANCELLED = "CANCELLED",
}

export class UpdateAppointmentDto {
  @IsOptional() @IsEnum(AppointmentStatus) status?: AppointmentStatus;
  @IsOptional() @IsDateString() scheduledAt?: string;
  @IsOptional() @IsString() notes?: string;
}
