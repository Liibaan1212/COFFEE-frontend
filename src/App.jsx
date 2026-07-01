import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ProductList from './pages/Products/ProductList'
import ProductAdd from './pages/Products/ProductAdd'
import ProductEdit from './pages/Products/ProductEdit'
import EmployeeList from './pages/Employees/EmployeeList'
import EmployeeAdd from './pages/Employees/EmployeeAdd'
import EmployeeEdit from './pages/Employees/EmployeeEdit'
import CustomerList from './pages/Customers/CustomerList'
import CustomerAdd from './pages/Customers/CustomerAdd'
import CustomerEdit from './pages/Customers/CustomerEdit'
import OrderList from './pages/Orders/OrderList'
import OrderAdd from './pages/Orders/OrderAdd'
import OrderEdit from './pages/Orders/OrderEdit'
import SupplierList from './pages/Suppliers/SupplierList'
import SupplierAdd from './pages/Suppliers/SupplierAdd'
import SupplierEdit from './pages/Suppliers/SupplierEdit'
import InventoryList from './pages/Inventory/InventoryList'
import InventoryAdd from './pages/Inventory/InventoryAdd'
import InventoryEdit from './pages/Inventory/InventoryEdit'
import PaymentList from './pages/Payments/PaymentList'
import About from './pages/About'

export default function App() {
  return (
    <BrowserRouter>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss={false}
        draggable
        pauseOnHover
        theme="dark"
        toastStyle={{
          background: '#221B14',
          border: '1px solid rgba(200,134,10,0.3)',
          color: '#ede0d9',
          fontFamily: "'Inter', sans-serif",
          fontSize: '14px',
        }}
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<ProductList />} />
          <Route path="products/add" element={<ProductAdd />} />
          <Route path="products/edit/:id" element={<ProductEdit />} />
          <Route path="employees" element={<EmployeeList />} />
          <Route path="employees/add" element={<EmployeeAdd />} />
          <Route path="employees/edit/:id" element={<EmployeeEdit />} />
          <Route path="customers" element={<CustomerList />} />
          <Route path="customers/add" element={<CustomerAdd />} />
          <Route path="customers/edit/:id" element={<CustomerEdit />} />
          <Route path="orders" element={<OrderList />} />
          <Route path="orders/add" element={<OrderAdd />} />
          <Route path="orders/edit/:id" element={<OrderEdit />} />
          <Route path="suppliers" element={<SupplierList />} />
          <Route path="suppliers/add" element={<SupplierAdd />} />
          <Route path="suppliers/edit/:id" element={<SupplierEdit />} />
          <Route path="inventory" element={<InventoryList />} />
          <Route path="inventory/add" element={<InventoryAdd />} />
          <Route path="inventory/edit/:id" element={<InventoryEdit />} />
          <Route path="payments" element={<PaymentList />} />
          <Route path="about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
