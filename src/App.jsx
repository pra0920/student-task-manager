
import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import Auth from './Auth'
import './App.css'

function App() {
  const [session, setSession] = useState(null)
const [loading, setLoading] = useState(true)


useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    setSession(session)
    setLoading(false)
  })

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session)
    setLoading(false)
  })

  return () => subscription.unsubscribe()
}, [])


useEffect(() => {
  if (!session) return

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('id, title, is_completed, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      console.log('Error fetching tasks:', error.message)
    } else {
      setTasks(data || [])
    }
  }

  fetchTasks()
}, [session])


  const [showTasks, setShowTasks] = useState(false)
  const testConnection = async () => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')

  if (error) {
    console.log('Supabase error:', error.message)
  } else {
    console.log('Supabase connected!', data)
  }
}
  const [tasks, setTasks] = useState([])
  const totalTasks = tasks.length

const completedCount = tasks.filter(
  (task) => task.is_completed
).length

const pendingCount = totalTasks - completedCount
  const [newTask, setNewTask] = useState('')
  const [completedTasks, setCompletedTasks] = useState([])

  const addTask = async (event) => {
  event.preventDefault()

  const title = newTask.trim()
  if (!title) return

  const { data, error } = await supabase
    .from('tasks')
    .insert([{ title }])
    .select()

  if (error) {
    console.log('Error adding task:', error.message)
  } else {
    setTasks((currentTasks) => [...currentTasks, ...data])
    setNewTask('')
  }
}

  const handleLogout = async () => {
  const { error } = await supabase.auth.signOut()

  if (error) {
    console.log('Logout error:', error.message)
  } else {
    console.log('Logged out successfully!')
  }
}

if (loading) {
  return <p>Loading...</p>
}

if (!session) {
  return <Auth />
}

  return (
    <div className="container">
      <h1>Student Task Manager</h1>
      <div className="stats-container">

  <div className="stat-card">
    <h3>Total Tasks</h3>
    <p>{totalTasks}</p>
  </div>

  <div className="stat-card">
    <h3>Completed</h3>
    <p>{completedCount}</p>
  </div>

  <div className="stat-card">
    <h3>Pending</h3>
    <p>{pendingCount}</p>
  </div>

</div>
      <p>Manage your daily tasks easily.</p>

      <div className="dashboard-card">
        <button onClick={handleLogout}>
  Logout
</button>
        <button onClick={testConnection}>
  Test Supabase Connection
</button>
        <h2>Welcome Student!</h2>
        <p>You have tasks to complete today.</p>

        <button onClick={() => setShowTasks(!showTasks)}>
          {showTasks ? 'Hide Tasks' : 'View Tasks'}
        </button>

        <form onSubmit={addTask}>
          <input
            type="text"
            placeholder="Enter a task"
            value={newTask}
            onChange={(event) => setNewTask(event.target.value)}
          />
          <button type="submit">Add Task</button>
        </form>

        {showTasks && (
          <div>
            <h3>My Tasks</h3>
            <p>Total Tasks: {tasks.length}</p>
            <p>
              Completed: {completedTasks.length} / {tasks.length}
            </p>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    tasks.length === 0
                      ? 0
                      : (completedTasks.length / tasks.length) * 100
                  }%`,
                }}
              ></div>
            </div>
            <ul>
              {tasks.map((task, index) => (
                <li
                  key={`${task}-${index}`}
                  className={completedTasks.includes(index) ? 'completed' : ''}
                >
                  <input
                    type="checkbox"
                    checked={task.is_completed}
                    onChange={async () => {
                      const { error } = await supabase
                        .from('tasks')
                        .update({ is_completed: !task.is_completed })
                        .eq('id', task.id)

                      if (error) {
                        console.log('Error updating task:', error.message)
                      } else {
                        setTasks((currentTasks) =>
                          currentTasks.map((item) =>
                            item.id === task.id
                              ? {
                                  ...item,
                                  is_completed: !item.is_completed,
                                }
                              : item
                          )
                        )
                      }
                    }}
                  />
                  {task.title}
                  <button
                    type="button"
                    onClick={async () => {
                      const { error } = await supabase
                        .from('tasks')
                        .delete()
                        .eq('id', task.id)

                      if (error) {
                        console.log('Error deleting task:', error.message)
                      } else {
                        setTasks((currentTasks) =>
                          currentTasks.filter((item) => item.id !== task.id)
                        )
                      }
                    }}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default App

