'use client'
import { signOut } from "next-auth/react";
import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-white shadow-sm py-4 px-6">
      <div className="flex justify-end items-center space-x-6">
        <Link
          href="/profile"
          className="text-purple-600 hover:text-purple-800 font-medium"
        >
          Профиль
        </Link>
        <button
  onClick={() => signOut({ callbackUrl: "/" })}
  className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-md">
  Выйти 
</button>
      </div>
    </header>
  );
}