export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-slate-600 dark:text-slate-400">
          <div className="text-center md:text-left">
            <p>© {currentYear} <span className="font-semibold text-slate-900 dark:text-white">ExpenseSpy</span> · Smart Expense Management for India</p>
          </div>
          <div className="text-center md:text-right">
            <p>Developed by <span className="font-semibold text-slate-900 dark:text-white">Sandesh Sanjay Kamble</span> (B.Sc. IT – 3rd Year)</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
