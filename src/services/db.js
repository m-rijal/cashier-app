// Simulated LocalStorage Database API

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getParsedData = (key, defaultData = []) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultData;
};

const saveData = (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
};

// Generic CRUD operations
export const db = {
    get: async (table) => {
        await delay(300);
        return getParsedData(table);
    },

    getById: async (table, id) => {
        await delay(300);
        const data = getParsedData(table);
        return data.find(item => item.id === id);
    },

    create: async (table, newItem) => {
        await delay(400);
        const data = getParsedData(table);
        const itemWithId = { ...newItem, id: Date.now().toString(), createdAt: new Date().toISOString() };
        data.push(itemWithId);
        saveData(table, data);
        return itemWithId;
    },

    update: async (table, id, updatedFields) => {
        await delay(400);
        const data = getParsedData(table);
        const index = data.findIndex(item => item.id === id);
        if (index === -1) throw new Error('Item not found');

        data[index] = { ...data[index], ...updatedFields, updatedAt: new Date().toISOString() };
        saveData(table, data);
        return data[index];
    },

    remove: async (table, id) => {
        await delay(400);
        let data = getParsedData(table);
        data = data.filter(item => item.id !== id);
        saveData(table, data);
        return id;
    },

    // Seed initial data if empty
    initSeed: () => {
        if (!localStorage.getItem('users')) {
            const defaultUsers = [
                { id: '1', name: 'Admin User', username: 'admin', password: 'password', role: 'admin' },
                { id: '2', name: 'Cashier Staff', username: 'cashier', password: 'password', role: 'cashier' }
            ];
            saveData('users', defaultUsers);
        }
    }
};
