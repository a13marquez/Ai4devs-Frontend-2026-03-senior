import React from 'react'
import { Container } from 'react-bootstrap'
import NavBar from './NavBar'

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <>
      <NavBar />
      <main>
        <Container className="mt-4">
          {children}
        </Container>
      </main>
    </>
  )
}

export default Layout
