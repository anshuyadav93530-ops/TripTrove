import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { Compass, Menu, Moon, Sun, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const { theme, setTheme, language, setLanguage, favorites, setToast } = useApp()
  const { user, isLoading: authLoading, signOut } = useAuth()
  const navigate = useNavigate()
  const labels = language === 'hi' ? ['होम', 'खोजें', 'मेरी यात्राएँ', 'पसंदीदा', 'बजट'] : ['Home', 'Explore', 'My Trips', 'Favourites', 'Budget']
  const links = [['/', labels[0]], ['/explore', labels[1]], ['/trips', labels[2]], ['/favourites', labels[3]], ['/budget', labels[4]]]

  async function handleSignOut() {
    setIsSigningOut(true)
    try {
      const { error } = await signOut()
      setOpen(false)
      if (error) {
        setToast(language === 'hi' ? 'लॉग आउट नहीं हो पाया। फिर कोशिश करें।' : 'Could not log out. Please try again.')
        return
      }
      setToast(language === 'hi' ? 'आप लॉग आउट हो गए हैं।' : 'You have logged out.')
      navigate('/')
    } catch {
      setToast(language === 'hi' ? 'लॉग आउट नहीं हो पाया। फिर कोशिश करें।' : 'Could not log out. Please try again.')
    } finally {
      setIsSigningOut(false)
    }
  }

  return <header className="site-header"><div className="nav-shell"><Link to="/" className="brand" onClick={() => setOpen(false)}><span className="brand-mark"><Compass size={21}/></span><span>trip<span className="brand-accent">trove</span><small>{language === 'hi' ? 'थोड़ा और आगे चलें' : 'GO A LITTLE FURTHER'}</small></span></Link><button className="menu-toggle icon-button" onClick={() => setOpen(!open)} aria-label={language === 'hi' ? 'नेविगेशन खोलें' : 'Toggle navigation'}>{open ? <X/> : <Menu/>}</button><nav className={open ? 'nav-links is-open' : 'nav-links'}>{links.map(([path, label], index) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)}>{label}{index === 3 && favorites.length > 0 && <span className="nav-count">{favorites.length}</span>}</NavLink>)}{!authLoading && (user ? <button className="nav-auth-button" type="button" onClick={handleSignOut} disabled={isSigningOut} aria-busy={isSigningOut}>{isSigningOut ? (language === 'hi' ? 'लॉग आउट हो रहा है…' : 'Logging out…') : (language === 'hi' ? 'लॉग आउट' : 'Log out')}</button> : <NavLink className="nav-login-link" to="/login" onClick={() => setOpen(false)}>{language === 'hi' ? 'लॉग इन' : 'Log in'}</NavLink>)}</nav><div className="nav-tools"><button className="language-toggle" onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')} aria-label={language === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'}>{language === 'hi' ? 'हि' : 'EN'}<span>{language === 'hi' ? 'English' : 'हिन्दी'}</span></button><button className="theme-toggle icon-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={language === 'hi' ? 'रंग थीम बदलें' : 'Toggle colour theme'}>{theme === 'light' ? <Moon size={19}/> : <Sun size={19}/>}</button></div></div></header>
}
