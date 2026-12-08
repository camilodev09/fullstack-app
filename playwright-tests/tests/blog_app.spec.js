import { test, expect, describe, beforeEach } from '@playwright/test'

const baseUrl = 'http://localhost:5173'
const backendUrl = 'http://localhost:3001'

const testUser = {
  name: 'Camilo Test',
  username: 'camilotest',
  password: 'password123',
}

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    // 1. Limpia la BD de prueba en el backend
    await request.post(`${backendUrl}/api/testing/reset`)

    // 2. Crea el usuario válido para probar el login
    await request.post(`${backendUrl}/api/users`, {
      data: testUser,
    })

    // 3. Carga el frontend
    await page.goto(baseUrl)
  })

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('log in to application')).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await page.locator('input[type="text"]').fill(testUser.username)
      await page.locator('input[type="password"]').fill(testUser.password)
      await page.getByRole('button', { name: 'login' }).click()

      await expect(page.getByText(`${testUser.name} logged in`)).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await page.locator('input[type="text"]').fill(testUser.username)
      await page.locator('input[type="password"]').fill('wrongpassword')
      await page.getByRole('button', { name: 'login' }).click()

      await expect(page.getByText(`${testUser.name} logged in`)).not.toBeVisible()
      await expect(page.getByText('wrong username or password')).toBeVisible()
    })
  })

  test.describe('When logged in', () => {
  test.beforeEach(async ({ page }) => {
    await page.locator('input[type="text"]').fill(testUser.username)
    await page.locator('input[type="password"]').fill(testUser.password)
    await page.getByRole('button', { name: 'login' }).click()
    await expect(page.getByText(`${testUser.name} logged in`)).toBeVisible()
  })

  test('a new blog can be created', async ({ page }) => {
    await page.getByRole('button', { name: 'create new blog' }).click()

    const inputs = page.locator('form input[type="text"]')
    await inputs.nth(0).fill('Playwright E2E Testing')
    await inputs.nth(1).fill('Camilo Bautista')
    await inputs.nth(2).fill('https://example.com/e2e')

    await page.getByRole('button', { name: 'create' }).click()

    await expect(
      page.getByText('Playwright E2E Testing Camilo Bautista')
    ).toBeVisible()
  })

  test('a blog can be edited', async ({ page }) => {
  await page.getByRole('button', { name: 'create new blog' }).click()

  const inputs = page.locator('form input[type="text"]')
  await inputs.nth(0).fill('Playwright Edit Test')
  await inputs.nth(1).fill('Camilo Bautista')
  await inputs.nth(2).fill('https://example.com/edit')
  await page.getByRole('button', { name: 'create' }).click()

  await expect(page.getByText('Playwright Edit Test Camilo Bautista')).toBeVisible()

  await page.getByRole('button', { name: 'view' }).click()

  await page.getByRole('button', { name: 'like' }).click()
  await expect(page.getByText('likes 1')).toBeVisible()
  })

  test('a blog can be deleted by its creator', async ({ page }) => {
  await page.getByRole('button', { name: 'create new blog' }).click()

  const inputs = page.locator('form input[type="text"]')
  await inputs.nth(0).fill('Playwright Delete Test')
  await inputs.nth(1).fill('Camilo Bautista')
  await inputs.nth(2).fill('https://example.com/delete')
  await page.getByRole('button', { name: 'create' }).click()

  await expect(page.getByText('Playwright Delete Test Camilo Bautista')).toBeVisible()

  await page.getByRole('button', { name: 'view' }).click()

  page.once('dialog', async (dialog) => {
    await dialog.accept()
  })

  await page.getByRole('button', { name: /remove|delete/i }).click()

  await expect(
    page.getByText('Playwright Delete Test Camilo Bautista')
  ).not.toBeVisible()
})
 
test('only the creator sees the delete button', async ({ page, request }) => {
  await page.getByRole('button', { name: 'create new blog' }).click()

  const inputs = page.locator('form input[type="text"]')
  await inputs.nth(0).fill('Creator Only Delete Test')
  await inputs.nth(1).fill('Camilo Bautista')
  await inputs.nth(2).fill('https://example.com/creator-only')
  await page.getByRole('button', { name: 'create' }).click()

  await expect(
    page.getByText('Creator Only Delete Test Camilo Bautista')
  ).toBeVisible()

  await page.getByRole('button', { name: 'logout' }).click()

  const otherUser = {
    name: 'Other User',
    username: 'otheruser',
    password: 'password123',
  }

  await request.post(`${backendUrl}/api/users`, {
    data: otherUser,
  })

  await page.locator('input[type="text"]').fill(otherUser.username)
  await page.locator('input[type="password"]').fill(otherUser.password)
  await page.getByRole('button', { name: 'login' }).click()

  await expect(page.getByText(`${otherUser.name} logged in`)).toBeVisible()

  await page.getByRole('button', { name: 'view' }).click()
  await expect(
    page.getByRole('button', { name: /remove|delete/i })
  ).not.toBeVisible()
})

test('blogs are ordered according to likes', async ({ page }) => {
  const blogsToCreate = [
    { title: 'Blog Low Likes', author: 'Author A', url: 'https://example.com/low', likesToAdd: 1 },
    { title: 'Blog High Likes', author: 'Author B', url: 'https://example.com/high', likesToAdd: 3 },
    { title: 'Blog Mid Likes', author: 'Author C', url: 'https://example.com/mid', likesToAdd: 2 },
  ]

  for (const item of blogsToCreate) {
    await page.getByRole('button', { name: 'create new blog' }).click()
    const inputs = page.locator('form input[type="text"]')
    await inputs.nth(0).fill(item.title)
    await inputs.nth(1).fill(item.author)
    await inputs.nth(2).fill(item.url)
    await page.getByRole('button', { name: 'create' }).click()
    await expect(page.getByText(`${item.title} ${item.author}`)).toBeVisible()
  }

  const blogContainers = page.locator('.blog')

  for (const item of blogsToCreate) {
    const targetBlog = blogContainers.filter({ hasText: `${item.title} ${item.author}` })
    await targetBlog.getByRole('button', { name: 'view' }).click()

    for (let i = 0; i < item.likesToAdd; i++) {
      await targetBlog.getByRole('button', { name: 'like' }).click()
      await expect(targetBlog.getByText(`likes ${i + 1}`)).toBeVisible()
    }
  }

  await expect(blogContainers.nth(0)).toContainText('Blog High Likes')
  await expect(blogContainers.nth(1)).toContainText('Blog Mid Likes')
  await expect(blogContainers.nth(2)).toContainText('Blog Low Likes')
})

})



})