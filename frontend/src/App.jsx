import React from 'react'
import {BrowserRouter , Routes , Route} from "react-router-dom"
import Register from "./pages/authentication/Register/Register"
import Login from './pages/authentication/login/Login'

const App = () => {
  return (
    <BrowserRouter>
    <Routes>
      <Route path='/' element={<Register/>}/>  {/*update this route to the home or hero component*/}
      <Route path="/register" element={<Register/>}/>
      <Route path="/login" element={<Login/>}/>
    </Routes>
    </BrowserRouter>
  )
}

export default App
