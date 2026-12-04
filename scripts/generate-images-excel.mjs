import fs from 'fs';
import path from 'path';
import XLSX from 'xlsx';
import { createClient } from '@supabase/supabase-js';

const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } = process.env;
const supabase = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY);

await supabase.auth.signInWithPassword({
  email: 'cajero@staff.valkar.local',
  password: 'cajero123'
});

const { data: prods } = await supabase
  .from('inventory')
  .select('id, code, name, brand, description, categoryId, image, images')
  .order('name');

const { data: cats } = await supabase.from('categories').select('id, name');
const catMap = Object.fromEntries((cats || []).map(c => [c.id, c.name]));

// Filtrar los que no tienen imagen o si queremos listar todos con indicador
const rows = prods.map(p => {
  const hasImage = !!(p.image || (Array.isArray(p.images) && p.images.length > 0));
  const categoryName = catMap[p.categoryId] || 'Sin categoría';

  // Término de búsqueda optimizado para Mercado Libre
  const searchTerm = [p.name, p.code].filter(Boolean).join(' ')
    .replace(/[^\w\s\-\/\.]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const mlSearchUrl = `https://listado.mercadolibre.com.ve/${encodeURIComponent(searchTerm)}`;

  return {
    'ID': p.id,
    'Código': p.code || '',
    'Producto': p.name,
    'Marca': p.brand || '',
    'Categoría': categoryName,
    'Estado Imagen': hasImage ? 'Tiene Imagen' : 'FALTA IMAGEN',
    'Enlace Búsqueda Mercado Libre': mlSearchUrl,
    'URL Imagen ML (Pegar enlace aquí)': hasImage ? (p.image || p.images[0] || '') : ''
  };
});

// Ordenar: primero los que faltan imagen
rows.sort((a, b) => {
  if (a['Estado Imagen'] === 'FALTA IMAGEN' && b['Estado Imagen'] !== 'FALTA IMAGEN') return -1;
  if (a['Estado Imagen'] !== 'FALTA IMAGEN' && b['Estado Imagen'] === 'FALTA IMAGEN') return 1;
  return a['Producto'].localeCompare(b['Producto']);
});

// Crear libro de Excel
const wb = XLSX.utils.book_new();

// Hoja 1: Solo los pendientes (337 productos que faltan)
const pendingRows = rows.filter(r => r['Estado Imagen'] === 'FALTA IMAGEN');
const wsPending = XLSX.utils.json_to_sheet(pendingRows);

// Ajustar anchos de columnas
wsPending['!cols'] = [
  { wch: 38 }, // ID
  { wch: 14 }, // Código
  { wch: 45 }, // Producto
  { wch: 16 }, // Marca
  { wch: 20 }, // Categoría
  { wch: 15 }, // Estado Imagen
  { wch: 50 }, // Enlace Búsqueda ML
  { wch: 55 }  // URL Imagen Pegar
];

XLSX.utils.book_append_sheet(wb, wsPending, 'Pendientes de Imagen');

// Hoja 2: Todos los 512 productos
const wsAll = XLSX.utils.json_to_sheet(rows);
wsAll['!cols'] = wsPending['!cols'];
XLSX.utils.book_append_sheet(wb, wsAll, 'Inventario Completo');

// Guardar tanto en Desktop como en el proyecto
const desktopPath = 'C:/Users/admin/Desktop/productos_para_imagenes.xlsx';
const projectPath = './productos_para_imagenes.xlsx';

XLSX.writeFile(wb, desktopPath);
XLSX.writeFile(wb, projectPath);

console.log(`Excel generado con éxito:`);
console.log(`1. Desktop: ${desktopPath}`);
console.log(`2. Proyecto: ${projectPath}`);
console.log(`- Hoja "Pendientes de Imagen": ${pendingRows.length} productos`);
console.log(`- Hoja "Inventario Completo": ${rows.length} productos`);
