import { IsBoolean, IsEmail, IsEnum, IsObject, IsOptional, IsString, Matches } from "class-validator";

export enum LeadSource {
  META_INSTAGRAM = "META_INSTAGRAM",
  META_FACEBOOK = "META_FACEBOOK",
  WEBSITE_FORM = "WEBSITE_FORM",
  GOOGLE_SEARCH = "GOOGLE_SEARCH",
  GOOGLE_DISPLAY = "GOOGLE_DISPLAY",
  WHATSAPP_INBOUND = "WHATSAPP_INBOUND",
  REFERRAL = "REFERRAL",
  WALK_IN = "WALK_IN",
}

export enum Language {
  hi = "hi", en = "en", ta = "ta", te = "te", bn = "bn", mr = "mr",
}

export class CreateLeadDto {
  @IsString() fullName: string;

  @Matches(/^\+\d{10,15}$/, { message: "Must be E.164 format like +919876543210" })
  phoneE164: string;

  @IsOptional() @IsEmail() email?: string;
  @IsString() city: string;
  @IsOptional() @IsString() state?: string;
  @IsOptional() @IsEnum(Language) preferredLanguage?: Language;
  @IsEnum(LeadSource) source: LeadSource;
  @IsOptional() @IsString() campaignId?: string;
  @IsOptional() @IsObject() formAnswers?: Record<string, string>;
  @IsOptional() @IsBoolean() consentCall?: boolean;
  @IsOptional() @IsBoolean() consentWhatsapp?: boolean;
  @IsOptional() @IsBoolean() consentSms?: boolean;
  @IsOptional() @IsBoolean() consentEmail?: boolean;
  @IsOptional() @IsString() utmSource?: string;
  @IsOptional() @IsString() utmMedium?: string;
  @IsOptional() @IsString() utmCampaign?: string;
}
