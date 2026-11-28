import { Bell, Search } from "lucide-react";

function Header({ title, subtitle }) {
  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
        <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-lg">
          <Search size={17} className="text-slate-400" />
          <span className="text-sm text-slate-400">Search...</span>
        </div>

        <button className="relative text-slate-500 hover:text-slate-800">
          <Bell size={21} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold text-sm">
          A
        </div>
      </div>
    </header>
  );
}

export default Header;