"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import { createAppointment } from "@/actions/appointments";

export function AppointmentModal({ doctorId, doctorName }) {
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState("10:00");
  const [comment, setComment] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const availableTimes = [];
  for (let hour = 9; hour < 18; hour++) {
    availableTimes.push(
      `${hour.toString().padStart(2, '0')}:00`,
      `${hour.toString().padStart(2, '0')}:30`
    );
  }

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (!doctorId) {
        throw new Error("Не выбран врач");
      }

      await createAppointment({ 
        doctorId, 
        date: format(date, 'yyyy-MM-dd'), 
        time, 
        comment 
      });
      setIsOpen(false);
      window.location.reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen} >
      <DialogTrigger asChild>
        <Button className="w-full bg-purple-600 hover:bg-purple-800 text-white">
          Записаться на прием
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md bg-white">
        <DialogHeader>
          <DialogTitle>Запись к врачу: {doctorName}</DialogTitle>
        </DialogHeader>
        
        {error && (
          <div className="p-3 bg-red-100 border border-red-200 text-red-600 rounded-md text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Дата приема *
            </label>
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              disabled={(date) => date < new Date()}
              className="rounded-md border p-2"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Время приема *
            </label>
            <select
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full p-2 border rounded-md focus:ring-2 focus:ring-purple-500"
              disabled={isLoading}
            >
              {availableTimes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Комментарий (необязательно)
            </label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Опишите вашу проблему или симптомы"
              className="min-h-[100px]"
              disabled={isLoading}
            />
          </div>

          <Button
            onClick={handleSubmit}
            className="w-full mt-2 py-2"
            disabled={isLoading}
          >
            {isLoading ? "Создание записи..." : "Подтвердить запись"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}