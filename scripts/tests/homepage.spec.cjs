const { test, expect } = require('@playwright/test');

const mobile = { width: 390, height: 844 };

test('mobile content and section links still work without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ viewport: mobile, javaScriptEnabled: false });
  await page.goto(baseURL);
  await page.getByRole('navigation').getByRole('link', { name: 'Contact', exact: true }).click({ timeout: 1800 });
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('#contact .contact-grid > div').first()).toHaveCSS('opacity', '1');
  await expect(page.getByRole('link', { name: /^Email omarsharaf96/ })).toBeVisible();
  await expect(page.locator('#contactForm')).toBeHidden();
  await page.close();
});

test('a browser without intersection observers still renders the sections and initializes contact', async ({ page }) => {
  await page.addInitScript(() => { window.IntersectionObserver = undefined; });
  await page.goto('/#contact');
  await expect(page.locator('#contact .contact-grid > div').first()).toHaveCSS('opacity', '1');
  await expect(page.getByRole('button', { name: /compose email/i })).toBeVisible();
});

test('mobile drawer supports keyboard entry, Escape and same-page CTA navigation', async ({ page }) => {
  await page.setViewportSize(mobile);
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open menu' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Home', exact: true })).toBeFocused({ timeout: 1800 });
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Enter');
  await page.getByRole('navigation').getByRole('link', { name: 'Get in Touch', exact: true }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('#contact')).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('reduced motion disables ongoing decorative animation', async ({ page }) => {
  await page.setViewportSize(mobile);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const builtIn = await page.locator('.nav-drawer-status').evaluate(el => getComputedStyle(el, '::before').animationName);
  expect(builtIn).toBe('none');
  await expect(page.locator('.hero-contact')).toHaveCSS('animation-name', 'none');
});

test('résumé canonical and sitemap use the public clean URL', async ({ page, request }) => {
  await page.goto('/resume.html');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://omarsharaf.com/resume', { timeout: 1800 });
  const sitemap = await request.get('/sitemap.xml');
  expect(await sitemap.text()).toContain('<loc>https://omarsharaf.com/resume</loc>');
  const pdf = await request.get('/assets/Omar-Sharaf-Resume.pdf');
  expect(pdf.ok()).toBeTruthy();
  expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('desktop nav stays usable when switching out of the open mobile drawer', async ({ page }) => {
  await page.setViewportSize(mobile);
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.setViewportSize({ width: 1200, height: 800 });
  await expect(page.getByRole('button', { name: /menu/i })).toBeHidden();
  await page.getByRole('navigation').getByRole('link', { name: 'Skills', exact: true }).click();
  await expect(page).toHaveURL(/#skills$/);
  await expect(page.getByRole('heading', { name: 'Core Competencies' })).toBeInViewport();
});

test('contact links stay within the cards at a 320px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/#contact');
  await page.locator('.clink-list').scrollIntoViewIfNeeded();
  const clipped = await page.locator('.clink').evaluateAll(links => links.filter(link => {
    const card = link.getBoundingClientRect();
    const arrow = link.querySelector('.clink-arr').getBoundingClientRect();
    return card.right > innerWidth || arrow.right > card.right;
  }).length);
  expect(clipped).toBe(0);
});
