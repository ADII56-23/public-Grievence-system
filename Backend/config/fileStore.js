import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, "..", "data");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getFilePath(collection) {
  return path.join(DATA_DIR, `${collection}.json`);
}

export function readCollection(collection) {
  const filePath = getFilePath(collection);
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([], null, 2), "utf-8");
      return [];
    }
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data || "[]");
  } catch (err) {
    console.error(`Error reading ${collection} file:`, err.message);
    return [];
  }
}

export function writeCollection(collection, data) {
  const filePath = getFilePath(collection);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error(`Error writing ${collection} file:`, err.message);
    return false;
  }
}

export const FileStore = {
  find(collection, filterFn) {
    const list = readCollection(collection);
    return filterFn ? list.filter(filterFn) : list;
  },

  findOne(collection, filterFn) {
    const list = readCollection(collection);
    return list.find(filterFn) || null;
  },

  findById(collection, id) {
    const list = readCollection(collection);
    return list.find((item) => item._id === id || item.id === id || item.complaintId === id) || null;
  },

  create(collection, item) {
    const list = readCollection(collection);
    const newItem = {
      _id: item._id || 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      ...item,
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    list.unshift(newItem);
    writeCollection(collection, list);
    return newItem;
  },

  findByIdAndUpdate(collection, id, updates) {
    const list = readCollection(collection);
    const index = list.findIndex((item) => item._id === id || item.id === id || item.complaintId === id);
    if (index === -1) return null;
    list[index] = {
      ...list[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    writeCollection(collection, list);
    return list[index];
  },

  findByIdAndDelete(collection, id) {
    const list = readCollection(collection);
    const index = list.findIndex((item) => item._id === id || item.id === id || item.complaintId === id);
    if (index === -1) return false;
    const removed = list.splice(index, 1);
    writeCollection(collection, list);
    return removed[0];
  }
};
