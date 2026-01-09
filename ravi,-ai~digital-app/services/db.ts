
import { Dexie } from 'dexie';
import type { Table } from 'dexie';
import { LuminaFile } from '../types';

export interface User {
  username: string;
  password: string;
  name: string;
  createdAt: number;
}

/**
 * RaviAiDatabase extends Dexie to provide a local persistent storage layer.
 */
// Use named import for Dexie to ensure proper inheritance and access to the .version() method.
export class RaviAiDatabase extends Dexie {
  files!: Table<LuminaFile>;
  users!: Table<User, string>;

  constructor() {
    super('RaviAiDB');
    
    // Define the database schema using versioning
    // The .version() method is provided by the Dexie base class.
    // Fix: Use a cast to bypass a TypeScript error where the 'version' property is not correctly recognized on the subclass in some environments.
    (this as any).version(2).stores({
      files: 'id, name, type, createdAt, updatedAt, *tags',
      users: 'username, name'
    });
  }

  async getAllFiles(): Promise<LuminaFile[]> {
    return this.files.toArray();
  }

  async saveFile(file: LuminaFile) {
    return this.files.put(file);
  }

  async getFile(id: string): Promise<LuminaFile | undefined> {
    return this.files.get(id);
  }

  async deleteFile(id: string) {
    return this.files.delete(id);
  }

  async updateFileName(id: string, newName: string) {
    return this.files.update(id, { name: newName, updatedAt: Date.now() });
  }

  // User methods
  async registerUser(user: User) {
    return this.users.add(user);
  }

  async getUser(username: string): Promise<User | undefined> {
    return this.users.get(username);
  }
}

export const db = new RaviAiDatabase();
