<template>
  <!-- Original Navbar -->
  <nav class="fixed top-0 right-0 left-0 z-50 bg-black border-b border-gray-800 shadow-sm">
    <div class="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <!-- Logo -->
        <div class="flex-shrink-0">
          <router-link to="/" class="flex items-center space-x-2">
            <TpMark class="mr-1 h-8 text-white" />
            <span class="text-xl font-bold text-white">Terraza Pineda</span>
          </router-link>
        </div>

        <!-- Desktop Navigation -->
        <div class="hidden md:block">
          <div class="flex items-baseline ml-10 space-x-4">
            <router-link
              v-for="item in navigationItems"
              :key="item.name"
              :to="item.path"
              class="px-3 py-2 text-sm font-medium rounded-md border-b-2 transition-colors duration-200"
              :class="[
                $route.path === item.path
                  ? 'text-primary-300 border-primary-400'
                  : 'text-white border-transparent hover:text-primary-300 hover:border-primary-300'
              ]"
            >
              {{ item.name }}
            </router-link>
          </div>
        </div>

        <!-- User Menu / Auth Buttons -->
        <div class="hidden items-center space-x-4 md:flex">
          <template v-if="authStore.isAuthenticated">
            <router-link
              v-if="authStore.user && (authStore.user.is_staff || authStore.user.role === 'admin')"
              to="/dashboard"
              class="btn-primary"
            >
              Dashboard
            </router-link>
            <router-link
              v-else
              to="/mis-reservas"
              class="btn-primary"
            >
              Reservas
            </router-link>
            <!-- User avatar and popover for desktop -->
            <div class="relative" @mouseenter="cancelCloseDesktop; openUserMenuDesktop" @mouseleave="closeUserMenuDesktop">
              <button @click="openUserMenuDesktop" data-user-menu aria-label="Menú de usuario" :aria-expanded="showUserMenuDesktop" class="flex items-center justify-center w-9 h-9 rounded-full bg-accent-600 border-2 border-white shadow overflow-hidden">
                <img
                  v-if="authStore.user?.profile?.image && !String(authStore.user.profile.image).includes('default_user')"
                  :src="authStore.user.profile.image"
                  :alt="authStore.user.first_name"
                  class="w-full h-full object-cover rounded-full"
                />
                <span v-else-if="authStore.user?.first_name && authStore.user?.last_name" class="text-white text-sm font-bold">
                  {{ authStore.user.first_name.charAt(0).toUpperCase() + authStore.user.last_name.charAt(0).toUpperCase() }}
                </span>
                <span v-else class="text-base font-bold text-white"><i class="fa-regular fa-user"></i></span>
              </button>
              <span v-if="unreadCount > 0" class="pointer-events-none flex absolute -top-1 -right-1 justify-center items-center px-1 h-5 text-xs font-bold text-white bg-red-500 rounded-full border-2 border-black min-w-5">
                {{ unreadCount > 99 ? '99+' : unreadCount }}
              </span>
              
              <!-- User Dropdown Menu -->
              <Transition name="dropdown">
                <div
                  v-if="showUserMenuDesktop"
                  ref="userMenuRef"
                  @mouseenter="cancelCloseDesktop"
                  @mouseleave="closeUserMenuDesktop"
                  class="absolute right-0 z-50 mt-2 w-72 bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden"
                >
                  <!-- Header -->
                  <div class="flex items-center gap-3 px-5 py-4 bg-gradient-to-br from-gray-900 to-black">
                    <div class="relative flex-shrink-0">
                      <div class="flex items-center justify-center w-11 h-11 rounded-full bg-accent-600 overflow-hidden">
                        <img
                          v-if="authStore.user?.profile?.image && !String(authStore.user.profile.image).includes('default_user')"
                          :src="authStore.user.profile.image"
                          class="w-full h-full object-cover"
                        />
                        <span v-else class="text-sm font-bold text-white">{{ userInitials }}</span>
                      </div>
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="text-sm font-bold text-white truncate">{{ userName }}</div>
                      <div class="text-xs text-gray-400 truncate">{{ user?.email }}</div>
                    </div>
                  </div>

                  <div class="py-2">
                    <!-- Perfil -->
                    <router-link to="/perfil" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50">
                      <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0">
                        <i class="fa-solid fa-user text-gray-500 text-xs"></i>
                      </div>
                      <span class="font-medium">Perfil</span>
                    </router-link>

                    <!-- Mis Reservas (non-staff only) -->
                    <router-link
                      v-if="!(authStore.user && (authStore.user.is_staff || authStore.user.role === 'admin'))"
                      to="/mis-reservas"
                      class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0">
                        <i class="fa-solid fa-calendar-check text-gray-500 text-xs"></i>
                      </div>
                      <span class="font-medium">Mis Reservas</span>
                    </router-link>

                    <!-- Admin section -->
                    <template v-if="authStore.user && (authStore.user.is_staff || authStore.user.role === 'admin')">
                      <div class="mx-4 my-1.5 border-t border-gray-100"></div>
                      <div class="px-4 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Admin</div>
                      <router-link to="/dashboard" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50">
                        <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0"><i class="fa-solid fa-tachometer-alt text-gray-500 text-xs"></i></div>
                        <span class="font-medium">Dashboard</span>
                      </router-link>
                      <router-link to="/reservas" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50">
                        <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0"><i class="fa-solid fa-calendar-alt text-gray-500 text-xs"></i></div>
                        <span class="font-medium">Reservas</span>
                      </router-link>
                      <router-link to="/actividad" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50">
                        <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0"><i class="fa-solid fa-list-alt text-gray-500 text-xs"></i></div>
                        <span class="font-medium">Actividad</span>
                      </router-link>
                      <router-link to="/configuracion" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50">
                        <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0"><i class="fa-solid fa-sliders text-gray-500 text-xs"></i></div>
                        <span class="font-medium">Configuración</span>
                      </router-link>
                    </template>

                    <!-- Notifications row -->
                    <div class="mx-4 my-1.5 border-t border-gray-100"></div>
                    <button
                      @click="router.push('/perfil?notifications=true')"
                      class="flex items-center gap-3 px-4 py-2.5 w-full text-sm text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <div class="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0">
                        <i class="fa-solid fa-bell text-gray-500 text-xs"></i>
                        <div v-if="unreadCount > 0" class="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
                      </div>
                      <span class="font-medium">Notificaciones</span>
                      <span v-if="unreadCount > 0" class="ml-auto inline-flex items-center px-2 py-0.5 text-xs font-semibold text-white bg-red-500 rounded-full">{{ unreadCount }}</span>
                    </button>
                  </div>

                  <!-- Logout -->
                  <div class="border-t border-gray-100 p-3">
                    <button
                      @click="handleLogout"
                      class="flex items-center gap-3 px-3 py-2.5 w-full text-sm font-medium text-red-600 rounded-xl transition-colors hover:bg-red-50"
                    >
                      <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-red-50 flex-shrink-0">
                        <i class="fa-solid fa-sign-out-alt text-red-500 text-xs"></i>
                      </div>
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </Transition>
            </div>
          </template>
          <template v-else>
            <router-link to="/login" class="px-4 text-white btn hover:text-primary-300">Iniciar sesión</router-link>
            <router-link to="/registrar" class="px-4 btn-primary">Crear cuenta</router-link>
          </template>
        </div>

        <!-- Mobile menu button and user avatar -->
        <div class="flex gap-2 items-center md:hidden">
          <template v-if="authStore.isAuthenticated">
            <div class="relative" @mouseenter="cancelCloseMobile; openUserMenuMobile" @mouseleave="closeUserMenuMobile">
              <button
                @click="openUserMenuMobile"
                data-user-menu-mobile
                aria-label="Menú de usuario"
                :aria-expanded="showUserMenuMobile"
                class="flex items-center justify-center w-9 h-9 rounded-full bg-accent-600 border-2 border-white shadow overflow-hidden"
              >
                <img
                  v-if="authStore.user?.profile?.image && !String(authStore.user.profile.image).includes('default_user')"
                  :src="authStore.user.profile.image"
                  :alt="authStore.user.first_name"
                  class="w-full h-full object-cover rounded-full"
                />
                <span v-else-if="authStore.user?.first_name && authStore.user?.last_name" class="text-white text-sm font-bold">
                  {{ authStore.user.first_name.charAt(0).toUpperCase() + authStore.user.last_name.charAt(0).toUpperCase() }}
                </span>
                <span v-else class="text-base font-bold text-white"><i class="fa-regular fa-user"></i></span>
              </button>
              <span v-if="unreadCount > 0" class="pointer-events-none flex absolute -top-1 -right-1 justify-center items-center px-1 h-5 text-xs font-bold text-white bg-red-500 rounded-full border-2 border-black min-w-5">
                {{ unreadCount > 99 ? '99+' : unreadCount }}
              </span>
              
              <!-- Mobile User Dropdown Menu -->
              <Transition name="dropdown">
                <div
                  v-if="showUserMenuMobile"
                  ref="userMenuMobileRef"
                  @mouseenter="cancelCloseMobile"
                  @mouseleave="closeUserMenuMobile"
                  class="absolute right-0 z-50 mt-2 w-72 bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden"
                >
                  <!-- Header -->
                  <div class="flex items-center gap-3 px-5 py-4 bg-gradient-to-br from-gray-900 to-black">
                    <div class="relative flex-shrink-0">
                      <div class="flex items-center justify-center w-11 h-11 rounded-full bg-accent-600 overflow-hidden">
                        <img
                          v-if="authStore.user?.profile?.image && !String(authStore.user.profile.image).includes('default_user')"
                          :src="authStore.user.profile.image"
                          class="w-full h-full object-cover"
                        />
                        <span v-else class="text-sm font-bold text-white">{{ userInitials }}</span>
                      </div>
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="text-sm font-bold text-white truncate">{{ userName }}</div>
                      <div class="text-xs text-gray-400 truncate">{{ user?.email }}</div>
                    </div>
                  </div>

                  <div class="py-2">
                    <!-- Perfil -->
                    <router-link to="/perfil" @click="closeUserMenuMobile" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50">
                      <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0">
                        <i class="fa-solid fa-user text-gray-500 text-xs"></i>
                      </div>
                      <span class="font-medium">Perfil</span>
                    </router-link>

                    <!-- Mis Reservas (non-staff only) -->
                    <router-link
                      v-if="!(authStore.user && (authStore.user.is_staff || authStore.user.role === 'admin'))"
                      to="/mis-reservas"
                      @click="closeUserMenuMobile"
                      class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0">
                        <i class="fa-solid fa-calendar-check text-gray-500 text-xs"></i>
                      </div>
                      <span class="font-medium">Mis Reservas</span>
                    </router-link>

                    <!-- Admin section -->
                    <template v-if="authStore.user && (authStore.user.is_staff || authStore.user.role === 'admin')">
                      <div class="mx-4 my-1.5 border-t border-gray-100"></div>
                      <div class="px-4 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Admin</div>
                      <router-link to="/dashboard" @click="closeUserMenuMobile" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50">
                        <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0"><i class="fa-solid fa-tachometer-alt text-gray-500 text-xs"></i></div>
                        <span class="font-medium">Dashboard</span>
                      </router-link>
                      <router-link to="/reservas" @click="closeUserMenuMobile" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50">
                        <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0"><i class="fa-solid fa-calendar-alt text-gray-500 text-xs"></i></div>
                        <span class="font-medium">Reservas</span>
                      </router-link>
                      <router-link to="/actividad" @click="closeUserMenuMobile" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50">
                        <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0"><i class="fa-solid fa-list-alt text-gray-500 text-xs"></i></div>
                        <span class="font-medium">Actividad</span>
                      </router-link>
                      <router-link to="/configuracion" @click="closeUserMenuMobile" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50">
                        <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0"><i class="fa-solid fa-sliders text-gray-500 text-xs"></i></div>
                        <span class="font-medium">Configuración</span>
                      </router-link>
                    </template>

                    <!-- Notifications row -->
                    <div class="mx-4 my-1.5 border-t border-gray-100"></div>
                    <button
                      @click="router.push('/perfil?notifications=true'); closeUserMenuMobile()"
                      class="flex items-center gap-3 px-4 py-2.5 w-full text-sm text-gray-700 transition-colors hover:bg-gray-50"
                    >
                      <div class="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 flex-shrink-0">
                        <i class="fa-solid fa-bell text-gray-500 text-xs"></i>
                        <div v-if="unreadCount > 0" class="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
                      </div>
                      <span class="font-medium">Notificaciones</span>
                      <span v-if="unreadCount > 0" class="ml-auto inline-flex items-center px-2 py-0.5 text-xs font-semibold text-white bg-red-500 rounded-full">{{ unreadCount }}</span>
                    </button>
                  </div>

                  <!-- Logout -->
                  <div class="border-t border-gray-100 p-3">
                    <button
                      @click="handleLogout(); closeUserMenuMobile()"
                      class="flex items-center gap-3 px-3 py-2.5 w-full text-sm font-medium text-red-600 rounded-xl transition-colors hover:bg-red-50"
                    >
                      <div class="flex items-center justify-center w-8 h-8 rounded-lg bg-red-50 flex-shrink-0">
                        <i class="fa-solid fa-sign-out-alt text-red-500 text-xs"></i>
                      </div>
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </Transition>
            </div>
          </template>
          <button
            @click="openMobileSidebar"
            class="inline-flex justify-center items-center w-11 h-11 text-white rounded-md hover:text-primary-300 hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-400"
            :aria-expanded="showMobileSidebar"
            ref="hamburgerButtonRef"
          >
            <span class="sr-only">Abrir menú</span>
            <i class="text-xl fa-solid fa-bars"></i>
          </button>
        </div>

        <!-- Mobile menu: move outside the flex row, make it fixed below navbar, full width -->
        <div
          v-show="isMobileMenuOpen"
          ref="mobileMenuRef"
          class="fixed right-0 left-0 z-40 bg-black border-t border-gray-800 md:hidden"
          style="top: 64px;"
        >
          <div class="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <router-link
              v-for="item in navigationItems"
              :key="item.name"
              :to="item.path"
              class="block px-3 py-2 text-base font-medium rounded-md border-b-2 transition-colors duration-200"
              :class="[
                $route.path === item.path
                  ? 'text-primary-300 border-primary-300'
                  : 'text-white border-transparent hover:text-primary-300 hover:border-primary-300'
              ]"
              @click="closeMobileMenu"
            >
              {{ item.name }}
            </router-link>
            <template v-if="authStore.isAuthenticated">
              <router-link v-if="!(authStore.user && (authStore.user.is_staff || authStore.user.role === 'admin'))" to="/mis-reservas" class="block px-3 py-2 text-base font-medium text-white rounded-md border-b-2 hover:text-primary-300 hover:border-primary-300" @click="closeMobileMenu">Reservas</router-link>
              <router-link v-if="authStore.user && (authStore.user.is_staff || authStore.user.role === 'admin')" to="/dashboard" class="block px-3 py-2 text-base font-medium text-white rounded-md border-b-2 hover:text-primary-300 hover:border-primary-300" @click="closeMobileMenu">Dashboard</router-link>
              <button @click="handleLogout" class="block px-3 py-2 w-full text-base font-medium text-left text-white rounded-md border-b-2 hover:text-primary-300 hover:border-primary-300">Cerrar sesión</button>
            </template>
            <template v-else>
              <router-link
                to="/login"
                class="block px-3 py-2 text-base font-medium text-white rounded-md border-b-2 hover:text-primary-400 hover:border-primary-400"
                @click="closeMobileMenu"
              >
                Iniciar Sesión
              </router-link>
              <router-link
                to="/registrar"
                class="block px-3 py-2 text-base font-medium text-white rounded-md border-b-2 hover:text-primary-300 hover:border-primary-300"
                @click="closeMobileMenu"
              >
                Registrar
              </router-link>
            </template>
          </div>
        </div>
      </div>
    </div>
  </nav>

  <!-- Mobile Sidebar Overlay -->
  <div 
    v-if="showMobileSidebar" 
    class="fixed inset-0 z-40 bg-black bg-opacity-50 md:hidden"
    @click="closeMobileSidebar"
  ></div>
  
  <!-- Mobile Sidebar -->
  <div
    class="fixed top-0 left-0 z-50 w-80 h-full bg-black transition-[transform,visibility] duration-300 ease-in-out transform md:hidden flex flex-col max-w-[85vw]"
    :class="showMobileSidebar ? 'translate-x-0' : '-translate-x-full invisible'"
  >
    <!-- Sidebar Header -->
    <div class="flex justify-between items-center p-6 border-b border-gray-700">
      <div class="flex items-center space-x-3">
        <div class="flex justify-center items-center w-10 h-10">
          <img src="/tp-white.svg" alt="Terraza Pineda Logo" class="w-8 h-8" />
  </div>
        <div>
          <div class="text-xl font-bold text-white">Terraza Pineda</div>
          <div class="text-xs text-gray-400">Celebra tus eventos con nosotros</div>
        </div>
      </div>
      <button 
        @click="closeMobileSidebar"
        aria-label="Cerrar menú"
        class="w-11 h-11 text-gray-300 hover:text-white"
      >
        <i class="text-xl fa-solid fa-times"></i>
      </button>
    </div>
    
    <!-- Sidebar Content -->
    <div class="flex overflow-hidden flex-col flex-1">
      <!-- User Profile (only if logged in) -->
      <div v-if="authStore.isAuthenticated" class="p-6 border-b border-gray-700">
        <div class="flex items-center space-x-3">
          <div class="relative">
            <!-- User Image or Initials Circle -->
            <div v-if="false" class="overflow-hidden w-12 h-12 rounded-full">
              <img 
                :src="user.profile.image" 
                :alt="`${userName} Profile`" 
                class="object-cover w-full h-full"
              />
            </div>
            <div v-else class="flex justify-center items-center w-12 h-12 bg-accent-600 rounded-full">
              <span class="text-lg font-bold text-white">{{ userInitials }}</span>
  </div>
            <!-- Notification indicator -->
            <div v-if="unreadCount > 0" class="flex absolute -top-1 -right-1 justify-center items-center w-4 h-4 bg-red-500 rounded-full">
              <span class="text-xs font-bold text-white">{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
    </div>
  </div>
          <div class="flex-1">
            <router-link 
              to="/perfil" 
              class="block text-lg font-bold text-white transition-colors cursor-pointer hover:text-primary-400"
            >
              {{ userName }}
            </router-link>
            <div class="text-sm text-gray-400">{{ userRole }}</div>
            <div v-if="user && user.email" class="text-xs text-gray-500 truncate">{{ user.email }}</div>
            <div v-if="user && user.phone" class="text-xs text-gray-500">{{ user.phone }}</div>
            <div v-if="user && user.profile && user.profile.pid" class="text-xs text-gray-600">ID: {{ user.profile.pid }}</div>
          </div>
          <div class="flex flex-col space-y-2">
            <!-- Notification icon -->
            <button 
              @click="router.push('/perfil?notifications=true'); closeMobileSidebar()"
              class="relative p-2 text-gray-400 transition-colors hover:text-white"
              title="Ver Notificaciones"
            >
              <i class="text-lg fa-solid fa-bell"></i>
              <span v-if="unreadCount > 0" class="flex absolute -top-1 -right-1 justify-center items-center px-1 h-4 text-xs font-bold text-white bg-red-500 rounded-full min-w-4">
                {{ unreadCount > 9 ? '9+' : unreadCount }}
              </span>
            </button>
            <!-- Logout button -->
            <button 
              @click="handleLogout"
              class="p-2 text-gray-400 transition-colors hover:text-red-400"
              title="Cerrar Sesión"
            >
              <i class="text-lg fa-solid fa-sign-out-alt"></i>
</button>
    </div>
  </div>
</div>

      <!-- Navigation Menu -->
      <div class="overflow-y-auto flex-1">
        <nav class="p-4 space-y-2">
          <!-- Public Navigation Items -->
          <router-link
            v-for="item in publicNavigationItems"
            :key="item.name"
            :to="item.path"
            @click="closeMobileSidebar"
            class="flex items-center px-4 py-3 text-gray-300 rounded-lg transition-colors hover:bg-gray-800 hover:text-white"
            active-class=""
            exact-active-class="text-white bg-gray-800"
          >
            <i :class="getNavigationIcon(item.name) + ' mr-3 text-lg'"></i>
            <span class="text-base">{{ item.name }}</span>
          </router-link>
          
          <!-- Authenticated Navigation Items -->
          <template v-if="authStore.isAuthenticated">
            <div class="my-2 border-t border-gray-700"></div>
            <router-link
              v-for="item in filteredAuthenticatedItems"
              :key="item.name"
              :to="item.path"
              @click="closeMobileSidebar"
              class="flex items-center px-4 py-3 text-gray-300 rounded-lg transition-colors hover:bg-gray-800 hover:text-white"
              active-class=""
              exact-active-class="text-white bg-gray-800"
            >
              <i :class="getNavigationIcon(item.name) + ' mr-3 text-lg'"></i>
              <span class="text-base">{{ item.name }}</span>
            </router-link>
          </template>
        </nav>
      </div>
      
      <!-- Sidebar Footer -->
      <div class="p-6 border-t border-gray-700">
        <!-- Not logged in user actions -->
        <template v-if="!authStore.isAuthenticated">
          <div class="space-y-2">
            <button 
              @click="goToPage('/login'); closeMobileSidebar()"
              class="flex justify-center items-center px-4 py-3 w-full text-white bg-primary-600 rounded-lg transition-colors hover:bg-primary-700"
            >
              <i class="mr-3 text-lg fa-solid fa-sign-in-alt"></i>
              <span class="text-base font-medium">Iniciar Sesión</span>
            </button>
            <button 
              @click="goToPage('/registrar'); closeMobileSidebar()"
              class="flex justify-center items-center px-4 py-3 w-full text-white rounded-lg border-2 border-white/60 transition-colors hover:bg-white/10"
            >
              <i class="mr-3 text-lg fa-solid fa-user-plus"></i>
              <span class="text-base font-medium">Registrarse</span>
      </button>
          </div>
        </template>
      </div>
    </div>
  </div>


</template>

<script setup>
import TpMark from '@/components/TpMark.vue'
import { ref, onMounted, onBeforeUnmount, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { roleLabel } from '@/utils/roles'

const router = useRouter()
const authStore = useAuthStore()

// Mobile sidebar state
const showMobileSidebar = ref(false)

// Mobile menu state
const isMobileMenuOpen = ref(false)
const mobileMenuRef = ref(null)
const hamburgerButtonRef = ref(null)

// Desktop user menu state
const showUserMenuDesktop = ref(false)
const userMenuRef = ref(null)
let desktopCloseTimeout = null

// Mobile user menu state
const showUserMenuMobile = ref(false)
const userMenuMobileRef = ref(null)
let mobileCloseTimeout = null

// User profile state
const user = ref(null)

// Notifications state — count is shared via store
const unreadCount = computed(() => authStore.unreadNotificationsCount)
const notifications = ref([])
const lastFiveNotifications = computed(() => {
  return notifications.value.slice(0, 5)
})
let notificationPollInterval = null

// Fetch notifications
const fetchNotifications = async () => {
  if (!authStore.isAuthenticated) return

  try {
    const { getNotifications } = await import('@/services/api')
    const response = await getNotifications()
    const data = response.data
    const notificationsList = Array.isArray(data) ? data : (data.results || [])
    notifications.value = notificationsList
    authStore.setUnreadCount(notificationsList.filter(n => !n.read).length)
  } catch (error) {
    console.error('[Navbar] Error fetching notifications:', error)
  }
}

// Format notification date
const formatNotificationDate = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffInHours = (now - date) / (1000 * 60 * 60)
  
  if (diffInHours < 1) {
    return 'Hace unos minutos'
  } else if (diffInHours < 24) {
    return `Hace ${Math.floor(diffInHours)} horas`
  } else {
    const diffInDays = Math.floor(diffInHours / 24)
    return `Hace ${diffInDays} día${diffInDays > 1 ? 's' : ''}`
  }
}

// Navigation items
const navigationItems = [
  { name: 'Inicio', path: '/' },
  { name: 'Precios', path: '/precios' },
  { name: 'Reservar', path: '/reservar' },
  { name: 'Fotos', path: '/fotos' },
  { name: 'Reglamento', path: '/reglamento' },
  { name: 'Preguntas', path: '/preguntas-frecuentes' },
]

// Public navigation items (always visible)
const publicNavigationItems = [
  { name: 'Inicio', path: '/' },
  { name: 'Precios', path: '/precios' },
  { name: 'Reservar', path: '/reservar' },
  { name: 'Fotos', path: '/fotos' },
  { name: 'Reglamento', path: '/reglamento' },
  { name: 'Preguntas', path: '/preguntas-frecuentes' },
]

// Authenticated navigation items (only for logged in users)
const authenticatedNavigationItems = [
  { name: 'Mis Reservas', path: '/mis-reservas', condition: 'non-staff' },
  { name: 'Dashboard', path: '/dashboard', condition: 'staff' },
  { name: 'Reservas', path: '/reservas', condition: 'staff' },
  { name: 'Actividad', path: '/actividad', condition: 'staff' },
  { name: 'Configuración', path: '/configuracion', condition: 'staff' },
]

// Get user from auth store and localStorage
onMounted(async () => {
  if (authStore.user) {
    user.value = authStore.user
  } else {
    // Try to get user from localStorage as fallback
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        user.value = JSON.parse(storedUser)
      } catch (error) {
        console.error('Error parsing user from localStorage:', error)
      }
    }
  }
  
  // Fetch notifications if authenticated
  if (authStore.isAuthenticated) {
    await fetchNotifications()
  }
})

