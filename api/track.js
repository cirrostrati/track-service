import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default async function handler(req, res) {
  const { code } = req.query;

  if (!code) {
    return res.status(400).json({ error: '缺少 code 参数' });
  }

  const { data, error } = await supabase
    .from('qrcodes')
    .select('target_url, pv')
    .eq('code', code)
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: '二维码不存在' });
  }

  await supabase
    .from('qrcodes')
    .update({
      pv: data.pv + 1,
      last_visit_at: new Date().toISOString(),
    })
    .eq('code', code);

  res.redirect(302, data.target_url);
}
