import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, test, expect, vi } from 'vitest'
import BlogDetailPage from './BlogDetailPage'

const sampleBlog = {
  id: '69ca37cc1234567890abcdef',
  title: 'The Single Responsibility Principle',
  author: 'Robert C. Martin',
  url: 'https://blog.cleancoder.com/example',
  likes: 3,
  user: {
    id: 'user-creator',
    username: 'creator_user',
    name: 'Matti Luukkainen'
  }
}

const renderWithRouter = ({
  blog = sampleBlog,
  user = null,
  onLike = vi.fn(),
  onDelete = vi.fn()
} = {}) => {
  return render(
    <MemoryRouter initialEntries={[`/blogs/${blog.id}`]}>
      <Routes>
        <Route
          path="/blogs/:id"
          element={
            <BlogDetailPage
              blogs={[blog]}
              user={user}
              onLike={onLike}
              onDelete={onDelete}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  )
}

describe('5.27 BlogDetailPage view tests', () => {
  test('shows blog info and likes to unauthenticated users without buttons', () => {
    renderWithRouter({ user: null })

    expect(
      screen.getByText(/Robert C\. Martin: The Single Responsibility Principle/i)
    ).toBeDefined()
    expect(screen.getByText(/https:\/\/blog\.cleancoder\.com\/example/i)).toBeDefined()
    expect(screen.getByText(/likes 3/i)).toBeDefined()
    expect(screen.queryByRole('button', { name: /like/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /remove/i })).toBeNull()
  })

  test('shows only like button to authenticated non-creator users', async () => {
    const onLike = vi.fn()
    const otherUser = {
      id: 'user-other',
      username: 'other_user',
      name: 'Other Developer'
    }

    renderWithRouter({ user: otherUser, onLike })

    const likeButton = screen.getByRole('button', { name: /like/i })
    expect(likeButton).toBeDefined()
    expect(screen.queryByRole('button', { name: /remove/i })).toBeNull()

    await userEvent.click(likeButton)
    expect(onLike).toHaveBeenCalledTimes(1)
  })

  test('shows both like and remove buttons to the blog creator', async () => {
    const onLike = vi.fn()
    const onDelete = vi.fn()
    const creatorUser = {
      id: 'user-creator',
      username: 'creator_user',
      name: 'Matti Luukkainen'
    }

    renderWithRouter({ user: creatorUser, onLike, onDelete })

    const likeButton = screen.getByRole('button', { name: /like/i })
    const removeButton = screen.getByRole('button', { name: /remove/i })

    expect(likeButton).toBeDefined()
    expect(removeButton).toBeDefined()

    await userEvent.click(likeButton)
    expect(onLike).toHaveBeenCalledTimes(1)

    await userEvent.click(removeButton)
    expect(onDelete).toHaveBeenCalledTimes(1)
  })
})