// Watch auth state to fetch notifications when user logs in/out
watch(() => authStore.isAuthenticated, (isAuth) => {
  if (isAuth) {
    fetchNotifications()
    clearInterval(notificationPollInterval)
    notificationPollInterval = setInterval(fetchNotifications, 60_000)
  } else {
    notifications.value = []
    authStore.setUnreadCount(0)
    clearInterval(notificationPollInterval)
  }
})

// Watch for changes in auth store user
watch(() => authStore.user, (newUser) => {
  if (newUser) {
    user.value = newUser
  }
}, { immediate: true })

// Computed properties for user display
const userName = computed(() => {
  if (!user.value) return 'Usuario'
  
  if (user.value.first_name && user.value.last_name) {
    return `${user.value.first_name} ${user.value.last_name}`
  } else if (user.value.first_name) {
    return user.value.first_name
  } else if (user.value.username) {
    return user.value.username
  } else if (user.value.email) {
    return user.value.email.split('@')[0]
  }
  
  return 'Usuario'
})

const userRole = computed(() => roleLabel(user.value))

const userInitials = computed(() => {
  if (!user.value) return 'U'
  
  if (user.value.first_name && user.value.last_name) {
    return `${user.value.first_name.charAt(0)}${user.value.last_name.charAt(0)}`.toUpperCase()
  } else if (user.value.first_name) {
    return user.value.first_name.charAt(0).toUpperCase()
  } else if (user.value.username) {
    return user.value.username.charAt(0).toUpperCase()
  } else if (user.value.email) {
    return user.value.email.charAt(0).toUpperCase()
  }
  
  return 'U'
})

