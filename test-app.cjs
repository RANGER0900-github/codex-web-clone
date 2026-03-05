const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Collect console messages
  const logs = [];
  page.on('console', msg => logs.push({ type: msg.type(), text: msg.text() }));
  page.on('pageerror', err => logs.push({ type: 'error', text: err.message }));

  console.log('=== Navigating to http://localhost:5173 ===');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });

  console.log('\n=== Page Title ===');
  console.log(await page.title());

  console.log('\n=== Console Logs ===');
  logs.forEach(l => console.log(`[${l.type}] ${l.text}`));

  // Check for input elements
  console.log('\n=== Input Elements ===');
  const inputs = await page.$$('input');
  console.log(`Found ${inputs.length} input elements`);

  // Check for buttons
  console.log('\n=== Buttons ===');
  const buttons = await page.$$('button');
  console.log(`Found ${buttons.length} buttons`);
  for (const btn of buttons.slice(0, 5)) {
    const text = (await btn.textContent()).trim();
    if (text) console.log(`Button: ${text}`);
  }

  // Try typing a message
  console.log('\n=== Testing Chat ===');
  const input = await page.$('input[type="text"]');
  if (input) {
    await input.fill('Hello');
    console.log('Typed "Hello" in input');

    const sendBtn = await page.$('button:has-text("Send")');
    if (sendBtn) {
      console.log('Clicking Send button...');
      await sendBtn.click();

      // Wait a bit for response
      await page.waitForTimeout(3000);

      // Check console for errors
      console.log('\n=== Console after send ===');
      logs.forEach(l => console.log(`[${l.type}] ${l.text}`));
    }
  } else {
    console.log('No text input found!');
  }

  await browser.close();
  console.log('\n=== Test Complete ===');
})();