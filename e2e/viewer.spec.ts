import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const language of ['en', 'de'] as const) {
  const text = language === 'de'
    ? {
        nickname: 'Dein Spitzname',
        checkbox: 'Als Zuschauer beitreten',
        create: 'Raum erstellen',
        join: 'Raum beitreten',
        waiting: 'Warten auf Ergebnisse',
        reveal: 'Karten aufdecken',
        reset: 'Neue Runde',
        confirm: 'Bestätigen',
        leave: 'Raum verlassen',
        disconnected: 'Getrennt — Verbindung wird wiederhergestellt…',
        connected: 'Verbunden',
      }
    : {
        nickname: 'Your nickname',
        checkbox: 'Join as viewer',
        create: 'Create a room',
        join: 'Join a room',
        waiting: 'Waiting for results',
        reveal: 'Reveal cards',
        reset: 'New round',
        confirm: 'Confirm',
        leave: 'Leave room',
        disconnected: 'Disconnected — reconnecting…',
        connected: 'Connected',
      };

  test(`viewer ${language} can reveal but cannot vote or manage rounds`, async ({ browser }) => {
    const team = await browser.newContext({ locale: 'en-US' });
    const observer = await browser.newContext({
      locale: language === 'de' ? 'de-DE' : 'en-US',
      viewport: { width: 320, height: 740 },
    });
    const a = await team.newPage();
    const v = await observer.newPage();

    await v.addInitScript(() => {
      const NativeWebSocket = window.WebSocket;
      window.WebSocket = class extends NativeWebSocket {
        constructor(url: string | URL, protocols?: string | string[]) {
          super(url, protocols);
          Object.assign(window, { __testSocket: this });
        }
      };
    });

    try {
      await a.goto('/');
      await a.getByLabel('Your nickname').fill('Alex');
      await a.getByRole('button', { name: 'Create a room' }).click();
      await expect(a.locator('.room-name')).toBeVisible();

      await v.goto(a.url());
      await v.getByLabel(text.nickname).fill('Observer');
      const checkbox = v.getByRole('checkbox', { name: text.checkbox });
      await expect(checkbox).not.toBeChecked();
      await checkbox.check();
      await expect(v.getByRole('button', { name: text.create })).toBeDisabled();
      expect((await new AxeBuilder({ page: v }).analyze()).violations).toEqual([]);

      await v.getByRole('button', { name: text.join }).click();
      await expect(v.getByRole('heading', { name: text.waiting })).toBeVisible();
      await expect(v.locator('.cards')).toHaveCount(0);
      await expect(v.locator('.remove')).toHaveCount(0);
      await expect(v.getByRole('button', { name: text.reset })).toHaveCount(0);
      await expect(v.locator('.room-tools button')).toHaveCount(1);
      await expect(v.getByRole('button', { name: text.reveal })).toBeDisabled();
      await expect(v.locator('.participants')).toContainText(language === 'de' ? 'Zuschauer' : 'Viewer');

      await a.getByRole('button', { name: 'Vote 8', exact: true }).click();
      await expect(v.getByRole('button', { name: text.reveal })).toBeEnabled();

      await v.evaluate(() => (window as unknown as { __testSocket: WebSocket }).__testSocket.close());
      await expect(v.locator('.connection')).toHaveText(text.disconnected);
      await expect(v.getByRole('button', { name: text.reveal })).toBeDisabled();
      await expect(v.locator('.connection')).toHaveText(text.connected);
      await expect(v.getByRole('button', { name: text.reveal })).toBeEnabled();

      await v.getByRole('button', { name: text.reveal }).click();
      await expect(v.locator('.mean strong')).toHaveText('8');
      await expect(a.locator('.mean strong')).toHaveText('8');

      await v.reload();
      await expect(v.locator('.mean strong')).toHaveText('8');
      await expect(v.locator('.round-actions')).toHaveCount(0);
      await expect(v.locator('.remove')).toHaveCount(0);

      await a.getByRole('button', { name: 'New round' }).click();
      await a.getByRole('button', { name: 'Confirm', exact: true }).click();
      await expect(v.getByRole('heading', { name: text.waiting })).toBeVisible();
      await expect(v.locator('.mean')).toHaveCount(0);
      await expect(v.getByRole('button', { name: text.reveal })).toBeDisabled();
      await expect(v.getByRole('button', { name: text.reset })).toHaveCount(0);
      expect((await new AxeBuilder({ page: v }).analyze()).violations).toEqual([]);
      expect(await v.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

      await v.getByRole('button', { name: text.leave, exact: true }).click();
      await v.getByRole('button', { name: text.confirm, exact: true }).click();
      await expect(v.getByRole('checkbox', { name: text.checkbox })).toBeVisible();
    } finally {
      await team.close();
      await observer.close();
    }
  });
}

test('late viewer sees discussion results immediately and never becomes a voter', async ({ browser }) => {
  const contexts = await Promise.all(
    ['en-US', 'en-US', 'en-US'].map(locale => browser.newContext({ locale })),
  );
  const [a, b, v] = await Promise.all(contexts.map(context => context.newPage()));

  try {
    await a.goto('/');
    await a.getByLabel('Your nickname').fill('Alex');
    await a.getByRole('button', { name: 'Create a room' }).click();
    await expect(a.locator('.room-name')).toBeVisible();

    await b.goto(a.url());
    await b.getByLabel('Your nickname').fill('Bea');
    await b.getByRole('button', { name: 'Join a room' }).click();
    await expect(b.locator('.room-name')).toBeVisible();

    await a.getByRole('button', { name: 'Vote 1', exact: true }).click();
    await b.getByRole('button', { name: 'Vote 20', exact: true }).click();
    await a.getByRole('button', { name: 'Reveal cards' }).click();

    await v.goto(a.url());
    await v.getByLabel('Your nickname').fill('Observer');
    await v.getByRole('checkbox', { name: 'Join as viewer' }).check();
    await v.getByRole('button', { name: 'Join a room' }).click();
    await expect(v.getByRole('heading', { name: 'Discussion time' })).toBeVisible();
    await expect(v.locator('.discussion-votes')).toContainText('Alex');
    await expect(v.locator('.discussion-votes')).toContainText('Bea');
    await expect(v.locator('.waiting-message')).toHaveCount(0);
    await expect(v.locator('.round-actions')).toHaveCount(0);

    await a.getByRole('button', { name: 'New round' }).click();
    await a.getByRole('button', { name: 'Confirm', exact: true }).click();
    await expect(v.getByText('2 votes still missing', { exact: true })).toBeVisible();

    await a.getByRole('button', { name: 'Vote 1', exact: true }).click();
    await b.getByRole('button', { name: 'Vote 20', exact: true }).click();
    await v.getByRole('button', { name: 'Reveal cards' }).click();
    await expect(v.locator('.discussion-votes li')).toHaveCount(2);
    await expect(a.getByRole('heading', { name: 'Discussion time' })).toBeVisible();
  } finally {
    await Promise.all(contexts.map(context => context.close()));
  }
});
