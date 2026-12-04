import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';

import * as schema from '#server/database/schema';
import { WG_DB_URL } from '#server/utils/configDir';

//const client = createClient({ url: 'file:../data/wg-easy.db' });
const client = createClient({ url: WG_DB_URL });
export const db = drizzle({ client, schema });

export { schema };
