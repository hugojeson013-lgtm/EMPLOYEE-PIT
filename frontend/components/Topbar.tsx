'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Topbar() {
  const pathname = usePathname()

  const navItems = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/employees', label: 'Employees' },
    { href: '/projects', label: 'Projects' },
    { href: '/departments', label: 'Departments' },
  ]

  return (
    <header className="w-full h-16 bg-pinkish-white text-black fixed top-0 left-0 z-10 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h1 className="text-[42px] font-bold">Employee Management</h1>
      </div>

      <nav className="flex items-center gap-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition ${
                isActive
                  ? 'bg-primary text-black'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span className="font-bold">{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
