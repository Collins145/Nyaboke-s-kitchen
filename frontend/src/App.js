import { useEffect } from 'react';
import { Route, Routes, BrowserRouter } from 'react-router-dom'
import './styles/nyaboke.css'
import Home from './pages/home';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AddCategory from './pages/AddCategory';  
import ManageCategory from './pages/ManageCategory';
import AddFood from './pages/AddFood';
import ManageFood from './pages/ManageFood';
import SearchPage from './pages/SearchPage';
import Register from './components/Register';
import Login from './components/Login';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import FoodDetail from './pages/FoodDetail';
import Cart from './pages/Cart';
import Payment from './pages/Payment';  
import MyOrders from './pages/MyOrders';
import OrderDetails from './pages/OrderDetails';
import Profile from './pages/Profile';
import ChangePassword from './pages/ChangePassword';
import NotConfirm from './pages/NotConfirm';
import Confirm from './pages/Confirm';
import Pickup from './pages/Pickup';
import Delivered from './pages/Delivered';
import BeingPrepare from './pages/BeingPrepare';
import Cancelled from './pages/Cancelled';
import AllOrders from './pages/AllOrders';
import OrderReport from './pages/OrderReport';
import ViewOrder from './pages/ViewOrder';
import SearchOrder from './pages/SearchOrder';
import EditCategory from './pages/EditCategory';
import EditFood from './pages/EditFood';
import ManageUser from './pages/ManageUser';
import { CartProvider } from './context/CartContext';
import FoodList from './pages/FoodList';
import UserDashboard from './pages/UserDashboard';
import { WishlistProvider } from './context/WishlistContext';
import Wishlist from './pages/Wishlist';
import TrackOrder from './pages/TrackOrder';
import ContactUs from './pages/ContactUs';
import About from './pages/About';
import Services from './pages/Services';
import ManageReviews from './pages/ManageReviews';
import AdminRoute from './components/AdminRoute';
import ManageZones from './pages/ManageZones';
import ManageCoupons from './pages/ManageCoupons';
import { API_URL } from './api';
function App() {
  const previousApiUrl = localStorage.getItem('userApiUrl');
  if (previousApiUrl !== API_URL) {
    if (localStorage.getItem('userId')) {
      localStorage.removeItem('userId');
      localStorage.removeItem('userName');
    }
    localStorage.setItem('userApiUrl', API_URL);
  }

  useEffect(() => {
    localStorage.removeItem('adminUser');
  }, []);

  return (
    <WishlistProvider>
    <CartProvider>
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Home/>}/>
        <Route path='/about' element={<About/>}/>
        <Route path='/services' element={<Services/>}/>
        <Route path='/admin-login' element={<AdminLogin/>}/>
        <Route element={<AdminRoute/>}>
          <Route path='/admin-dashboard' element={<AdminDashboard/>}/>
          <Route path='/add-category' element={<AddCategory/>}/>
          <Route path='/manage-category' element={<ManageCategory/>}/>
          <Route path='/edit-category/:id' element={<EditCategory/>}/>
          <Route path='/add-food' element={<AddFood/>}/>
          <Route path='/manage-food' element={<ManageFood/>}/>
          <Route path='/manage-zones' element={<ManageZones/>}/>
          <Route path='/manage-coupons' element={<ManageCoupons/>}/>
          <Route path='/confirmed' element={<Confirm/>}/>
          <Route path='/not-confirmed' element={<NotConfirm/>}/>
          <Route path='/pickup' element={<Pickup/>}/>
          <Route path='/delivered' element={<Delivered/>}/>
          <Route path='/being-prepared' element={<BeingPrepare/>}/>
          <Route path='/cancelled' element={<Cancelled/>}/>
          <Route path='/all-orders' element={<AllOrders/>}/>
          <Route path='/order-report' element={<OrderReport/>}/>
          <Route path='/food-order-details/:orderNumber' element={<ViewOrder/>}/>
          <Route path='/search-orders' element={<SearchOrder/>}/>
          <Route path='/edit-food/:id' element={<EditFood/>}/>
          <Route path='/manage-users' element={<ManageUser/>}/>
          <Route path='/manage-reviews' element={<ManageReviews/>}/>
        </Route>
        <Route path='/search' element={<SearchPage/>}/>
        <Route path='/dashboard' element={<UserDashboard/>}/>
        <Route path='/register' element={<Register/>}/>
        <Route path='/login' element={<Login/>}/>
        <Route path='/forgot-password' element={<ForgotPassword/>}/>
        <Route path='/reset-password' element={<ResetPassword/>}/>
        <Route path='/food/:id' element={<FoodDetail/>}/>
        <Route path='/cart' element={<Cart/>}/>
        <Route path='/payment' element={<Payment/>}/>
        <Route path='/my-orders' element={<MyOrders/>}/>
        <Route path='/order-details/:order_number' element={<OrderDetails/>}/>
        <Route path='/profile' element={<Profile/>}/>
        <Route path='/change-password' element={<ChangePassword/>}/>
        <Route path='/food-menu' element={<FoodList/>}/>
        <Route path='/wishlist' element={<Wishlist/>}/>
        <Route
          path="/dashboard/track-order"
          element={<TrackOrder dashboardMode />}
        />
        <Route path="/track-order" element={<TrackOrder />} />
        <Route path="/track-order/:orderNo" element={<TrackOrder />} />
        <Route path='/contact-us' element={<ContactUs/>}/>
      </Routes>
    </BrowserRouter>
    </CartProvider>
    </WishlistProvider>

  );
}

export default App;
