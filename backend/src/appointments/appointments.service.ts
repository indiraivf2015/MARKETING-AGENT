import { BadRequestException, Inject, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { BOOKING } from "../connectors/connectors.module";
import { BookingAdapter } from "../connectors/booking";
import { CreateAppointmentDto, UpdateAppointmentDto } from "./dto/appointment.dto";

@Injectable()
export class AppointmentsService {
  private readonly log = new Logger(AppointmentsService.name);

  constructor(
    private prisma: PrismaService,
    @Inject(BOOKING) private booking: BookingAdapter,
  ) {}

  async list(params: { status?: string; upcoming?: boolean }) {
    const where: any = {};
    if (params.status) where.status = params.status;
    if (params.upcoming) where.scheduledAt = { gte: new Date() };

    const appointments = await this.prisma.appointment.findMany({
      where,
      include: {
        lead: { select: { id: true, fullName: true, phoneE164: true, city: true } },
        centre: { select: { id: true, name: true, city: true } },
        doctor: { select: { id: true, name: true } },
      },
      orderBy: { scheduledAt: "asc" },
      take: 100,
    });
    return { appointments };
  }

  async get(id: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: { lead: true, centre: true, doctor: true },
    });
    if (!appointment) throw new NotFoundException({ error: "not_found" });
    return { appointment };
  }

  async create(dto: CreateAppointmentDto) {
    const [lead, centre, doctor] = await Promise.all([
      this.prisma.lead.findUnique({ where: { id: dto.leadId } }),
      this.prisma.centre.findUnique({ where: { id: dto.centreId } }),
      this.prisma.doctor.findUnique({ where: { id: dto.doctorId } }),
    ]);
    if (!lead || !centre || !doctor) {
      throw new BadRequestException({ error: "invalid_references" });
    }

    const bookingResult = await this.booking.bookSlot({
      centreCalendarId: centre.googleCalendarId || centre.id,
      doctorCalendarId: doctor.googleCalendarId || doctor.id,
      patientName: lead.fullName,
      patientPhone: lead.phoneE164,
      patientEmail: lead.email || undefined,
      startTime: new Date(dto.scheduledAt),
      durationMin: 45,
      notes: dto.notes,
    });

    const appointment = await this.prisma.appointment.create({
      data: {
        leadId: dto.leadId,
        centreId: dto.centreId,
        doctorId: dto.doctorId,
        scheduledAt: new Date(dto.scheduledAt),
        consultationType: (dto.consultationType || "initial") as any,
        notes: dto.notes,
        externalEventId: bookingResult.eventId,
        status: "BOOKED",
      },
      include: { lead: true, centre: true, doctor: true },
    });

    await this.prisma.lead.update({ where: { id: dto.leadId }, data: { state_: "APPOINTMENT_BOOKED" } });

    this.log.log(`appointment.created id=${appointment.id} dryRun=${bookingResult.dryRun}`);
    return { appointment, dryRun: bookingResult.dryRun };
  }

  async update(id: string, dto: UpdateAppointmentDto) {
    const data: any = { ...dto };
    if (dto.scheduledAt) data.scheduledAt = new Date(dto.scheduledAt);
    if (dto.status === "CONFIRMED") data.confirmedAt = new Date();
    if (dto.status === "ATTENDED") data.attendedAt = new Date();

    const appointment = await this.prisma.appointment.update({ where: { id }, data });

    if (dto.status) {
      const leadState = {
        CONFIRMED: "CONFIRMED",
        ATTENDED: "ATTENDED",
        NO_SHOW: "NO_SHOW",
        CANCELLED: "LOST",
      }[dto.status as string];
      if (leadState) {
        await this.prisma.lead.update({ where: { id: appointment.leadId }, data: { state_: leadState as any } });
      }
    }

    return { appointment };
  }
}
