import { test, expect, describe, beforeEach } from '@playwright/test'

const baseUrl = 'http://localhost:5173'
const backendUrl = 'http://localhost:3001'

const testUser = {
  name: 'Camilo Test',
  username: 'camilotest',
  password: 'password123',
}

const waitApi = (page, pathPart, method) =>
  page.waitForResponse(
    (res) =>
      res.url().includes(pathPart) &&
      res.request().method() === method,
    { timeout: 20000 }
  )

const loginViaUi = async (page, username, password) => {
  await page.getByRole('link', { name: /^login$/i }).click()
  await expect(page).toHaveURL(`${baseUrl}/login`)

  await page.locator('input[type="text"]').fill(username)
  await page.locator('input[type="password"]').fill(password)

  await Promise.all([
    waitApi(page, '/api/login', 'POST'),
    page.getByRole('button', { name: /^login$/i }).click(),
  ])

  await expect(page).toHaveURL(`${baseUrl}/`, { timeout: 15000 })
  await expect(page.getByRole('button', { name: /logout/i })).toBeVisible({
    timeout: 15000,
  })
}

const createBlogViaUi = async (page, { title, author, url }) => {
  await page.getByRole('link', { name: /new blog/i }).click()
  await expect(page).toHaveURL(`${baseUrl}/create`)

  const inputs = page.locator('form input')
  await inputs.nth(0).fill(title)
  await inputs.nth(1).fill(author)
  await inputs.nth(2).fill(url)

  await Promise.all([
    waitApi(page, '/api/blogs', 'POST'),
    page.getByRole('button', { name: /^create$/i }).click(),
  ])

  await expect(page).toHaveURL(`${baseUrl}/`, { timeout: 15000 })
  await expect(
    page.locator('.blog', { hasText: title }).first()
  ).toBeVisible({ timeout: 15000 })
}

const openBlogFromList = async (page, { title, author }) => {
  const link = page.getByRole('link', { name: new RegExp(title, 'i') }).first()
  if ((await link.count()) > 0) {
    await link.click()
    await expect(page).toHaveURL(/\/blogs\/.+/, { timeout: 15000 })
    return page.locator('body')
  }

  const blogContainer = page
    .locator('.blog')
    .filter({ hasText: `${title} ${author}` })
    .first()
  await blogContainer.getByRole('button', { name: /^view$/i }).click()
  return blogContainer
}

describe('Blog app (routed - 5.28)', () => {
  beforeEach(async ({ page, request }) => {
    await request.post(`${backendUrl}/api/testing/reset`)
    await request.post(`${backendUrl}/api/users`, {
      data: testUser,
    })
    await page.goto(baseUrl)
  })

  test('login link and login page are shown', async ({ page }) => {
    await page.getByRole('link', { name: /^login$/i }).click()
    await expect(page).toHaveURL(`${baseUrl}/login`)
    await expect(page.locator('input[type="password"]')).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginViaUi(page, testUser.username, testUser.password)
    })

    test('fails with wrong credentials', async ({ page }) => {
      await page.getByRole('link', { name: /^login$/i }).click()
      await page.locator('input[type="text"]').fill(testUser.username)
      await page.locator('input[type="password"]').fill('wrongpassword')
      await page.getByRole('button', { name: /^login$/i }).click()

      await expect(page.getByRole('button', { name: /logout/i })).not.toBeVisible()
      await expect(
        page.getByText(/wrong username or password/i).first()
      ).toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginViaUi(page, testUser.username, testUser.password)
    })

    test('a logged in user can create a blog', async ({ page }) => {
      await createBlogViaUi(page, {
        title: 'Playwright E2E Testing',
        author: 'Camilo Bautista',
        url: 'https://example.com/e2e',
      })

      await expect(
        page.locator('.blog', { hasText: 'Playwright E2E Testing' }).first()
      ).toBeVisible()
    })

    test('a logged in user can like a blog', async ({ page }) => {
      await createBlogViaUi(page, {
        title: 'Playwright Like Test',
        author: 'Camilo Bautista',
        url: 'https://example.com/like',
      })

      const container = await openBlogFromList(page, {
        title: 'Playwright Like Test',
        author: 'Camilo Bautista',
      })

      await expect(container.getByText(/likes\s*0/i).first()).toBeVisible()

      await Promise.all([
        waitApi(page, '/api/blogs/', 'PUT'),
        container.getByRole('button', { name: /^like$/i }).click(),
      ])

      await expect(container.getByText(/likes\s*1/i).first()).toBeVisible({
        timeout: 15000,
      })
    })

    test('a logged in user can delete their own blog', async ({ page }) => {
      await createBlogViaUi(page, {
        title: 'Playwright Delete Test',
        author: 'Camilo Bautista',
        url: 'https://example.com/delete',
      })

      const container = await openBlogFromList(page, {
        title: 'Playwright Delete Test',
        author: 'Camilo Bautista',
      })

      page.once('dialog', async (dialog) => {
        await dialog.accept()
      })

      await Promise.all([
        waitApi(page, '/api/blogs/', 'DELETE'),
        container.getByRole('button', { name: /^remove$/i }).click(),
      ])

      await expect(page).toHaveURL(`${baseUrl}/`, { timeout: 15000 })
      await expect(
        page.locator('.blog', { hasText: 'Playwright Delete Test' })
      ).toHaveCount(0, { timeout: 15000 })
    })

    test('only the creator sees the delete button', async ({ page, request }) => {
      await createBlogViaUi(page, {
        title: 'Creator Only Delete Test',
        author: 'Camilo Bautista',
        url: 'https://example.com/creator-only',
      })

      await page.getByRole('button', { name: /logout/i }).click()

      const otherUser = {
        name: 'Other User',
        username: 'otheruser',
        password: 'password123',
      }

      await request.post(`${backendUrl}/api/users`, {
        data: otherUser,
      })

      await loginViaUi(page, otherUser.username, otherUser.password)

      const container = await openBlogFromList(page, {
        title: 'Creator Only Delete Test',
        author: 'Camilo Bautista',
      })

      await expect(container.getByRole('button', { name: /^like$/i })).toBeVisible()
      await expect(container.getByRole('button', { name: /^remove$/i })).toHaveCount(0)
    })
  })
})