import { db } from '../db/db';

export const deleteTransaction = async (txToDelete) => {
    if (!txToDelete) return;

    try {
        await db.transaction('rw', db.transactions, db.accounts, db.debts, db.recurring_expenses, async () => {
            // 1. Revert Account Balances
            if (txToDelete.accountId) {
                const account = await db.accounts.get(txToDelete.accountId);
                if (account) {
                    if (txToDelete.type === 'income') {
                        await db.accounts.update(account.id, { balance: account.balance - txToDelete.amount });
                    } else if (txToDelete.type === 'expense') {
                        await db.accounts.update(account.id, { balance: account.balance + txToDelete.amount });
                    } else if (txToDelete.type === 'transfer') {
                        // Revert transfer: Add back to source, subtract from dest
                        const destAccount = await db.accounts.get(txToDelete.destinationAccountId);
                        if (destAccount) {
                            await db.accounts.update(account.id, { balance: account.balance + txToDelete.amount });
                            await db.accounts.update(destAccount.id, { balance: destAccount.balance - txToDelete.amount });
                        }
                    }
                }
            }

            // 2. Revert Debt/Loan Status if applicable
            if (txToDelete.relatedDebtId) {
                const debt = await db.debts.get(txToDelete.relatedDebtId);
                if (debt) {
                    // Logic for Debt Payment Reversion (Expense linked to Debt)
                    if (txToDelete.type === 'expense') {
                        const newRemaining = debt.remainingAmount + txToDelete.amount;
                        const newPaidCount = Math.max(0, debt.installmentsPaid - 1);
                        // If it was paid, reverting makes it pending again
                        await db.debts.update(debt.id, {
                            remainingAmount: newRemaining,
                            installmentsPaid: newPaidCount,
                            status: 'pending'
                        });
                    }
                    // Logic for Loan Reversion (Income that created a Debt)
                    // If we delete the loan "income", should we delete the debt?
                    // Ideally yes, but let's stick to safe reversion for now. 
                }
            }

            // 3. Delete the transaction
            await db.transactions.delete(txToDelete.id);
        });

        return true; // Success
    } catch (error) {
        console.error("Error deleting transaction:", error);
        throw error;
    }
};
