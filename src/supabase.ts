
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://xshdijqgxegndronhxec.supabase.co'

const SUPABASE_ANON_KEY = 'sb_publishable_ed1KpkJQJOOW-0MQXeE9XQ_c-VS4mvW'

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
)