// Filter authenticated navigation items based on user role
const filteredAuthenticatedItems = computed(() => {
  if (!authStore.isAuthenticated) return []
  
  const isStaff = authStore.user && (authStore.user.is_staff || authStore.user.role === 'admin')
  return authenticatedNavigationItems.filter(item => {
    if (item.condition === 'staff') return isStaff
    if (item.condition === 'non-staff') return !isStaff
    return true
  })
})

// Navigation functions
const goToPage = (path) => {
  router.push(path)
}

const handleLogout = () => {
  authStore.logout(router)
}

// Mobile sidebar functions
const openMobileSidebar = () => {
  showMobileSidebar.value = true
}

const closeMobileSidebar = () => {
  showMobileSidebar.value = false
}

// Mobile menu functions
const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

// User menu functions
const openUserMenuDesktop = () => {
  showUserMenuDesktop.value = true
}

const closeUserMenuDesktop = () => {
  desktopCloseTimeout = setTimeout(() => {
    showUserMenuDesktop.value = false
  }, 100)
}

const cancelCloseDesktop = () => {
  if (desktopCloseTimeout) {
    clearTimeout(desktopCloseTimeout)
    desktopCloseTimeout = null
  }
}

const openUserMenuMobile = () => {
  showUserMenuMobile.value = true
}

