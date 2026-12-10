
import { useState } from 'react'
import { supabase } from './supabaseClient'

function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleAuth = async (event) => {
    event.preventDefault()
    setMessage('Please wait...')

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setMessage(error.message)
      } else {
        setMessage('Login successful!')
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) {
        setMessage(error.message)
      } else {
        setMessage('Signup successful! Check your email if confirmation is required.')
      }
    }
  }


return (
  <div className="auth-page">
    <div className="auth-card">
      <div className="auth-logo">STM</div>

      <h1>{isLogin ? 'Welcome back!' : 'Create your account'}</h1>

      <p className="auth-subtitle">
        {isLogin
          ? 'Sign in to manage your student tasks.'
          : 'Start organizing your study life today.'}
      </p>

      <form onSubmit={handleAuth}>
        <label>Email address</label>
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <button className="auth-submit" type="submit">
          {isLogin ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      <p className="auth-message">{message}</p>

      <div className="auth-switch">
        {isLogin ? "Don't have an account?" : 'Already registered?'}
        <button onClick={() => {
          setIsLogin(!isLogin)
          setMessage('')
        }}>
          {isLogin ? 'Sign Up' : 'Login'}
        </button>
      </div>
    </div>
  </div>
)

}

export default Auth
