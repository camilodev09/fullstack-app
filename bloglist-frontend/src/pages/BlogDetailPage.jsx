import { useParams } from 'react-router-dom'
import { Paper, Typography, Button, Link as MuiLink, Stack } from '@mui/material'

const BlogDetailPage = ({ blogs, user, onLike, onDelete }) => {
  const { id } = useParams()
  const blog = blogs.find((item) => item.id === id)

  if (!blog) {
    return null
  }

  const blogUser = blog.user
  const blogUserId =
    typeof blogUser === 'object' && blogUser !== null
      ? blogUser.id || blogUser._id
      : blogUser

  const loggedUserId = user?.id || user?._id

  const isOwner = Boolean(
    user &&
      ((blogUserId && loggedUserId && String(blogUserId) === String(loggedUserId)) ||
        (typeof blogUser === 'object' &&
          blogUser?.username &&
          user?.username &&
          blogUser.username === user.username))
  )

  return (
    <Paper variant="outlined" sx={{ p: 3, mt: 2 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        {blog.author}: {blog.title}
      </Typography>

      <Typography variant="body1" sx={{ mb: 1.5 }}>
        <MuiLink
          href={blog.url}
          target="_blank"
          rel="noreferrer"
          underline="hover"
        >
          {blog.url}
        </MuiLink>
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Added by {typeof blogUser === 'object' ? blogUser?.name : ''}
      </Typography>

      <Stack direction="row" alignItems="center" spacing={1.5}>
        <Typography variant="body1">likes {blog.likes}</Typography>
        {user && (
          <Button
            type="button"
            size="small"
            variant="outlined"
            onClick={() => onLike(blog)}
          >
            like
          </Button>
        )}
        {isOwner && onDelete && (
          <Button
            type="button"
            size="small"
            variant="outlined"
            color="error"
            onClick={() => onDelete(blog)}
          >
            remove
          </Button>
        )}
      </Stack>
    </Paper>
  )
}

export default BlogDetailPage