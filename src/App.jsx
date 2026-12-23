import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Explore from './pages/Explore'
import DestinationDetails from './pages/DestinationDetails'
import Favourites from './pages/Favourites'
import MyTrips from './pages/MyTrips'
import Itinerary from './pages/Itinerary'
import Budget from './pages/Budget'
import AuthPage from './pages/AuthPage'
import { useApp } from './context/AppContext'
import RequireAuth from './components/RequireAuth'
function Layout(){
  const location=useLocation(),{toast,setToast,language,tripStorageError,tripStorageErrorMessage}=useApp()
  useEffect(()=>{window.scrollTo(0,0)},[location.pathname])
  useEffect(()=>{const show=e=>setToast(e.detail);window.addEventListener('trip-toast',show);return()=>window.removeEventListener('trip-toast',show)},[setToast])
  const hi=language==='hi'
  return <>
    <Navbar/>
    {tripStorageError&&<div className="trip-storage-alert" role="alert">{hi?'Trip Trove आपके पुराने यात्रा बजट को सुरक्षित रूप से बदल या सहेज नहीं पाया। आपका मूल डेटा और पहले से मौजूद बैकअप वहीं रखे गए हैं। सुरक्षित रूपांतरण तक बजट की रकम नहीं दिखेगी और यात्रा में बदलाव सहेजे नहीं जाएँगे। ब्राउज़र स्टोरेज की अनुमति जाँचें या जगह खाली करें, फिर इस पेज को दोबारा खोलें।':tripStorageErrorMessage}</div>}
    <Routes><Route path="/" element={<Home/>}/><Route path="/explore" element={<Explore/>}/><Route path="/destination/:id" element={<DestinationDetails/>}/><Route path="/signup" element={<AuthPage mode="signup"/>}/><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/favourites" element={<RequireAuth><Favourites/></RequireAuth>}/><Route path="/trips" element={<RequireAuth><MyTrips/></RequireAuth>}/><Route path="/itinerary/:id" element={<RequireAuth><Itinerary/></RequireAuth>}/><Route path="/budget" element={<RequireAuth><Budget/></RequireAuth>}/><Route path="*" element={<Home/>}/></Routes>
    <Footer/>{toast&&<div className="toast-message">{toast}</div>}
  </>
}
export default function App(){return <BrowserRouter><Layout/></BrowserRouter>}
