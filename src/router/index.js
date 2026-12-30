import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import Login from '@/views/Login.vue'
import Dashboard from '@/views/Dashboard.vue'
import Reserve from '@/views/Reserve.vue'
import Faq from '@/views/Faq.vue'
import Reglamento from '@/views/Reglamento.vue'
import Register from '@/views/Register.vue'
import Gallery from '@/views/Gallery.vue'
import PerfilUsuario from '@/views/auth/PerfilUsuario.vue'
import MisReservas from '@/views/auth/MisReservas.vue'
import DetalleReserva from '@/views/auth/DetalleReserva.vue'
import VerifyEmail from '@/views/auth/VerifyEmail.vue'
import ActivateAccount from '@/views/auth/ActivateAccount.vue'
import ForgotPassword from '@/views/auth/ForgotPassword.vue'
import ResetPassword from '@/views/auth/ResetPassword.vue'
import VincularReserva from '@/views/auth/VincularReserva.vue'
import { useAuthStore } from '@/stores/auth'
import { isAdmin } from '@/utils/roles'
import { updateHead } from '@/utils/seo'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: 'Login' }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { title: 'Dashboard', requiresStaff: true }
  },
  {
    path: '/reservar',
    name: 'Reserve',
    component: Reserve,
    meta: { title: 'Reservar' }
  },
  {
    path: '/fotos',
    name: 'Gallery',
    component: Gallery,
    meta: { title: 'Galería de Fotos' }
  },
  {
    path: '/preguntas-frecuentes',
    name: 'Faq',
    component: Faq,
    meta: { title: 'Preguntas Frecuentes' },
    alias: '/faq'
  },
  {
    path: '/precios',
    name: 'Precios',
    component: () => import('@/views/Prices.vue'),
    meta: { title: 'Precios' }
  },
  {
    path: '/reglamento',
    name: 'Reglamento',
    component: Reglamento,
    meta: { title: 'Reglamento' }
  },
  {
    path: '/registrar',
    name: 'Register',
    component: Register,
    meta: { title: 'Registrar' }
  },
  {
    path: '/perfil',
    name: 'PerfilUsuario',
    component: PerfilUsuario,
    meta: { title: 'Perfil de Usuario', requiresAuth: true }
  },
  {
    path: '/mis-reservas',
    name: 'MisReservas',
    component: MisReservas,
    meta: { title: 'Mis Reservas', requiresAuth: true }
  },
  {
    path: '/mis-reservas',
    name: 'MisReservasAlt',
    component: MisReservas,
    meta: { title: 'Reservas', requiresAuth: true }
  },
  {
    path: '/detalle-reserva/:id',
    name: 'DetalleReserva',
    component: DetalleReserva,
    meta: { title: 'Detalle de Reserva', requiresAuth: true }
  },
  {
    path: '/register',
    redirect: '/registrar'
  },
  // Email verification and activation routes
  {
    path: '/auth/verify-email',
    name: 'VerifyEmail',
    component: VerifyEmail,
    meta: { title: 'Verificar Email' }
  },
  {
    path: '/auth/activate/:uid/:token',
    name: 'ActivateAccount',
    component: ActivateAccount,
    meta: { title: 'Activar Cuenta' }
  },
  {
    path: '/vincular/:token',
    name: 'VincularReserva',
    component: VincularReserva,
    meta: { title: 'Tu Reserva' }
  },
  {
    path: '/invitacion/:token',
    name: 'Invitacion',
    component: () => import('@/views/Invitation.vue'),
    meta: { title: 'Invitación' }
  },
  {
    path: '/auth/forgot-password',
    name: 'ForgotPassword',
    component: ForgotPassword,
    meta: { title: 'Restablecer Contraseña' }
  },
  {
    path: '/auth/reset-password/:uid/:token',
    name: 'ResetPassword',
    component: ResetPassword,
    meta: { title: 'Nueva Contraseña' }
  },
  {
    path: '/configuracion',
    name: 'Configuracion',
    component: () => import('@/views/Configuracion.vue'),
    meta: { title: 'Configuración', requiresStaff: true }
  },
  {
    path: '/metricas',
    name: 'Metricas',
    component: () => import('@/views/admin/Metricas.vue'),
    meta: { title: 'Métricas', requiresStaff: true }
  },
  {
    path: '/gastos',
    name: 'Gastos',
    component: () => import('@/views/admin/Gastos.vue'),
    meta: { title: 'Gastos', requiresStaff: true, requiresAdmin: true }
  },
  {
    path: '/catalogo/:seccion(paquetes|extras|lugares|reglamento|cupones)',
    name: 'Catalogo',
    component: () => import('@/views/admin/Catalogo.vue'),
    meta: { title: 'Catálogo', requiresStaff: true }
  },
  {
    path: '/catalogo',
    redirect: '/catalogo/paquetes'
  },
  {
    path: '/actividad',
    name: 'RegistroActividad',
    component: () => import('@/views/admin/RegistroActividad.vue'),
    meta: { title: 'Registro de Actividad', requiresStaff: true }
  },
  {
    path: '/reservas',
    name: 'Reservas',
    component: () => import('@/views/admin/Reservas.vue'),
    meta: { title: 'Reservas', requiresStaff: true }
  },
  {
    path: '/reservas/nueva',
    name: 'NuevaReserva',
    component: () => import('@/views/admin/NuevaReserva.vue'),
    meta: { title: 'Nueva Reserva', requiresStaff: true }
  },
  {
    path: '/usuarios',
    name: 'Usuarios',
    component: () => import('@/views/admin/Usuarios.vue'),
    meta: { title: 'Usuarios', requiresStaff: true, requiresAdmin: true }
  },
  {
    path: '/luces',
    name: 'SmartHome',
    component: () => import('@/views/admin/SmartHome.vue'),
    meta: { title: 'Control de Luces', requiresStaff: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else if (to.hash) {
      return { el: to.hash }
    } else {
      return { top: 0 }
    }
  }
})

const isStaffUser = (user) => !!user && (user.is_staff || user.role === 'admin')

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  const toLogin = { path: '/login', query: { next: to.fullPath } }

  // Redirect authenticated users away from login/register
  if ((to.path === '/login' || to.path === '/registrar') && authStore.isAuthenticated && authStore.user) {
    return '/dashboard'
  }

  if ((to.meta.requiresAuth || to.meta.requiresStaff) && !authStore.isAuthenticated) {
    return toLogin
  }

  if (to.meta.requiresStaff) {
    // Never show an admin page before knowing who the user is
    if (!authStore.user) await authStore.fetchUser()
    if (!authStore.user) return toLogin
    if (!isStaffUser(authStore.user)) {
      return to.path === '/dashboard' ? '/mis-reservas' : '/'
    }
  }

  if (to.meta.requiresAdmin && !isAdmin(authStore.user)) {
    await authStore.fetchUser() // the saved user can be from before the role changed
    if (!isAdmin(authStore.user)) return '/dashboard'
  }

  // Staff have their own version of the clients' pages
  if (isStaffUser(authStore.user)) {
    if (to.path === '/mis-reservas') return '/dashboard'
    if (to.path === '/reservar') return '/reservas/nueva'
  }
})

router.afterEach((to, from, failure) => { if (!failure) updateHead(to) })

export default router 