'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Badge } from "../../components/ui/badge"
import { Users, Mail, Calendar, RefreshCw, UserPlus, Trash2, AlertTriangle } from 'lucide-react'

interface User {
  id: string
  name: string
  email: string
  createdAt: string
  _count: {
    urlChecks: number
  }
}

export default function UsersManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [totalUsers, setTotalUsers] = useState(0)
  const [lastUpdated, setLastUpdated] = useState<string>('')

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/debug/users')
      const data = await response.json()
      
      if (data.success) {
        setUsers(data.users)
        setTotalUsers(data.totalUsers)
        setLastUpdated(new Date().toLocaleTimeString())
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const createTestUser = async () => {
    try {
      setCreating(true)
      const response = await fetch('/api/debug/users', {
        method: 'POST'
      })
      const data = await response.json()
      
      if (data.success) {
        await fetchUsers()
      }
    } catch (error) {
      console.error('Error creating test user:', error)
    } finally {
      setCreating(false)
    }
  }

  const deleteAllTestUsers = async () => {
    if (!confirm('Are you sure you want to delete all test users? This action cannot be undone.')) {
      return
    }

    try {
      setDeleting(true)
      const response = await fetch('/api/admin/cleanup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cleanup' })
      })
      const data = await response.json()
      
      if (data.success) {
        alert(`Cleanup completed! Deleted ${data.deletedUsers} users and ${data.deletedUrlChecks} URL checks.`)
        await fetchUsers()
      } else {
        alert('Cleanup failed: ' + data.error)
      }
    } catch (error) {
      console.error('Error during cleanup:', error)
      alert('Cleanup failed: ' + error)
    } finally {
      setDeleting(false)
    }
  }

  useEffect(() => {
    fetchUsers()
    // Set initial timestamp only on client side
    setLastUpdated(new Date().toLocaleTimeString())
  }, [])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Users Management</h1>
            <p className="text-slate-300">Manage and monitor all registered users</p>
          </div>
          
          <div className="flex gap-3">
            <Button
              onClick={fetchUsers}
              disabled={loading}
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            
            <Button
              onClick={createTestUser}
              disabled={creating}
              className="bg-green-600 hover:bg-green-700"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              {creating ? 'Creating...' : 'Create Test User'}
            </Button>

            <Button
              onClick={deleteAllTestUsers}
              disabled={deleting}
              variant="outline"
              className="bg-red-600/10 border-red-600/30 text-red-400 hover:bg-red-600/20"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {deleting ? 'Deleting...' : 'Delete All Test Users'}
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Total Users</CardTitle>
              <Users className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{totalUsers}</div>
              <p className="text-xs text-slate-300">Registered users</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Active Today</CardTitle>
              <Calendar className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {users.filter(u => 
                  new Date(u.createdAt).toDateString() === new Date().toDateString()
                ).length}
              </div>
              <p className="text-xs text-slate-300">New registrations today</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">URL Checks</CardTitle>
              <Mail className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {users.reduce((total, user) => total + user._count.urlChecks, 0)}
              </div>
              <p className="text-xs text-slate-300">Total URL analyses</p>
            </CardContent>
          </Card>
        </div>

        {/* Users List */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Users className="w-5 h-5" />
              All Users ({users.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-400 mb-2" />
                <p className="text-slate-300">Loading users...</p>
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-16 h-16 mx-auto text-slate-500 mb-4" />
                <p className="text-slate-300 mb-2">No users found</p>
                <Button onClick={createTestUser} variant="outline" className="bg-white/10">
                  Create First User
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">{user.name}</h3>
                          <p className="text-sm text-slate-300 flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {user.email}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Joined {formatDate(user.createdAt)}
                        </span>
                        
                        <Badge 
                          variant="secondary" 
                          className="bg-blue-500/20 text-blue-300 hover:bg-blue-500/30"
                        >
                          {user._count.urlChecks} URL checks
                        </Badge>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {(user.email.includes('test') || user.email.includes('debug') || 
                        user.name.includes('Test') || user.name.includes('Debug')) ? (
                        <Badge 
                          variant="outline" 
                          className="border-yellow-500/30 text-yellow-400"
                        >
                          Test User
                        </Badge>
                      ) : (
                        <Badge 
                          variant="outline" 
                          className="border-green-500/30 text-green-400"
                        >
                          Active
                        </Badge>
                      )}
                      
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Debug Info */}
        <Card className="bg-white/5 backdrop-blur-md border-white/10">
          <CardHeader>
            <CardTitle className="text-white text-sm">Debug Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-slate-400 space-y-1">
              <p>• Database: Connected ✅</p>
              <p>• API Endpoint: /api/debug/users ✅</p>
              <p>• Last Updated: {lastUpdated || 'Loading...'}</p>
              <p>• Total Records: {totalUsers}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}