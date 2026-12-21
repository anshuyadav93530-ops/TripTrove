import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { ArrowRight, Compass } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'

function readableAuthError(error, isSignUp) {
  const message = error?.message || ''
  const normalized = message.toLowerCase()

  if (normalized.includes('invalid login credentials')) return 'That email and password combination did not match. Try again.'
  if (normalized.includes('user already registered') || normalized.includes('already registered')) return 'An account with this email already exists. Try logging in.'
  if (normalized.includes('email not confirmed')) return 'Please confirm your email address before logging in.'
  if (normalized.includes('rate limit')) return 'Too many attempts were made. Wait a little while and try again.'
  return message || (isSignUp ? 'We could not create your account. Please try again.' : 'We could not log you in. Please try again.')
}

export default function AuthPage({ mode }) {
  const isSignUp = mode === 'signup'
  const { language } = useApp()
  const { user, isLoading, authError } = useAuth()
  const location = useLocation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [notice, setNotice] = useState('')
  const hi = language === 'hi'
  const returnLocation = location.state?.from
  const destination = returnLocation?.pathname
    ? `${returnLocation.pathname}${returnLocation.search || ''}${returnLocation.hash || ''}`
    : '/trips'

  if (isLoading) return <main className="auth-loading" role="status">{hi ? 'आपका सत्र लोड हो रहा है…' : 'Restoring your sign-in…'}</main>
  if (user) return <Navigate to={destination} replace />

  const copy = hi ? {
    signup: 'खाता बनाएँ', login: 'लॉग इन करें', introSignup: 'अपनी अगली यात्रा की योजना यहाँ से शुरू करें।',
    introLogin: 'वापस स्वागत है। आपकी यात्राएँ आपका इंतज़ार कर रही हैं।', name: 'आपका नाम', email: 'ईमेल', password: 'पासवर्ड',
    submitSignup: 'खाता बनाएँ', submitLogin: 'लॉग इन करें', haveAccount: 'पहले से खाता है?', needAccount: 'नए हैं?',
    loginLink: 'लॉग इन करें', signupLink: 'खाता बनाएँ', checking: 'जाँच रहे हैं…', createLoading: 'खाता बना रहे हैं…',
    confirm: 'यदि ईमेल पुष्टि चालू है, तो अपने इनबॉक्स में पुष्टि लिंक देखें। पुष्टि के बाद लॉग इन करें।',
    errorTitle: 'कुछ ठीक नहीं हुआ',
  } : {
    signup: 'Create your account', login: 'Welcome back', introSignup: 'Start collecting the details for your next adventure.',
    introLogin: 'Your next chapter is right where you left it.', name: 'Your name', email: 'Email address', password: 'Password',
    submitSignup: 'Create account', submitLogin: 'Log in', haveAccount: 'Already have an account?', needAccount: 'New to Trip Trove?',
    loginLink: 'Log in', signupLink: 'Create an account', checking: 'Checking…', createLoading: 'Creating account…',
    confirm: 'If email confirmation is enabled, check your inbox for a confirmation link before logging in.',
    errorTitle: 'Something went wrong',
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setNotice('')
    setIsSubmitting(true)

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') || '').trim()
    const password = String(form.get('password') || '')

    try {
      const { supabase } = await import('../lib/supabaseClient')
      if (isSignUp) {
        const name = String(form.get('name') || '').trim()
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
            emailRedirectTo: window.location.origin,
          },
        })
        if (error) throw error
        if (!data.session) setNotice(copy.confirm)
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (error) {
      setErrorMessage(readableAuthError(error, isSignUp))
    } finally {
      setIsSubmitting(false)
    }
  }

  return <main className="page-main auth-main">
    <section className="auth-card" aria-labelledby="auth-title">
      <Link to="/" className="auth-brand" aria-label="Trip Trove home">
        <span className="brand-mark"><Compass size={21}/></span>
        <span>trip<span className="brand-accent">trove</span></span>
      </Link>
      <span className="eyebrow">{hi ? 'हर सफ़र की शुरुआत' : 'A LITTLE FURTHER STARTS HERE'}</span>
      <h1 id="auth-title">{copy[isSignUp ? 'signup' : 'login']}<span>.</span></h1>
      <p className="auth-intro">{copy[isSignUp ? 'introSignup' : 'introLogin']}</p>

      {(authError || errorMessage) && <p className="auth-message auth-error" role="alert"><strong>{copy.errorTitle}.</strong> {errorMessage || authError}</p>}
      {notice && <p className="auth-message auth-success" role="status">{notice}</p>}

      <form className="auth-form" onSubmit={handleSubmit}>
        {isSignUp && <label htmlFor="auth-name">{copy.name}<input id="auth-name" name="name" type="text" autoComplete="name" maxLength="80" required disabled={isSubmitting}/></label>}
        <label htmlFor="auth-email">{copy.email}<input id="auth-email" name="email" type="email" autoComplete="email" required disabled={isSubmitting}/></label>
        <label htmlFor="auth-password">{copy.password}<input id="auth-password" name="password" type="password" autoComplete={isSignUp ? 'new-password' : 'current-password'} minLength="6" required disabled={isSubmitting}/></label>
        <button className="button button-dark auth-submit" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? (isSignUp ? copy.createLoading : copy.checking) : copy[isSignUp ? 'submitSignup' : 'submitLogin']}
          {!isSubmitting && <ArrowRight size={16}/>}
        </button>
      </form>

      <p className="auth-switch">
        {isSignUp ? copy.haveAccount : copy.needAccount}{' '}
        <Link to={isSignUp ? '/login' : '/signup'} state={location.state}>{isSignUp ? copy.loginLink : copy.signupLink}</Link>
      </p>
    </section>
  </main>
}
