const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  const logs = [];
  page.on('console', msg => logs.push({ type: msg.type(), text: msg.text() }));

  console.log('=== Test: Full Flow ===\n');

  // Navigate
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
  console.log('1. Page loaded:', await page.title());

  // Settings should auto-show (no API key)
  console.log('2. Settings modal should be visible (no API key stored)');

  // Wait for settings to be visible
  await page.waitForSelector('input[type="password"]', { timeout: 5000 });
  console.log('3. API key input found');

  // Enter the NVIDIA API key
  const apiKeyInput = await page.$('input[type="password"]');
  await apiKeyInput.fill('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');
  console.log('4. API key entered');

  // Click Save
  const saveBtn = await page.$('button:has-text("Save API Key")');
  await saveBtn.click();
  console.log('5. Clicked Save');

  // Wait for save result
  await page.waitForTimeout(3000);

  // Check for success message
  const message = await page.$('text=API key saved successfully');
  console.log('6. Success message:', !!message);

  // Close settings
  const closeBtn = await page.$('button:has-text("Close")');
  if (closeBtn) {
    await closeBtn.click();
    console.log('7. Settings closed');
  }

  // Now test chat
  console.log('\n=== Testing Chat ===');
  await page.waitForTimeout(1000);

  const input = await page.$('input[type="text"]');
  await input.fill('Hello! What is Python?');
  console.log('8. Typed message');

  const sendBtn = await page.$('button:has-text("Send")');
  await sendBtn.click();
  console.log('9. Clicked Send');

  // Wait for AI response
  await page.waitForTimeout(8000);

  // Get last message
  const lastMsg = await page.$('.message:last-child');
  const content = await lastMsg?.textContent();
  console.log('10. AI Response:', content?.substring(0, 150));

  // Check error banner
  const errorBanner = await page.$('.bg-red-900');
  console.log('11. Error shown:', !!errorBanner);

  console.log('\n=== TEST COMPLETE ===');
  if (errorBanner) {
    console.log('❌ FAILED - Error displayed');
  } else if (content && content.length > 10) {
    console.log('✅ SUCCESS - Working!');
  }

  await browser.close();
})();