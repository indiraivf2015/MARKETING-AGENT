import { IsEnum, IsObject, IsOptional, IsString } from "class-validator";

export enum MessageChannel {
  WHATSAPP = "WHATSAPP",
  SMS = "SMS",
  EMAIL = "EMAIL",
}

export class SendMessageDto {
  @IsString() leadId: string;
  @IsEnum(MessageChannel) channel: MessageChannel;
  @IsOptional() @IsString() templateName?: string;
  @IsString() body: string;
  @IsOptional() @IsString() subject?: string;
  @IsOptional() @IsString() languageCode?: string;
  @IsOptional() @IsString() dltTemplateId?: string;
  @IsOptional() @IsObject() variables?: Record<string, string>;
}
