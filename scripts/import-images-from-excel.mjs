import fs from 'fs';
import XLSX from 'xlsx';
import { createClient } from '@supabase/supabase-js';

const isDryRun = process.argv.includes('--dry-run');

const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const filePath = args[0] || 'C:/Users/admin/Desktop/productos_para_imagenes.xlsx';
if (!fs.existsSync(filePath)) {
  console.error(`No se encontró el archivo: ${filePath}`);
  process.exit(1);
}

const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } = process.env;
if (!VITE_SUPABASE_URL || !VITE_SUPABASE_ANON_KEY) {
  console.error('Faltan variables VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY);

await supabase.auth.signInWithPassword({
  email: 'cajero@staff.valkar.local',
  password: 'cajero123'
});

const wb = XLSX.readFile(filePath);
const sheetName = wb.SheetNames[0]; // Lee la primera hoja 'Pendientes de Imagen'
const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName]);

console.log(`Leyendo hoja "${sheetName}" con ${rows.length} filas.`);

const toUpdate = [];

for (const row of rows) {
  const id = row['ID'];
  const name = row['Producto'];
  const code = row['Código'];
  const rawUrl = (row['URL Imagen ML (Pegar enlace aquí)'] || row['URL Imagen'] || row['Imagen'] || '').toString().trim();

  if (id && rawUrl && (rawUrl.startsWith('http://') || rawUrl.startsWith('https://') || rawUrl.startsWith('data:'))) {
    toUpdate.push({
      id,
      code,
      name,
      imageUrl: rawUrl
    });
  }
}

console.log(`Se encontraron ${toUpdate.length} productos con URL de imagen asignada.`);

if (toUpdate.length === 0) {
  console.log('No hay URLs nuevas para importar. Pega los enlaces de las imágenes en la columna "URL Imagen ML (Pegar enlace aquí)" y vuelve a ejecutar.');
  process.exit(0);
}

console.log(`Modo: ${isDryRun ? 'DRY-RUN (Simulación)' : 'REAL (Actualizando BD)'}`);

for (const item of toUpdate.slice(0, 10)) {
  console.log(`- [${item.code}] ${item.name} -> ${item.imageUrl.slice(0, 70)}...`);
}

if (!isDryRun) {
  let ok = 0;
  let errors = 0;

  for (const item of toUpdate) {
    const { error } = await supabase
      .from('inventory')
      .update({
        image: item.imageUrl,
        images: [item.imageUrl]
      })
      .eq('id', item.id);

    if (error) {
      console.error(`Error actualizando ${item.name}:`, error.message);
      errors++;
    } else {
      ok++;
    }
  }

  console.log(`\nImportación finalizada: ${ok} productos actualizados con éxito. ${errors} errores.`);
}
