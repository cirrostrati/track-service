import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export const handler = async (event, context) => {
  const code = event.queryStringParameters?.code;

  if (!code) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: '缺少 code 参数' }),
    };
  }

  const { data, error } = await supabase
    .from('qrcodes')
    .select('target_url, pv')
    .eq('code', code)
    .maybeSingle();

  if (error || !data) {
    return {
      statusCode: 404,
      body: JSON.stringify({ error: '二维码不存在' }),
    };
  }

  await supabase
    .from('qrcodes')
    .update({
      pv: data.pv + 1,
      last_visit_at: new Date().toISOString(),
    })
    .eq('code', code);

  return {
    statusCode: 302,
    headers: {
      Location: data.target_url,
    },
    body: '',
  };
};
