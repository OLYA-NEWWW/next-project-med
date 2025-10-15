import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export const authOptions = {
  adapter: PrismaAdapter(db),
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) return null;

          const user = await db.user.findUnique({
            where: { email: credentials.email },
            include: {
              doctor: true,
              patient: true
            }
          });

          if (!user || !user.password) return null;

          const isValid = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isValid) return null;

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            phone: user.phone,
            bio: user.bio,
            dateOfBirth: user.dateOfBirth,
            image: user.image,
            doctor: user.doctor,
            patient: user.patient
          };
        } catch (error) {
          console.error("Authorization error:", error);
          return null;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.name = user.name;
        token.email = user.email;
        token.phone = user.phone;
        token.bio = user.bio;
        token.dateOfBirth = user.dateOfBirth;
        token.image = user.image;
        
        if (user.role === 'DOCTOR') {
          token.doctor = user.doctor;
        }
        
        if (user.role === 'PATIENT') {
          token.patient = user.patient;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.phone = token.phone;
        session.user.bio = token.bio;
        session.user.dateOfBirth = token.dateOfBirth;
        session.user.image = token.image;
        
        if (token.role === 'DOCTOR') {
          session.user.doctor = token.doctor;
        }
        
        if (token.role === 'PATIENT') {
          session.user.patient = token.patient;
        }
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
    error: "/login"
  }
};

export async function getDoctorsList() {
  try {
    return await db.doctor.findMany({
      include: {
        user: {
          select: {
            id: true,    
            name: true,
            image: true,
            bio: true,
            phone: true
          }
        }
      }
    });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    return [];
  }
}


export const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };

export const getServerSession = async () => {
  const { getServerSession: authGetServerSession } = await import("next-auth");
  return authGetServerSession(authOptions);
};