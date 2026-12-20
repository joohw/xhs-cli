import { browserEndpoint } from '../browser/cdp_browser.js';
import { connectClient } from '../browser/client.js';
import { currentProfile } from './profile.js';

try {
  const endpoint = await browserEndpoint(currentProfile());
  const browser = await connectClient(endpoint);
  try {
    await browser.send('Page.bringToFront');
  } finally {
    await browser.disconnect();
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
