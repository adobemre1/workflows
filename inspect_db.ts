
import { SQLiteDatabase } from './src/database/sqlite';
const db = new SQLiteDatabase();
const missions = db.query("SELECT * FROM missions ORDER BY id DESC LIMIT 5");
console.log(JSON.stringify(missions, null, 2));
