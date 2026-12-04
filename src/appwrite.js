import { Account, Client, ID, Query, Storage, TablesDB } from 'appwrite';

const env = import.meta.env;
export const WHATSAPP_NUMBER = (env.VITE_WHATSAPP_NUMBER || '218919017929').replace(/\D/g, '');

const client = new Client();
if (env.VITE_APPWRITE_ENDPOINT && env.VITE_APPWRITE_PROJECT_ID) {
  client.setEndpoint(env.VITE_APPWRITE_ENDPOINT).setProject(env.VITE_APPWRITE_PROJECT_ID);
}

export const account = new Account(client);
export const tablesDB = new TablesDB(client);
export const storage = new Storage(client);
export { ID, Query };

export const ids = {
  database: env.VITE_APPWRITE_DATABASE_ID || '',
  productsTable: env.VITE_APPWRITE_PRODUCTS_TABLE_ID || '',
  categoriesTable: env.VITE_APPWRITE_CATEGORIES_TABLE_ID || '',
  ordersTable: env.VITE_APPWRITE_ORDERS_TABLE_ID || '',
  bucket: env.VITE_APPWRITE_STORAGE_BUCKET_ID || '',
};

export const APPWRITE_CONFIGURED = Boolean(
  env.VITE_APPWRITE_ENDPOINT && env.VITE_APPWRITE_PROJECT_ID &&
  ids.database && ids.productsTable && ids.categoriesTable && ids.ordersTable && ids.bucket
);

const FILE_PREFIX = 'appwrite-file:';

export function productImageUrl(product) {
  const value = product?.image_url || product?.imageUrl || '';
  if (value.startsWith(FILE_PREFIX) && ids.bucket) {
    return storage.getFileView({ bucketId: ids.bucket, fileId: value.slice(FILE_PREFIX.length) });
  }
  return value;
}

function normalizeProduct(row) {
  const discount = Number(row.discount || 0);
  const price = Number(row.price || 0);
  const oldPrice = discount > 0 && discount < 100
    ? Number((price / (1 - discount / 100)).toFixed(2))
    : null;
  const imageUrl = row.image_url || '';
  const imageFileId = imageUrl.startsWith(FILE_PREFIX) ? imageUrl.slice(FILE_PREFIX.length) : '';
  return {
    ...row,
    imageUrl,
    imageFileId,
    oldPrice,
    discount,
    active: row.is_active !== false,
    $id: row.$id,
  };
}

function normalizeOrder(row) {
  let items = [];
  try {
    items = typeof row.items === 'string' ? JSON.parse(row.items || '[]') : (row.items || []);
  } catch {
    items = [];
  }
  return {
    ...row,
    customerName: row.customer_name || '',
    customerPhone: row.phone || '',
    items,
    createdAt: row.$createdAt,
  };
}

export async function listProducts() {
  if (!APPWRITE_CONFIGURED) return null;
  const result = await tablesDB.listRows({
    databaseId: ids.database,
    tableId: ids.productsTable,
    queries: [Query.limit(100), Query.orderDesc('$createdAt')],
  });
  return (result.rows || []).map(normalizeProduct);
}

export async function saveOrder(order) {
  if (!APPWRITE_CONFIGURED) return null;
  return tablesDB.createRow({
    databaseId: ids.database,
    tableId: ids.ordersTable,
    rowId: ID.unique(),
    data: {
      customer_name: order.customerName,
      phone: order.customerPhone,
      address: order.address || '',
      items: JSON.stringify(order.items || []),
      total: Number(order.total || 0),
      status: order.status || 'جديد',
      notes: order.notes || '',
    },
  });
}

export async function saveProduct(product, rowId) {
  if (!APPWRITE_CONFIGURED) throw new Error('يجب إعداد Appwrite أولاً.');
  const imageValue = product.imageFileId
    ? `${FILE_PREFIX}${product.imageFileId}`
    : (product.imageUrl || '');
  const data = {
    name: String(product.name || '').trim(),
    price: Number(product.price || 0),
    description: product.description || '',
    category: product.category || '',
    image_url: imageValue,
    stock: Number(product.stock || 0),
    is_active: Boolean(product.active),
    discount: Number(product.discount || 0),
  };
  if (rowId) {
    return tablesDB.updateRow({ databaseId: ids.database, tableId: ids.productsTable, rowId, data });
  }
  return tablesDB.createRow({ databaseId: ids.database, tableId: ids.productsTable, rowId: ID.unique(), data });
}

export async function removeProduct(rowId) {
  return tablesDB.deleteRow({ databaseId: ids.database, tableId: ids.productsTable, rowId });
}

export async function listOrders() {
  if (!APPWRITE_CONFIGURED) return [];
  const result = await tablesDB.listRows({
    databaseId: ids.database,
    tableId: ids.ordersTable,
    queries: [Query.limit(100), Query.orderDesc('$createdAt')],
  });
  return (result.rows || []).map(normalizeOrder);
}

export async function updateOrderStatus(rowId, status) {
  return tablesDB.updateRow({
    databaseId: ids.database,
    tableId: ids.ordersTable,
    rowId,
    data: { status },
  });
}

export async function uploadProductImage(file) {
  if (!ids.bucket) throw new Error('لم يتم تحديد معرّف مخزن الصور في إعدادات Appwrite.');
  const uploaded = await storage.createFile({ bucketId: ids.bucket, fileId: ID.unique(), file });
  return uploaded.$id;
}
