exports.up = async function (knex) {
  const exists = await knex('system_settings')
    .where({ key: 'google_file_search_store_display_name' })
    .first();
  if (!exists) {
    await knex('system_settings').insert({
      key: 'google_file_search_store_display_name',
      value: '',
      description: 'Google File Search Store 的顯示名稱（使用者填寫，系統自動解析為 resource name）',
      updated_at: new Date(),
    });
  }
};

exports.down = async function (knex) {
  await knex('system_settings').where({ key: 'google_file_search_store_display_name' }).delete();
};
