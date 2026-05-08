import { useState } from 'react'

import HomePage from './assets/Pages/HomePage/HomePage'
import Navbar from './assets/components/shared/Navbar/Navbar'
import Footer from './assets/components/shared/Footer/Footer'
import SmartChatbot from './assets/components/SmartChatbot/SmartChatbot'
import AddProduct from './assets/Pages/AddProduct/AddProduct'
import ProductCardInHome from './assets/components/ProductCardInHome/ProductCardInHome'
import ProductDetails from './assets/Pages/ProductDetails/ProductDetails'
import ProfileDetails from './assets/Pages/ProfileDetails/ProfileDetails'
import Login from './/assets/Pages/Auth/Login'
import Signup from './assets/Pages/Auth/Signup'
import SellerProfile from './assets/Pages/SellerProfile/SellerProfile'
import CategoryPage from './assets/Pages/CategoryPage/CategoryPage'
import CategoriesPage from './assets/Pages/CategoriesPage/CategoriesPage'
import MyListings from './assets/Pages/MyListings/MyListings'
import EditListing from './assets/Pages/EditListing/EditListing'
import SavedItems from './assets/Pages/SavedItems/SavedItems'
import Market from './assets/Pages/Market/Market'
import NotFound from './assets/Pages/NotFound/NotFound'
import About from './assets/Pages/About/About'
import Safety from './assets/Pages/Safety/Safety'
import Contact from './assets/Pages/Contact/Contact'
import FAQ from './assets/Pages/FAQ/FAQ'
import Community from './assets/Pages/Community/Community'
import Notifications from './assets/Pages/Notifications/Notifications'
import Shipping from './assets/Pages/Shipping/Shipping'
import WinWinFleet from './assets/Pages/WinWinFleet/WinWinFleet'
import LandingPage from './assets/Pages/LandingPage/LandingPage'
import WinWinCopilot from './assets/Pages/WinWinCopilot/WinWinCopilot'
import CopilotPromoModal from './assets/components/CopilotPromoModal/CopilotPromoModal'

import Chat from './assets/Pages/Chat/Chat'
import { Route, Routes } from 'react-router'




function App() {
 

  return (
    <>



  
  <Navbar/>
<SmartChatbot/>
<CopilotPromoModal/>



<Routes>

 {/* <Route path='/' element={<HomePage/>}/>  */}
<Route path='/home' element={<HomePage/>}/>
<Route path="/product/:id" element={<ProductDetails />} />
<Route path="/sell" element={<AddProduct />} />
<Route path="/ProfileDetails" element={<ProfileDetails />} />
<Route path='*' element={<NotFound/>}/> 

<Route path="/login" element={<Login />} />
<Route path="/signup" element={<Signup />} />
<Route path="/seller/:id" element={<SellerProfile />} />
<Route path="/chat" element={<Chat/>} />
<Route path="/category/:categoryName" element={<CategoryPage/>} />
<Route path="/categories" element={<CategoriesPage />} />
<Route path="/market" element={<Market />} />


<Route path="/my-listings" element={<MyListings />} />
<Route path="/edit-listing/:id" element={<EditListing />} />
<Route path="/saved-items" element={<SavedItems />} />

<Route path="/about" element={<About />} />
<Route path="/Safety" element={<Safety />} />
<Route path="/Contact" element={<Contact />} />
<Route path="/FAQ" element={<FAQ />} />


<Route path="/community" element={<Community />} />
<Route path="/Notifications" element={<Notifications />} />


<Route path="/Shipping" element={<Shipping />} />
<Route path="/Fleet" element={<WinWinFleet />} />
<Route path="/" element={<LandingPage />} />
<Route path="/copilot" element={<WinWinCopilot />} />

</Routes>




<Footer/>
  

    
    </>
  )
}

export default App
