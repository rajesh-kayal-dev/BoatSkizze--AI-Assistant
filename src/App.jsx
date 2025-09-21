import React, { useEffect } from 'react'
import Home from './pages/Home'
import UserContext from './context/UserContext'

const App = () => {
  useEffect(() => {
    document.body.setAttribute('data-ds-dark-theme', '')
  }, [])

  return (
    <UserContext>
      <div className="app">
        <Home/>
      </div>
    </UserContext>
  )
}

export default App