const closeUserMenuMobile = () => {
  mobileCloseTimeout = setTimeout(() => {
    showUserMenuMobile.value = false
  }, 100)
}

const cancelCloseMobile = () => {
  if (mobileCloseTimeout) {
    clearTimeout(mobileCloseTimeout)
    mobileCloseTimeout = null
  }
}

// Helper function to get navigation icons
const getNavigationIcon = (name) => {
  const iconMap = {
    'Inicio': 'fa-solid fa-home',
    'Precios': 'fa-solid fa-tags',
    'Reservar': 'fa-solid fa-calendar-plus',
    'Fotos': 'fa-solid fa-images',
    'Reglamento': 'fa-solid fa-file-contract',
    'Preguntas': 'fa-solid fa-question-circle',
    'Mis Reservas': 'fa-solid fa-calendar-check',
    'Reservas': 'fa-solid fa-calendar-alt',
    'Dashboard': 'fa-solid fa-tachometer-alt',
    'Actividad': 'fa-solid fa-list-alt',
    'Configuración': 'fa-solid fa-sliders'
  }
  return iconMap[name] || 'fa-solid fa-link'
}

// Click outside handler
function handleClickOutside(event) {
  // Mobile sidebar
  if (showMobileSidebar.value && !event.target.closest('.fixed.top-0.left-0.z-50.w-80')) {
    showMobileSidebar.value = false;
  }
  // Mobile user menu
  if (mobileMenuRef.value && !mobileMenuRef.value.contains(event.target)) {
    isMobileMenuOpen.value = false;
  }
  // Mobile nav menu
  if (
    isMobileMenuOpen.value &&
    mobileMenuRef.value &&
    !mobileMenuRef.value.contains(event.target) &&
    hamburgerButtonRef.value &&
    !hamburgerButtonRef.value.contains(event.target)
  ) {
    isMobileMenuOpen.value = false;
  }
  // Desktop user menu
  if (
    showUserMenuDesktop.value &&
    userMenuRef.value &&
    !userMenuRef.value.contains(event.target) &&
    !event.target.closest('button[data-user-menu]')
  ) {
    showUserMenuDesktop.value = false;
  }
  // Mobile user menu
  if (
    showUserMenuMobile.value &&
    userMenuMobileRef.value &&
    !userMenuMobileRef.value.contains(event.target) &&
    !event.target.closest('button[data-user-menu-mobile]')
  ) {
    showUserMenuMobile.value = false;
  }
}

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside)
  if (authStore.isAuthenticated) {
    notificationPollInterval = setInterval(fetchNotifications, 60_000)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleClickOutside)
  clearInterval(notificationPollInterval)
})
</script>

<style scoped>
.dropdown-enter-active, .dropdown-leave-active { transition: opacity 0.15s ease, transform 0.15s ease; }
.dropdown-enter-from, .dropdown-leave-to { opacity: 0; transform: translateY(-6px) scale(0.97); }
</style>

