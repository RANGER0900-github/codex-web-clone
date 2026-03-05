const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  const logs = [];
  page.on('console', msg => logs.push({ type: msg.type(), text: msg.text() }));
  page.on('pageerror', err => logs.push({ type: 'error', text: err.message }));

  console.log('=== Test 1: Navigate to app ===');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
  console.log('Page title:', await page.title());

  // Look for Settings button
  console.log('\n=== Test 2: Check for Settings button ===');
  const settingsBtn = await page.$('button:has-text("Settings")');
  console.log('Settings button found:', !!settingsBtn);

  // Click Settings
  if (settingsBtn) {
    await settingsBtn.click();
    await page.waitForTimeout(500);

    console.log('\n=== Test 3: Settings panel opened ===');
    const apiKeyInput = await page.$('input[type="password"]');
    console.log('API key input found:', !!apiKeyInput);

    const saveBtn = await page.$('button:has-text("Save API Key")');
    console.log('Save button found:', !!saveBtn);
  }

  console.log('\n=== Test 4: Chat functionality ===');
  // Type a message
  const input = await page.$('input[type="text"]');
  if (input) {
    await input.fill('What is React?');
    const sendBtn = await page.$('button:has-text("Send")');
    if (sendBtn) {
      console.log('Clicking send...');
      await sendBtn.click();

      // Wait for response
      await page.waitForTimeout(5000);

      // Get all messages
      const messages = await page.$$('.message');
      console.log('Messages in chat:', messages.length);

      // Get last message content
      const lastMsg = await page.$('.message:last-child .whitespace-pre-wrap');
      if (lastMsg) {
        const content = await lastMsg.textContent();
        console.log('Last message:', content?.substring(0, 200));
      }
    }
  }

  console.log('\n=== Console logs ===');
  logs.forEach(l => {
    if (l.type === 'error' || l.text.includes('WebSocket') || l.text.includes('AI')) {
      console.log(`[${l.type}] ${l.text}`);
    }
  });

  await browser.close();
  console.log('\n=== TEST COMPLETE ===');
})();