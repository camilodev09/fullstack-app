import { useState, useEffect, useRef } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import BlogsPage from './pages/BlogsPage'
import LoginPage from './pages/LoginPage'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'
import BlogDetailPage from './pages/BlogDetailPage'
import CreateBlogPage from './pages/CreateBlogPage'
import { AppBar, Toolbar, Typography, Button, Container, Box } from '@mui/material'

const STORAGE_KEY = 'loggedBlogappUser'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const timeoutRef = useRef(null)
  const blogFormRef = useRef(null)
  const navigate = useNavigate()

  const notify = (message, type = 'success') => {
    setNotification({ message, type })

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      setNotification(null)
      timeoutRef.current = null
    }, 5000)
  }

  useEffect(() => {
    blogService.getAll().then((initialBlogs) => {
      setBlogs(initialBlogs)
    })
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem(STORAGE_KEY)
    if (loggedUserJSON) {
      const savedUser = JSON.parse(loggedUserJSON)
      setUser(savedUser)
      blogService.setToken(savedUser.token)
    }
  }, [])

  const handleLogin = async (credentials) => {
    try {
      const loggedUser = await loginService.login(credentials)
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedUser))
      blogService.setToken(loggedUser.token)
      setUser(loggedUser)
      setNotification(null)
      navigate('/')
    } catch {
      notify('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem(STORAGE_KEY)
    blogService.setToken(null)
    setUser(null)
    setNotification(null)
    navigate('/')
  }

  const handleCreateBlog = async (newBlogObject) => {
  try {
    const createdBlog = await blogService.create(newBlogObject)
    setBlogs(blogs.concat(createdBlog))
    notify(`a new blog ${createdBlog.title} by ${createdBlog.author} added`, 'success')
    navigate('/')
  } catch (error) {
    const errorMessage = error.response?.data?.error || 'failed to create blog'
    notify(errorMessage, 'error')
  }
 }

  const handleLikeBlog = async (blog) => {
    const userId =
      typeof blog.user === 'object' && blog.user !== null
        ? blog.user._id || blog.user.id
        : blog.user

    const updatedBlogPayload = {
      user: userId,
      likes: blog.likes + 1,
      author: blog.author,
      title: blog.title,
      url: blog.url
    }

    try {
      const returnedBlog = await blogService.update(blog.id, updatedBlogPayload)
      const blogToStore =
        typeof returnedBlog.user === 'object' && returnedBlog.user !== null
          ? returnedBlog
          : { ...returnedBlog, user: blog.user }

      setBlogs(blogs.map((item) => (item.id === blog.id ? blogToStore : item)))
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'failed to update likes'
      notify(errorMessage, 'error')
    }
  }

  const handleDeleteBlog = async (blog) => {
  const confirmed = window.confirm(`Remove blog ${blog.title} by ${blog.author}`)
  if (!confirmed) {
    return
  }

  try {
    await blogService.remove(blog.id)
    setBlogs(blogs.filter((item) => item.id !== blog.id))
    notify(`removed blog ${blog.title} by ${blog.author}`, 'success')
    navigate('/')
  } catch (error) {
    const errorMessage = error.response?.data?.error || 'failed to remove blog'
    notify(errorMessage, 'error')
  }
}

  return (
    <Box>
      <AppBar position="static" sx={{ marginBottom: 2 }}>
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h5" component="div" sx={{ flexGrow: 1 }}>
            Blog App
          </Typography>
          <Button color="inherit" component={Link} to="/">
            blogs
          </Button>
          {user && (
            <Button color="inherit" component={Link} to="/create">
              new blog
            </Button>
          )}
          {user ? (
            <Button color="inherit" type="button" onClick={handleLogout}>
              logout
            </Button>
          ) : (
            <Button color="inherit" component={Link} to="/login">
              login
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Container>
        <Notification notification={notification} />

        <Routes>
          <Route
            path="/"
            element={
              <BlogsPage
                blogs={blogs}
                user={user}
                onLike={handleLikeBlog}
                onDelete={handleDeleteBlog}
              />
            }
          />
          <Route
            path="/blogs/:id"
            element={
              <BlogDetailPage
                blogs={blogs}
                user={user}
                onLike={handleLikeBlog}
                onDelete={handleDeleteBlog}
              />
            }
          />
          <Route
            path="/login"
            element={
              <LoginPage
                notification={notification}
                handleLogin={handleLogin}
              />
            }
          />
          <Route
            path="/create"
            element={
              user ? (
                <CreateBlogPage createBlog={handleCreateBlog} />
              ) : (
                <LoginPage notification={notification} handleLogin={handleLogin} />
              )
            }
          />
        </Routes>
      </Container>
    </Box>
  )
}

export default App