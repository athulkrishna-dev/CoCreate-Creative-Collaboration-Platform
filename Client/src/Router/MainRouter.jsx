import React from 'react'
import { Route, Routes , Navigate  } from 'react-router'
// import Index from '../Guest/Pages/Index'
import AdminRouter from './AdminRouter'
import GuestRouter from './GuestRouter'
import CreatorRouter from './CreatorRouter'
import CollaboratorRouter from './CollaboratorRouter'

const MainRouter = () => {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Navigate to="/guest" />} />
        <Route path="guest/*" element={<GuestRouter/>}/>
        <Route path="admin/*" element={<AdminRouter/>}/>
        <Route path="Creator/*" element={<CreatorRouter/>}/>
        <Route path="Collaborator/*" element={<CollaboratorRouter/>}/>



      </Routes>
    </div>
  )
}

export default MainRouter
