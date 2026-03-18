exports.up = async function (knex) {
  const exists = await knex('system_settings').where({ key: 'webhook_base_url' }).first();
  if (!exists) {
    await knex('system_settings').insert({
      key: 'webhook_base_url',
      value: '',
      description: '對外公開的網域（例如 https://linebot.jacquesblog.com），用於顯示 Webhook URL',
      updated_at: new Date(),
    });
  }
};

exports.down = async function (knex) {
  await knex('system_settings').where({ key: 'webhook_base_url' }).delete();
};
