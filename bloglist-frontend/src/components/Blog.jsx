import { useState } from 'react'
import { Paper, Box, Typography, Button, Stack } from '@mui/material'

const Blog = ({ blog, user, onLike, onDelete }) => {
  const [visible, setVisible] = useState(false)

  const isCreator =
    blog.user &&
    user &&
    (blog.user.username === user.username || blog.user === user.id)

  return (
    <Paper
      variant="outlined"
      className="blog"
      sx={{ p: 1.5, mb: 1 }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
        <Typography variant="body1">
          {blog.title} {blog.author}
        </Typography>
        <Button
          type="button"
          size="small"
          variant="outlined"
          onClick={() => setVisible(!visible)}
        >
          {visible ? 'hide' : 'view'}
        </Button>
      </Stack>

      {visible && (
        <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          <Typography variant="body2">{blog.url}</Typography>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body2">likes {blog.likes}</Typography>
            <Button
              type="button"
              size="small"
              variant="outlined"
              onClick={() => onLike(blog)}
            >
              like
            </Button>
          </Stack>
          <Typography variant="body2">{blog.user?.name}</Typography>
          {isCreator && (
            <Box>
              <Button
                type="button"
                size="small"
                variant="outlined"
                color="error"
                onClick={() => onDelete(blog)}
              >
                remove
              </Button>
            </Box>
          )}
        </Box>
      )}
    </Paper>
  )
}

export default Blog