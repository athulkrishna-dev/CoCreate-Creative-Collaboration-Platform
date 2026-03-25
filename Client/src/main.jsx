import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes } from 'react-router'
import MainRouter from './Router/MainRouter'

createRoot(document.getElementById('root')).render(
 
    <BrowserRouter>
     <MainRouter/>
    </BrowserRouter>

 
)
