import React from 'react'
import NavBar from './NavBar'

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <>
      <NavBar />
      <main className="py-4">
        {children}
      </main>
    </>
  )
}

export default Layout
