import * as XLSX from 'xlsx';
import { db } from '../db/db';

export const exportToExcel = async () => {
    try {
        const transactions = await db.transactions.toArray();
        const accounts = await db.accounts.toArray();
        const categories = await db.categories.toArray();
        const debts = await db.debts.toArray();
        const goals = await db.goals.toArray();

        const wb = XLSX.utils.book_new();

        // 1. Transactions Sheet
        const transData = transactions.map(t => ({
            ID: t.id,
            Fecha: new Date(t.date).toLocaleDateString(),
            Monto: t.amount,
            Tipo: t.type,
            CategoriaID: t.categoryId,
            CuentaID: t.accountId,
            Nota: t.note
        }));
        const transWs = XLSX.utils.json_to_sheet(transData);
        XLSX.utils.book_append_sheet(wb, transWs, "Movimientos");

        // 2. Accounts Sheet
        const accWs = XLSX.utils.json_to_sheet(accounts);
        XLSX.utils.book_append_sheet(wb, accWs, "Cuentas");

        // 3. Debts Sheet
        const debtWs = XLSX.utils.json_to_sheet(debts);
        XLSX.utils.book_append_sheet(wb, debtWs, "Deudas");

        // 4. Goals Sheet
        const goalWs = XLSX.utils.json_to_sheet(goals);
        XLSX.utils.book_append_sheet(wb, goalWs, "Metas");

        // 5. Categories Sheet
        const catWs = XLSX.utils.json_to_sheet(categories);
        XLSX.utils.book_append_sheet(wb, catWs, "Categorias");

        // Save File
        const fileName = `Finanzas_Backup_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
        return true;
    } catch (error) {
        console.error("Export Error:", error);
        throw error;
    }
};
