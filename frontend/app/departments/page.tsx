'use client'

import { useState } from 'react'
import useSWR from 'swr'
import {
  fetchDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  type Department,
} from '@/lib/api'

export default function DepartmentsPage() {
  const { data: departments, mutate } = useSWR('departments', () =>
    fetchDepartments().then((res) => res.data)
  )

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null)
  const [formData, setFormData] = useState({ department_name: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const departmentsList = Array.isArray(departments) ? departments : []

  const openCreateModal = () => {
    setEditingDepartment(null)
    setFormData({ department_name: '' })
    setError(null)
    setIsModalOpen(true)
  }

  const openEditModal = (department: Department) => {
    setEditingDepartment(department)
    setFormData({ department_name: department.department_name })
    setError(null)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingDepartment(null)
    setFormData({ department_name: '' })
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      if (editingDepartment && editingDepartment.department_id) {
        await updateDepartment(editingDepartment.department_id, formData)
      } else {
        await createDepartment(formData)
      }
      await mutate()
      closeModal()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this department?')) return

    setIsLoading(true)
    try {
      await deleteDepartment(id)
      await mutate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete department')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-8 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-black mb-2">Departments</h1>
          <p className="text-gray-600">Manage your organization's departments</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-primary text-black px-4 py-2 rounded-lg hover:bg-blue-400 transition-colors"
        >
          Add Department
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg overflow-hidden border border-green-600 border-opacity-20">
        <table className="w-full">
          <thead>
            <tr className="border-b border-green-600 border-opacity-20 bg-gray-50">
              <th className="px-6 py-4 text-left text-sm font-semibold text-black">
                Department Name
              </th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-black">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {departmentsList.length > 0 ? (
              departmentsList.map((dept: Department) => (
                <tr key={dept.department_id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                  <td className="px-6 py-4 text-sm text-gray-900">{dept.department_name}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openEditModal(dept)}
                      className="text-black hover:text-green-500 mr-4 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => dept.department_id && handleDelete(dept.department_id)}
                      className="text-red-600 hover:text-red-500 transition"
                      disabled={isLoading}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="px-6 py-4 text-center text-gray-500">
                  No departments found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md border border-green-600 border-opacity-30">
            <h2 className="text-xl font-bold mb-4 text-black">
              {editingDepartment ? 'Edit Department' : 'Add Department'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department Name
                </label>
                <input
                  type="text"
                  value={formData.department_name}
                  onChange={(e) => setFormData({ ...formData, department_name: e.target.value })}
                  className="w-full border border-gray-300 bg-white text-gray-900 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              {error && (
                <p className="text-red-600 text-sm mb-4">{error}</p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-gray-600 hover:text-gray-500 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50 transition"
                >
                  {isLoading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
