import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://vjjuslbdavizahkmvqzk.supabase.co";
const SUPABASE_KEY = "sb_publishable_GfTLrL6y4LD94se2KWKnwA_Qm3zBpju";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const users = [
  { email: 'admin@spazigo.test', password: 'Test1234!', role: 'admin' },
  { email: 'transport@spazigo.test', password: 'Test1234!', role: 'transport_company' },
  { email: 'business@spazigo.test', password: 'Test1234!', role: 'business' },
  { email: 'driver@spazigo.test', password: 'Test1234!', role: 'driver' },
];

async function run() {
  for (const user of users) {
    console.log(`\nattempting to create ${user.email}...`);
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: user.email,
      password: user.password,
    });

    if (authError) {
      if (authError.message.includes('already registered')) {
        console.log(`[SKIP] ${user.email} already exists.`);
      } else {
        console.error(`[ERROR] failed to create ${user.email}:`, authError.message);
      }
    } else {
      console.log(`[OK] Created ${user.email}.`);
      if (authData.user) {
        // try to assign role immediately
        const { error: roleError } = await supabase
          .from('user_roles')
          .insert({ user_id: authData.user.id, role: user.role });
          
        if (roleError) {
          console.log(`Note: could not auto-assign role ${user.role} for ${user.email} via API (likely Row Level Security restricted). You may need to assign this role in the Supabase Dashboard, or the database trigger might have already done it! Details:`, roleError.message);
        } else {
          console.log(`[OK] Successfully attached role ${user.role} to ${user.email}`);
        }
      }
    }
  }
}

run();
