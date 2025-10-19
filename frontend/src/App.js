import React, { Suspense, lazy } from 'react';
import { Route, Switch, Redirect } from 'wouter';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import { AuthProvider } from './contexts/AuthContext';
import './App.css';
import PostManagement from './pages/Admin/PostManagement/PostManagement';
import PostDetail from './components/Posts/PostDetail';

// Importar componentes con lazy loading
const Home = lazy(() => import('./pages/Home/Home'));
const LoginPage = lazy(() => import('./pages/Auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/Auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/Auth/ForgotPasswordPage'));
const Contact = lazy(() => import('./pages/Contact/Contact'));
const EditProfile = lazy(() => import('./components/Profile/EditProfile'));
const UserManagement = lazy(() => import('./pages/Admin/UserManagement/UserManagement'));
const RoleManagement = lazy(() => import('./pages/Admin/RoleManagement/RoleManagement'));
const Dashboard = lazy(() => import('./pages/Admin/Dashboard/Dashboard'));
const UserDashboard = lazy(() => import('./pages/User/Dashboard/UserDashboard'));
const PrivateRoute = lazy(() => import('./components/Auth/PrivateRoute'));
const AdminRoute = lazy(() => import('./components/Auth/AdminRoute'));
const UserRoute = lazy(() => import('./components/Auth/UserRoute'));
const AllPostsScreen = lazy(() => import('./pages/AllPostsScreen'));

// Componente de carga
const LoadingFallback = () => (
  <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
    <div className="spinner-border text-primary" role="status">
      <span className="visually-hidden">Cargando...</span>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <Navbar />
        <main className="main-content">
          <Suspense fallback={<LoadingFallback />}>
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/login" component={LoginPage} />
              <Route path="/register" component={RegisterPage} />
              <Route path="/forgot-password" component={ForgotPasswordPage} />
              <Route path="/contact" component={Contact} />
              <Route path="/posts/:id" component={PostDetail} />
              <Route path="/profile" component={props => <PrivateRoute component={EditProfile} {...props} />} />
              <Route path="/admin/users" component={props => <AdminRoute component={UserManagement} {...props} />} />
              <Route path="/admin/roles" component={props => <AdminRoute component={RoleManagement} {...props} />} />
              <Route path="/admin/dashboard" component={props => <AdminRoute component={Dashboard} {...props} />} />
              <Route path="/dashboard" component={props => <UserRoute component={UserDashboard} {...props} />} />
              <Route path="/admin/posts" component={props => <AdminRoute component={PostManagement} {...props} />} />
              <Route path="/posts" component={AllPostsScreen} />
            </Switch>
          </Suspense>
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
}

export default App;


