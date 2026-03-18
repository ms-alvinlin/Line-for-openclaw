const db = require('../config/db');
const { encrypt } = require('../config/encryption');
const { testConnection } = require('../services/llm/factory');
const logger = require('../config/logger');
const line = require('@line/bot-sdk');

const { invalidate, getSetting, setSetting } = require('../services/settings.service');

const GOOGLE_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

/**
 * Resolve a File Search Store display name to its resource name.
 * Lists existing stores and matches by displayName; creates one if not found.
 * Returns the resource name (e.g. "fileSearchStores/mystore-abc123").
 */
async function resolveFileSearchStore(apiKey, displayName) {
  // List existing stores
  const listRes = await fetch(`${GOOGLE_API_BASE}/fileSearchStores?key=${apiKey}`);
  if (!listRes.ok) throw new Error(`Failed to list File Search Stores: ${await listRes.text()}`);
  const listData = await listRes.json();
  const existing = (listData.fileSearchStores || []).find((s) => s.displayName === displayName);
  if (existing) {
    logger.info(`File Search Store found: ${existing.name}`);
    return existing.name;
  }

  // Create new store
  const createRes = await fetch(`${GOOGLE_API_BASE}/fileSearchStores?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ displayName }),
  });
  if (!createRes.ok) throw new Error(`Failed to create File Search Store: ${await createRes.text()}`);
  const created = await createRes.json();
  logger.info(`File Search Store created: ${created.name}`);
  return created.name;
}

const ENCRYPTED_KEYS = ['llm_api_key', 'google_file_search_api_key', 'line_channel_secret', 'line_channel_access_token'];

async function list(req, res, next) {
  try {
    const settings = await db('system_settings').select('key', 'value', 'description', 'updated_at');

    // Mask encrypted values
    const masked = settings.map((s) => ({
      ...s,
      value: ENCRYPTED_KEYS.includes(s.key) && s.value ? '***encrypted***' : s.value,
    }));

    res.json(masked);
  } catch (err) {
    next(err);
  }
}

async function updateOne(req, res, next) {
  try {
    const { key } = req.params;
    let { value } = req.body;

    if (value === undefined) {
      return res.status(400).json({ error: 'value is required' });
    }

    // Encrypt sensitive keys
    if (ENCRYPTED_KEYS.includes(key) && value && value !== '***encrypted***') {
      value = encrypt(value);
    }

    // Don't update if masked value is sent back
    if (ENCRYPTED_KEYS.includes(key) && value === '***encrypted***') {
      return res.json({ key, updated: false, message: 'Value unchanged' });
    }

    const existing = await db('system_settings').where({ key }).first();
    if (!existing) {
      await db('system_settings').insert({ key, value, updated_at: new Date() });
    } else {
      await db('system_settings').where({ key }).update({ value, updated_at: new Date() });
    }

    // Invalidate settings cache so new value is used immediately
    invalidate(key);

    // When display name is saved, auto-resolve/create the File Search Store resource name
    if (key === 'google_file_search_store_display_name' && value) {
      try {
        const apiKey = await getSetting('google_file_search_api_key');
        if (!apiKey) {
          return res.json({ key, updated: true, warning: '請先儲存 Google AI API Key，才能自動建立 Store' });
        }
        const resourceName = await resolveFileSearchStore(apiKey, value);
        await setSetting('google_assistant_id', resourceName);
        return res.json({ key, updated: true, resourceName });
      } catch (err) {
        logger.logError('File Search Store resolve failed', err);
        return res.status(400).json({ key, updated: true, warning: `Store 解析失敗: ${err.message}` });
      }
    }

    res.json({ key, updated: true });
  } catch (err) {
    next(err);
  }
}

async function testLLM(req, res, next) {
  try {
    const result = await testConnection();
    res.json(result);
  } catch (err) {
    logger.logError('LLM test failed', err);
    res.status(400).json({ success: false, error: err.message });
  }
}

async function testLine(req, res, next) {
  try {
    const token = await getSetting('line_channel_access_token');
    if (!token) {
      return res.status(400).json({ success: false, error: 'Channel Access Token 尚未設定' });
    }

    const secret = await getSetting('line_channel_secret');
    if (!secret) {
      return res.status(400).json({ success: false, error: 'Channel Secret 尚未設定' });
    }

    const client = new line.messagingApi.MessagingApiClient({ channelAccessToken: token });
    const botInfo = await client.getBotInfo();

    res.json({
      success: true,
      bot: {
        displayName: botInfo.displayName,
        userId: botInfo.userId,
        pictureUrl: botInfo.pictureUrl,
        chatMode: botInfo.chatMode,
        markAsReadMode: botInfo.markAsReadMode,
      },
    });
  } catch (err) {
    logger.logError('LINE test failed', err);
    const msg = err.statusCode === 401
      ? 'Channel Access Token 無效，請確認是否正確'
      : `LINE API 錯誤: ${err.message}`;
    res.status(400).json({ success: false, error: msg });
  }
}

async function lineQuota(req, res, next) {
  try {
    const token = await getSetting('line_channel_access_token');
    if (!token) {
      return res.status(400).json({ error: 'Channel Access Token 尚未設定' });
    }

    const client = new line.messagingApi.MessagingApiClient({ channelAccessToken: token });
    const [quota, consumption] = await Promise.all([
      client.getMessageQuota(),
      client.getMessageQuotaConsumption(),
    ]);

    res.json({
      type: quota.type,
      limit: quota.value ?? null,
      used: consumption.totalUsage,
    });
  } catch (err) {
    logger.logError('LINE quota check failed', err);
    res.status(400).json({ error: err.message });
  }
}

module.exports = { list, updateOne, testLLM, testLine, lineQuota };
