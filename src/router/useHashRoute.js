import { useState, useEffect } from 'react'
export function useHashRoute(){
  const get = () => (window.location.hash.replace(/^#\//,'') || 'dashboard')
  const [route, setRoute] = useState(get())
  useEffect(()=>{
    const on = () => setRoute(get())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  },[])
  const navigate = (key) => { window.location.hash = '#/'+key }
  return { route, navigate }
}
