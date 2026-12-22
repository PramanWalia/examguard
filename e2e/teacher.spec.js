import { test, expect } from './fixtures.js';

test.describe('Teacher Assessment & Proctoring Suite', () => {
  test.beforeEach(async ({ page }) => {
    page.allowErrorStatus(401);
    await page.goto('/login');
    await page.locator('#email').fill('teacher1@examguard.test');
    await page.locator('#password').fill('Teacher1234');
    await page.locator('button[type="submit"]:has-text("Sign in")').click();
    await expect(page).toHaveURL(/\/dashboard/);
    await page.waitForLoadState('networkidle');
  });

  test('recent exams stay distinct and navigation clears destructive actions and draft fields', async ({ page }) => {
    const deleted = [];
    // Exercise the real router with two disposable draft responses.
    await page.route('**/api/v1/exams/*', async (route) => {
      const id = route.request().url().split('/').pop();
      if (route.request().method() === 'DELETE') {
        deleted.push(id);
        return route.fulfill({ json: { success: true } });
      }
      return route.fulfill({ json: { success: true, data: {
        id, title: 'Draft ' + id, status: 'draft', durationMinutes: 45, items: [],
        startAt: '2030-01-01T10:00:00Z', endAt: '2030-01-01T11:00:00Z', resultMode: 'after_end',
      } } });
    });
    const first = 'a'.repeat(24);
    const second = 'b'.repeat(24);
    await page.goto('/exams/' + first);
    await expect(page.getByRole('heading', { name: 'Draft ' + first })).toBeVisible();
    await page.evaluate((id) => {
      history.pushState({}, '', '/exams/' + id);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }, second);
    await expect(page.getByRole('heading', { name: 'Draft ' + second })).toBeVisible();
    const search = page.getByRole('button', { name: 'Search pages' });
    await search.click();
    await page.getByRole('dialog').getByText('Draft ' + first).click();
    await expect(page.getByRole('heading', { name: 'Draft ' + first })).toBeVisible();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByRole('dialog')).toContainText('Draft ' + first);
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Draft ' + second })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(deleted).toEqual([]);
    await page.getByRole('link', { name: 'Continue editing' }).click();
    await expect(page.locator('#exam-title')).toHaveValue('Draft ' + second);
    await search.click();
    await page.getByRole('dialog').getByText('New exam').click();
    await expect(page).toHaveURL(/\/exams\/new$/);
    await expect(page.locator('#exam-title')).toHaveValue('');
  });

  test('deletion needs two keyboard activations and clears cached exam details', async ({ page }) => {
    const id = 'c'.repeat(24);
    const draft = {
      id, title: 'Temporary draft', status: 'draft', durationMinutes: 45, items: [],
      startAt: '2030-01-01T10:00:00Z', endAt: '2030-01-01T11:00:00Z', resultMode: 'after_end',
    };
    let deletes = 0;
    page.allowErrorStatus(404);
    await page.route('**/api/v1/exams?*', (route) =>
      route.fulfill({ json: { success: true, data: deletes ? [] : [draft] } }),
    );
    await page.route('**/api/v1/exams/' + id, (route) => {
      if (route.request().method() === 'DELETE') {
        deletes++;
        return route.fulfill({ json: { success: true } });
      }
      if (deletes) return route.fulfill({ status: 404, json: { error: { message: 'Draft no longer exists' } } });
      return route.fulfill({ json: { success: true, data: draft } });
    });
    await page.goto('/exams/' + id);
    await expect(page.getByRole('heading', { name: draft.title })).toBeVisible();
    const search = page.getByRole('button', { name: 'Search pages' });
    await search.click();
    await page.getByRole('dialog').getByText('Exams', { exact: true }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.getByRole('button', { name: 'Delete exam' }).focus();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(page.getByRole('button', { name: 'Confirm deletion' })).toBeVisible();
    expect(deletes).toBe(0);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(deletes).toBe(1);
    await page.goBack();
    await expect(page.getByText('Draft no longer exists')).toBeVisible();
    await search.click();
    await expect(page.getByRole('dialog').getByText(draft.title)).toHaveCount(0);
  });

  test('teacher dashboard and stat cards', async ({ page }) => {
    const menu = page.getByRole('button', { name: 'Open navigation' });
    const mobile = await menu.isVisible();
    if (mobile) await menu.click();
    await expect(page.getByRole('navigation').getByText(/Teacher workspace/i)).toBeVisible();
    if (mobile) await page.keyboard.press('Escape');
    await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
    await page.checkCleanDom();
    await page.capture('teacher-dashboard-normal');

    // Quick action link to Question Bank
    await page.getByRole('link', { name: 'Browse questions' }).click();
    await expect(page).toHaveURL(/\/questions/);
  });

  test('question bank filtering, creation, and validation', async ({ page }) => {
    await page.goto('/questions');
    await page.waitForLoadState('networkidle');
    await page.checkCleanDom();
    await page.capture('questions-list-normal');

    // Open question creation modal
    await page.locator('button:has-text("New question")').first().click();
    await expect(page.getByRole('heading', { name: 'Create question' })).toBeVisible();

    // Validation: prompt too short
    await page.locator('#q-prompt').fill('Hi');
    await page.getByRole('button', { name: 'Create question' }).click();
    await expect(page.locator('text=Prompt must be at least 5 characters.')).toBeVisible();

    // Option A and Option B texts
    await page.locator('#q-prompt').fill('What is the time complexity of binary search?');
    const optInputs = page.locator('input[placeholder*="Option text"]');
    if ((await optInputs.count()) >= 2) {
      await optInputs.nth(0).fill('O(log n)');
      await optInputs.nth(1).fill('O(n)');
    }

    // Select first option as correct
    const checkBtns = page.locator('button[title*="correct"]');
    if ((await checkBtns.count()) > 0) {
      await checkBtns.first().click();
    }

    // Save valid question
    await page.getByRole('button', { name: 'Create question' }).click();
    await page.waitForLoadState('networkidle');

    // Filter questions by search
    const searchInput = page.locator('#question-search');
    await searchInput.fill('binary search');
    await page.waitForTimeout(400); // debounce
    await page.checkCleanDom();
  });

  test('exam builder and publishing flow', async ({ page }) => {
    await page.goto('/exams/new');
    await page.waitForLoadState('networkidle');
    await page.checkCleanDom();
    await page.capture('exam-builder-step1');

    // Step 1: Basic Info
    await page.locator('#exam-title').fill('Automated E2E Exam');
    await page.locator('#exam-description').fill('Created by full suite automated test.');
    await page.locator('#exam-duration').fill('45');

    // Click Next -> Step 2
    await page.getByRole('button', { name: 'Next', exact: true }).last().click();
    await expect(page.locator('text=Attempt rules')).toBeVisible();

    // Click Next -> Step 3
    await page.getByRole('button', { name: 'Next', exact: true }).last().click();
    await expect(page.getByRole('heading', { name: 'Audience' })).toBeVisible();

    // Click Next -> Step 4
    await page.getByRole('button', { name: 'Next', exact: true }).last().click();
    await expect(page.getByRole('heading', { name: 'Selected questions' })).toBeVisible();

    // Step 4: Add question from bank
    const addBtns = page.locator('button:has-text("Add")');
    if ((await addBtns.count()) > 0) {
      await addBtns.first().click();
    }

    // Click Next -> Step 5
    await page.getByRole('button', { name: 'Next', exact: true }).last().click();
    await expect(page.getByRole('heading', { name: 'Review before you publish' })).toBeVisible();
    await page.capture('exam-builder-review');

    // Save draft
    await page.locator('button:has-text("Save draft")').first().click();
    await expect(page).toHaveURL(/\/exams\/[a-f0-9]{24}/);
    await page.checkCleanDom();
  });

  test('live monitor, analytics, and CSV export', async ({ page }) => {
    await page.goto('/exams');
    await page.waitForLoadState('networkidle');
    await page.checkCleanDom();
    await page.capture('exams-list-normal');

    // Navigate to Physics exam monitor if available
    const monitorLinks = page.locator('a:has-text("Monitor")');
    if ((await monitorLinks.count()) > 0) {
      await monitorLinks.first().click();
      await expect(page).toHaveURL(/\/exams\/.*\/monitor/);
      await expect(page.locator('text=Auto-refreshing every 10 seconds')).toBeVisible();
      await page.checkCleanDom();
      await page.capture('teacher-monitor-normal');
    }

    // Navigate to an exam's results
    await page.goto('/exams');
    const overviewLinks = page.locator('a:has-text("Overview")');
    if ((await overviewLinks.count()) > 0) {
      await overviewLinks.first().click();
      await page.waitForLoadState('networkidle');

      // Click Analytics link
      const analyticsLink = page.locator('a:has-text("Analytics")').first();
      if (await analyticsLink.isVisible()) {
        await analyticsLink.click();
        await expect(page).toHaveURL(/\/analytics/);
        await page.checkCleanDom();
        await page.capture('exam-analytics-normal');
      }

      // Click Results link
      const resultsLink = page.locator('a:has-text("Results")').first();
      if (await resultsLink.isVisible()) {
        await resultsLink.click();
        await expect(page).toHaveURL(/\/results/);
        await page.checkCleanDom();

        // Export CSV button
        const exportBtn = page.locator('button:has-text("Export CSV")');
        if (await exportBtn.isVisible()) {
          const downloadPromise = page.waitForEvent('download');
          await exportBtn.click();
          const download = await downloadPromise;
          expect(download.suggestedFilename()).toContain('.csv');
        }
      }
    }
  });
});
