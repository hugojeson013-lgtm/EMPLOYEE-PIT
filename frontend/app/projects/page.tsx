'use client'

import { useState } from 'react'
import useSWR from 'swr'
import {
  fetchProjects,
  fetchDepartments,
  fetchEmployees,
  createProject,
  updateProject,
  deleteProject,
  type Project,
  type Department,
  type Employee,
} from '@/lib/api'

export default function ProjectsPage() {
  const { data: projects, mutate } = useSWR('projects', () =>
    fetchProjects().then((res) => res.data)
  )
  const { data: departments } = useSWR('departments', () =>
    fetchDepartments().then((res) => res.data)
  )
  const { data: employees } = useSWR('employees', () =>
    fetchEmployees().then((res) => res.data)
  )

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [formData, setFormData] = useState({
    project_name: '',
    start_date: '',
    end_date: '',
    department: null as number | null,
    employees: [] as number[],
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const projectsList = Array.isArray(projects) ? projects : []
  const departmentsList = Array.isArray(departments) ? departments : []
  const employeesList = Array.isArray(employees) ? employees : []

  const openCreateModal = () => {
    setEditingProject(null)
    setFormData({ project_name: '', start_date: '', end_date: '', department: null, employees: [] })
    setError(null)
    setIsModalOpen(true)
  }

  const openEditModal = (project: Project) => {
    setEditingProject(project)
    setFormData({
      project_name: project.project_name,
      start_date: project.start_date,
      end_date: project.end_date,
      department: project.department || null,
      employees: project.employees || [],
    })
    setError(null)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingProject(null)
    setFormData({ project_name: '', start_date: '', end_date: '', department: null, employees: [] })
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      if (editingProject && editingProject.project_id) {
        await updateProject(editingProject.project_id, formData)
      } else {
        await createProject(formData)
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
    if (!confirm('Are you sure you want to delete this project?')) return

    setIsLoading(true)
    try {
      await deleteProject(id)
      await mutate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project')
    } finally {
      setIsLoading(false)
    }
  }

  const toggleEmployee = (employeeId: number) => {
    setFormData((prev) => ({
      ...prev,
      employees: prev.employees.includes(employeeId)
        ? prev.employees.filter((id) => id !== employeeId)
        : [...prev.employees, employeeId],
    }))
  }

  const getDepartmentName = (departmentId: number | null | undefined) => {
    if (!departmentId) return 'N/A'
    const dept = departmentsList.find((d: Department) => d.department_id === departmentId)
    return dept ? dept.department_name : 'Unknown'
  }

  return (
    <div className="p-8 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-black mb-2">Projects</h1>
          <p className="text-gray-600">Manage your organization's projects</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-primary text-black px-4 py-2 rounded-lg hover:bg-blue-400 transition-colors"
        >
          Add Project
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
                Project Name
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-black">
                Department
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-black">
                Start Date
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-black">
                End Date
              </th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-black">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {projectsList.length > 0 ? (
              projectsList.map((proj: Project) => (
                <tr key={proj.project_id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                  <td className="px-6 py-4 text-sm text-gray-900">{proj.project_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{getDepartmentName(proj.department)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{proj.start_date}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{proj.end_date}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openEditModal(proj)}
                      className="text-black hover:text-green-500 mr-4 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => proj.project_id && handleDelete(proj.project_id)}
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
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                  No projects found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg border border-green-600 border-opacity-30 max-h-96 overflow-y-auto">
            <h2 className="text-xl font-bold mb-4 text-black">
              {editingProject ? 'Edit Project' : 'Add Project'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  value={formData.project_name}
                  onChange={(e) => setFormData({ ...formData, project_name: e.target.value })}
                  className="w-full border border-gray-300 bg-white text-gray-900 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department
                </label>
                <select
                  value={formData.department || ''}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value ? Number(e.target.value) : null })}
                  className="w-full border border-gray-300 bg-white text-gray-900 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Select Department</option>
                  {departmentsList.map((dept: Department) => (
                    <option key={dept.department_id} value={dept.department_id}>
                      {dept.department_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  className="w-full border border-gray-300 bg-white text-gray-900 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  className="w-full border border-gray-300 bg-white text-gray-900 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employees
                </label>
                <div className="border border-gray-300 bg-white rounded-lg p-3 max-h-32 overflow-y-auto">
                  {employeesList.length > 0 ? (
                    <div className="space-y-2">
                      {employeesList.map((emp: Employee) => (
                        <label key={emp.employee_id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-1 rounded transition">
                          <input
                            type="checkbox"
                            checked={formData.employees.includes(emp.employee_id || 0)}
                            onChange={() => emp.employee_id && toggleEmployee(emp.employee_id)}
                            className="rounded border-gray-400"
                          />
                          <span className="text-sm text-gray-700">{emp.name}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No employees available</p>
                  )}
                </div>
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
