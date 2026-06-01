export default defineNuxtRouteMiddleware(() => {
  const { user, loading } = useAuthSingleton()

  if (loading.value) {
    return
  }

  if (!user.value) {
    return navigateTo('/login')
  }

  if (user.value.role !== 'admin') {
    return navigateTo('/')
  }
})
