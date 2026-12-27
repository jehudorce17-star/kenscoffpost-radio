import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://zqphyhwafrfkuxtyksty.supabase.co'
const supabaseKey = 'sb_publishable_Po3LiINxbTJjSE_WXsIonA_bPRdN0tn'

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
)