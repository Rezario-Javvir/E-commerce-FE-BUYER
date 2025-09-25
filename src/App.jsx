import { useState } from 'react'
import { BrowserRouter as Router,Routes,Route } from 'react-router-dom'
import Home from './pages/Home'
import Account from './pages/Account'
import Cart from './pages/Cart'
import ProductDet from './pages/ProductDet'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import Checkout from './pages/CheckOut'
import Search from './pages/Search'
import Balance from './pages/Balance'
import History from './pages/History'


function App() {

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/Account" element={<Account/>} />
        <Route path="/Cart" element={<Cart/>}/>
        <Route path='/ProductDet' element={<ProductDet/>}/>
        <Route path='/SignIn' element={<SignIn/>}/>
        <Route path='/SignUp' element={<SignUp/>}/>
        <Route path='/Checkout' element={<Checkout/>}/>
        <Route path="/product/:id" element={<ProductDet />} />
        <Route path="/search" element={<Search/>} />
        <Route path='/Balance' element={<Balance/>}/>
        <Route path='/history' element={<History/>}/>
    
      </Routes>
    </Router>
  )
}

export default App
