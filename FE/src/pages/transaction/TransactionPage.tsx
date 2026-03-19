import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PATHS } from "@/router/paths";
import { ChevronLeft, Filter } from "lucide-react";
import { useAccountStore } from "@/store/useAccountStore";
import { useTransactionStore } from "@/store/useTransactionStore";

import TransactionInfoCard from "@/components/poco/transaction/TransactionInfoCard";
import TransactionList from "@/components/poco/transaction/TransactionList";

export default function TransactionPage() {
  const navigate = useNavigate();
  const { accountId } = useParams<{ accountId: string }>();
  
  const { accounts, budgets, fetchAccounts } = useAccountStore();
  const { transactions, fetchData: fetchTransactions, isLoading: isTxLoading } = useTransactionStore();
  
  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  // Find the current account - either from budgets (category) or accounts (primary)
  const currentCategory = budgets.find(b => b.name === accountId);
  const currentPrimary = accounts.find(a => a.id === accountId || (!accountId && a.isPrimary));
  
  const account = currentCategory || currentPrimary;

  useEffect(() => {
    if (account) {
      fetchTransactions(accountId || (currentPrimary?.id));
    }
  }, [account, accountId, fetchTransactions, currentPrimary?.id]);

  if (isTxLoading || !account) {
    return (
      <div className="flex flex-col h-full bg-background animate-pulse">
        <div className="pt-10 px-6 h-48 bg-secondary/20 rounded-b-3xl mb-8" />
        <div className="px-6 space-y-4">
          {[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-secondary/10 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const isPrimary = 'isPrimary' in account ? account.isPrimary : false;
  const accountName = 'name' in account ? account.name : account.accountName;
  const accountNumber = 'accountNumber' in account ? account.accountNumber : account.accountNumberMasked;
  const balance = 'currentBalance' in account ? account.currentBalance : account.balance;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Custom Header Nav */}
      <div className="flex items-center px-4 py-4 sticky top-0 bg-background z-20">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-secondary rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="flex-1 text-center font-bold text-lg mr-6">통장 내역</span>
      </div>

      <div className="px-6 flex-1">
        <TransactionInfoCard 
          accountName={accountName} 
          bankName={'bankName' in account ? account.bankName : 'POCO Bank'}
          accountNumber={accountNumber}
          balance={balance} 
          budgetAmount={'amount' in account ? account.amount : undefined}
          status={'status' in account ? (account as any).status : 'NORMAL'}
          isPrimary={isPrimary}
          onTransfer={() => {
            const id = accountId || ('id' in account ? account.id : '');
            navigate(PATHS.TRANSFER.replace(':accountId?', id));
          }}
        />

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-black text-foreground">거래 내역</h2>
          <button className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground bg-secondary/50 px-3 py-1.5 rounded-full hover:text-foreground transition-colors">
            <Filter className="w-3.5 h-3.5" /> 3월
          </button>
        </div>

        <TransactionList transactions={transactions} />
      </div>
    </div>
  );
}
