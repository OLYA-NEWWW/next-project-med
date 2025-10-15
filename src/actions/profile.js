'use server'

import { db } from "@/lib/db";
import { getServerSession } from "@/lib/auth";

export async function updateProfile(data) {
  const session = await getServerSession();
  
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  try {
    return await db.user.update({
      where: { id: session.user.id },
      data: {
        name: data.name,
        phone: data.phone,
        bio: data.bio,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
      },
      include: {
        doctor: true,
        patient: true
      }
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    throw new Error('Failed to update profile');
  }
}

export async function getProfileData() {
  const session = await getServerSession();
  
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  try {
    return await db.user.findUnique({
      where: { id: session.user.id },
      include: {
        doctor: true,
        patient: true
      }
    });
  } catch (error) {
    console.error('Error fetching profile data:', error);
    throw new Error('Failed to fetch profile data');
  }
}