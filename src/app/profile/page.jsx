'use client'
import { useSession } from "next-auth/react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { updateProfile, getProfileData } from "@/actions/profile"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function ProfilePage() {
  const { data: session, status, update: updateSession } = useSession()
  const router = useRouter()
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    dateOfBirth: '',
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProfileData = async () => {
    try {
      setIsLoading(true)
      const data = await getProfileData()
      setFormData({
        name: data?.name || '',
        email: data?.email || '',
        phone: data?.phone || '',
        bio: data?.bio || '',
        dateOfBirth: data?.dateOfBirth?.toISOString().split('T')[0] || '',
      })
    } catch (err) {
      setError('Не удалось загрузить данные профиля')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login')
      return
    }

    if (status === 'authenticated') {
      loadProfileData()
    }
  }, [status, router])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setIsLoading(true)
      setError('')
      
      const updatedUser = await updateProfile(formData)
      
      setFormData({
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        bio: updatedUser.bio,
        dateOfBirth: updatedUser.dateOfBirth?.toISOString().split('T')[0] || '',
      })
      
      updateSession({
        ...session,
        user: {
          ...session?.user,
          name: updatedUser.name,
          phone: updatedUser.phone,
          bio: updatedUser.bio,
          dateOfBirth: updatedUser.dateOfBirth,
        }
      }).catch(console.error)
      
      setEditMode(false)
    } catch (err) {
      setError('Ошибка при сохранении изменений')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="space-y-4">
          <Skeleton className="h-12 w-12 rounded-full mx-auto bg-purple-200" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px] bg-purple-200" />
            <Skeleton className="h-4 w-[200px] bg-purple-200" />
          </div>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return null
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card className="border-purple-200 bg-purple-50 shadow-sm">
        <CardHeader className="flex flex-row justify-between items-center border-b border-purple-100 pb-4">
          <CardTitle className="text-purple-800 text-2xl font-bold">
            Привет, {formData.name || session?.user?.name}!
          </CardTitle>
          <Button 
            onClick={() => setEditMode(!editMode)}
            disabled={isLoading}
            className="bg-purple-600 hover:bg-purple-700 text-white shadow-sm"
          >
            {editMode ? 'Отмена' : 'Редактировать'}
          </Button>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {error && (
            <Alert variant="destructive" className="border-purple-300 bg-purple-100 text-purple-800">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {editMode ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <h2 className="text-xl font-semibold text-purple-800">Личные данные</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-purple-700 font-medium">Имя</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                    disabled={isLoading}
                    className="border-purple-300 focus:ring-purple-500 focus:border-purple-500 bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-purple-700 font-medium">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    disabled
                    className="border-purple-300 bg-purple-100"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-purple-700 font-medium">Телефон</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    disabled={isLoading}
                    className="border-purple-300 focus:ring-purple-500 focus:border-purple-500 bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth" className="text-purple-700 font-medium">Дата рождения</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
                    disabled={isLoading}
                    className="border-purple-300 focus:ring-purple-500 focus:border-purple-500 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio" className="text-purple-700 font-medium">О себе</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  rows={4}
                  disabled={isLoading}
                  className="border-purple-300 focus:ring-purple-500 focus:border-purple-500 bg-white"
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="mt-4 bg-purple-600 hover:bg-purple-700 text-white shadow-sm w-full md:w-auto"
              >
                {isLoading ? 'Сохранение...' : 'Сохранить изменения'}
              </Button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <Avatar className="w-20 h-20 border-2 border-purple-300">
                  {session?.user?.image ? (
                    <AvatarImage src={session.user.image} alt="Аватар" />
                  ) : null}
                  <AvatarFallback className="text-2xl bg-blue-100 text-purple-600 font-medium">
                    {formData.name?.charAt(0) || '👤'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-xl font-semibold text-purple-800">{formData.name || session?.user?.name}</h2>
                  <p className="text-purple-600 capitalize font-medium">
                    {session?.user?.role === 'DOCTOR' ? 'Врач' : 'Пациент'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 p-3 bg-purple-100 rounded-lg border border-purple-200">
                  <Label className="text-purple-600 font-medium">Email</Label>
                  <p className="text-purple-800 font-medium">{formData.email || session?.user?.email || 'Не указан'}</p>
                </div>
                <div className="space-y-1 p-3 bg-purple-100 rounded-lg border border-purple-200">
                  <Label className="text-purple-600 font-medium">Телефон</Label>
                  <p className="text-purple-800 font-medium">{formData.phone || session?.user?.phone || 'Не указан'}</p>
                </div>
                <div className="space-y-1 p-3 bg-purple-100 rounded-lg border border-purple-200">
                  <Label className="text-purple-600 font-medium">Дата рождения</Label>
                  <p className="text-purple-800 font-medium">
                    {formData.dateOfBirth 
                      ? new Date(formData.dateOfBirth).toLocaleDateString()
                      : session?.user?.dateOfBirth 
                        ? new Date(session.user.dateOfBirth).toLocaleDateString() 
                        : 'Не указана'}
                  </p>
                </div>
                <div className="space-y-1 p-3 bg-purple-100 rounded-lg border border-purple-200">
                  <Label className="text-purple-600 font-medium">Роль</Label>
                  <p className="text-purple-800 font-medium capitalize">
                    {session?.user?.role === 'DOCTOR' ? 'Врач' : 'Пациент'}
                  </p>
                </div>
              </div>

              {(formData.bio || session?.user?.bio) && (
                <div className="space-y-1 p-3 bg-purple-100 rounded-lg border border-purple-200">
                  <Label className="text-purple-600 font-medium">О себе</Label>
                  <p className="text-purple-800 whitespace-pre-line font-medium">
                    {formData.bio || session.user.bio}
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}