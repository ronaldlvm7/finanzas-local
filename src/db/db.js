import Dexie from 'dexie';

export const db = new Dexie('FinanceDB');

db.version(1).stores({
    accounts: '++id, name, type', // type: 'cash', 'debit', 'credit'
    categories: '++id, name, type', // type: 'income', 'expense'
    transactions: '++id, date, amount, type, categoryId, accountId, relatedDebtId', // type: 'income', 'expense', 'transfer'
    debts: '++id, name, type, status, dueDate', // type: 'bank_loan', 'credit_card_bill', 'personal', 'subscription'
    goals: '++id, name, deadline'
});

db.version(2).stores({}).upgrade(async tx => {
    // Deduplicate Categories
    const categories = await tx.table('categories').toArray();
    const uniqueCategories = new Set();
    const categoryIdsToDelete = [];

    for (const cat of categories) {
        const key = `${cat.name}-${cat.type}`;
        if (uniqueCategories.has(key)) {
            categoryIdsToDelete.push(cat.id);
        } else {
            uniqueCategories.add(key);
        }
    }

    if (categoryIdsToDelete.length > 0) {
        await tx.table('categories').bulkDelete(categoryIdsToDelete);
        console.log(`[Migration v2] Deleted ${categoryIdsToDelete.length} duplicate categories.`);
    }

    // Deduplicate Accounts
    const accounts = await tx.table('accounts').toArray();
    const uniqueAccounts = new Set();
    const accountIdsToDelete = [];

    for (const acc of accounts) {
        const key = `${acc.name}-${acc.type}`;
        if (uniqueAccounts.has(key)) {
            accountIdsToDelete.push(acc.id);
        } else {
            uniqueAccounts.add(key);
        }
    }

    if (accountIdsToDelete.length > 0) {
        await tx.table('accounts').bulkDelete(accountIdsToDelete);
        console.log(`[Migration v2] Deleted ${accountIdsToDelete.length} duplicate accounts.`);
    }
});

// Version 3: Update Debts schema to include amounts
db.version(3).stores({
    debts: '++id, name, type, status, dueDate, totalAmount, remainingAmount'
});

// Version 4: Installments support
db.version(4).stores({
    debts: '++id, name, type, status, dueDate, totalAmount, remainingAmount, installments, installmentsPaid, installmentAmount, startDate'
});

// Version 5: Recurring Expenses
db.version(5).stores({
    recurring_expenses: '++id, name, amount, dayOfMonth, categoryId',
    transactions: '++id, date, amount, type, categoryId, accountId, destinationAccountId, relatedDebtId, relatedRecurringId, note'
});

// Version 6: Enhanced Goals
db.version(6).stores({
    goals: '++id, name, targetAmount, currentAmount, deadline, color, icon'
});

// Version 7: Goal Deposits
db.version(7).stores({
    transactions: '++id, date, amount, type, categoryId, accountId, destinationAccountId, relatedDebtId, relatedRecurringId, relatedGoalId, note'
});

// Populate on fresh DB creation
db.on('populate', async () => {
    await db.categories.bulkAdd([
        { name: 'Sueldo', type: 'income' },
        { name: 'Freelance', type: 'income' },
        { name: 'Regalo', type: 'income' },
        { name: 'Comida', type: 'expense' },
        { name: 'Transporte', type: 'expense' },
        { name: 'Servicios', type: 'expense' },
        { name: 'Entretenimiento', type: 'expense' },
        { name: 'Salud', type: 'expense' },
        { name: 'Educación', type: 'expense' },
        { name: 'Suscripciones', type: 'expense' },
        { name: 'Ropa', type: 'expense' },
        { name: 'Otro', type: 'expense' }
    ]);

    await db.accounts.bulkAdd([
        { name: 'Efectivo', type: 'cash', balance: 0 },
        { name: 'BCP Débito', type: 'debit', balance: 0 },
        { name: 'Tarjeta Crédito', type: 'credit', balance: 0 }
    ]);
});

// Helper for manual seeding if needed, or migration
export const seedDatabase = async () => {
    // Keeping this empty or for migration logic as 'populate' handles fresh installs
    // If the user already has data, we won't force-feed duplicates.
};
