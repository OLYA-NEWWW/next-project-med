"use server";

import { db } from "@/lib/db";
import { getServerSession } from "@/lib/auth";

export async function createAppointment({ doctorId, date, time, comment = "" }) {
  try {
    console.log('Полученный doctorId:', doctorId);
    
    const doctor = await db.doctor.findUnique({
      where: { id: doctorId },
      select: { id: true, userId: true }
    });

    console.log('Найденный врач:', doctor);

    if (!doctor) {
      const allDoctors = await db.doctor.findMany();
      console.log('Все врачи в базе:', allDoctors);
      throw new Error(`Врач с ID ${doctorId} не найден в таблице Doctor`);
    }

    
    const session = await getServerSession();
    if (!session?.user || session.user.role !== 'PATIENT') {
      throw new Error("Требуется авторизация пациента");
    }

    
    let patient = await db.patient.findUnique({
      where: { userId: session.user.id }
    });

    if (!patient) {
      patient = await db.patient.create({
        data: { userId: session.user.id }
      });
    }

    
    const newAppointment = await db.appointment.create({
      data: {
        date: new Date(date),
        time: time.trim(),
        comment: comment.trim(),
        status: "pending",
        doctorId: doctor.id,
        patientId: patient.id
      },
      include: {
        doctor: {
          include: {
            user: {
              select: {
                name: true
              }
            }
          }
        },
        patient: {
          include: {
            user: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });

    console.log('Успешно создана запись:', newAppointment);
    return newAppointment;

  } catch (error) {
    console.error('Полная ошибка создания записи:', error);
    throw error;
  }
}

export const getDoctorAppointments = async (doctorId) => {
  try {
    const appointments = await db.appointment.findMany({
      where: { 
        doctorId 
      },
      include: {
        patient: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
                phone: true
              }
            }
          }
        }
      },
      orderBy: [
        { date: 'asc' },
        { time: 'asc' }
      ]
    });

    return appointments;

  } catch (error) {
    console.error('Ошибка загрузки записей:', error);
    throw error;
  }
};