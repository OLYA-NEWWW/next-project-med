import { getServerSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Header from "@/components/Header";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getDoctorsList } from "@/lib/auth";
import { AppointmentModal } from "@/components/AppointmentModal";
import { getDoctorAppointments } from "@/actions/appointments";

export default async function Dashboard() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login");
  }

  const doctors = session.user.role === 'PATIENT' 
    ? await getDoctorsList()
    : [];

  console.log('Данные сессии:', {
    userId: session.user.id,
    role: session.user.role,
    doctorId: session.user.doctor?.id
  });
  
  if (doctors.length > 0) {
    console.log('Первый врач в списке:', {
      doctorId: doctors[0].id,
      userId: doctors[0].userId,
      name: doctors[0].user?.name
    });
  }

  return (
    <div className="min-h-screen bg-purple-100">
      <Header />
      <main className="container mx-auto p-4">
        <h1 className="text-3xl font-bold text-purple-900">
          Добро пожаловать, {session.user.name}!
        </h1>
        <p className="mt-2 text-lg text-purple-900">
          Ваша роль: {session.user.role === 'DOCTOR' ? 'Доктор' : 'Пациент'}
        </p>

        {session.user.role === 'PATIENT' ? (
          <PatientDashboard doctors={doctors} />
        ) : (
          <DoctorDashboard doctorId={session.user.doctor?.id} />
        )}
      </main>
    </div>
  );
}

async function PatientDashboard({ doctors }) {
  return (
    <div className="mt-8">
      <h2 className="text-2xl font-semibold mb-6 text-purple-900">
        Доступные врачи
      </h2>
      
      {doctors.length === 0 ? (
        <DoctorsSkeleton />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      )}
    </div>
  );
}

function DoctorsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {[...Array(3)].map((_, i) => (
        <Card key={i} className="p-4 border-purple-300">
          <div className="flex items-center space-x-4">
            <Skeleton className="h-12 w-12 rounded-full bg-purple-200" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[200px] bg-purple-200" />
              <Skeleton className="h-4 w-[150px] bg-purple-200" />
            </div>
          </div>
          <Skeleton className="h-20 w-full mt-4 bg-purple-200" />
        </Card>
      ))}
    </div>
  );
}

function DoctorCard({ doctor }) {
  return (
    <Card className="border-blue-200 hover:shadow-md transition-shadow">
      <CardHeader className="flex items-center space-x-4 pb-4">
        <Avatar className="h-14 w-14 border-2 bg-purple-200">
          <AvatarImage src={doctor.user?.image} />
          <AvatarFallback className="bg-blue-100 text-purple-900">
            {doctor.user?.name?.charAt(0) || 'Д'}
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="text-xl font-semibold text-purple-900">
            {doctor.user?.name}
          </h3>
          <p className="text-sm text-purple-800">
            {doctor.specialty || 'Терапевт'}
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-purple-800 mb-4">
          {doctor.user?.bio || 'Нет информации о себе'}
        </p>
        <AppointmentModal 
          doctorId={doctor.id}  
          doctorName={doctor.user?.name}
        />
      </CardContent>
    </Card>
  );
}

async function DoctorDashboard({ doctorId }) {
  if (!doctorId) {
    return (
      <div className="mt-8 p-6 bg-white rounded-lg border border-blue-200">
        <p className="text-red-500">Ошибка: не указан врач</p>
      </div>
    );
  }

  try {
    const appointments = await getDoctorAppointments(doctorId);

    return (
      <div className="mt-8 p-6 bg-white rounded-lg border border-purple-300">
        <h2 className="text-2xl font-semibold text-purple-900 mb-4">
          Ваши записи на прием
        </h2>
        {appointments.length === 0 ? (
          <p className="text-purple-700">У вас пока нет записей на прием.</p>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))}
          </div>
        )}
      </div>
    );
  } catch (error) {
    return (
      <div className="mt-8 p-6 bg-white rounded-lg border border-purple-300">
        <p className="text-red-500">
          Ошибка загрузки записей: {error.message}
        </p>
      </div>
    );
  }
}

function AppointmentCard({ appointment }) {
  return (
    <div className="p-4 border rounded-lg bg-white">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold">
            {appointment.patient?.user?.name || 'Неизвестный пациент'}
          </h3>
          <p className="text-sm text-gray-600">
            {appointment.patient?.user?.email || 'Нет email'}
          </p>
          <p className="text-sm text-gray-600">
            {appointment.patient?.user?.phone || 'Нет телефона'}
          </p>
        </div>
        <div className="text-right">
          <p className="font-medium">
            {new Date(appointment.date).toLocaleDateString()} в {appointment.time}
          </p>
          
        </div>
      </div>
      {appointment.comment && (
        <div className="mt-2">
          <p className="text-sm">
            <span className="font-semibold">Комментарий:</span> {appointment.comment}
          </p>
        </div>
      )}
    </div>
  );
}