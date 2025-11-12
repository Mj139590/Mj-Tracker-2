import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Header from './components/Header';
import CryptoTable from './components/CryptoTable';
import Dashboard from './components/Dashboard';
import ChartModal from './components/ChartModal';
import { fetchCoins } from './services/cryptoService';
import type { Coin } from './types';

const App: React.FC = () => {
    const [coins, setCoins] = useState<Coin[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null);
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        const storedTheme = localStorage.getItem('theme');
        if (storedTheme === 'light' || storedTheme === 'dark') {
            return storedTheme;
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    });

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);
    
    const toggleTheme = () => {
        setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
    };

    const getCoins = useCallback(async () => {
        if (coins.length === 0) setLoading(true);
        try {
            const data = await fetchCoins();
            setCoins(data);
            setError(null);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unknown error occurred.');
            }
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [coins.length]);

    useEffect(() => {
        getCoins();
        const intervalId = setInterval(getCoins, 60000); // Refresh every 1 minute

        return () => clearInterval(intervalId);
    }, [getCoins]);

    const filteredCoins = useMemo(() => {
        return coins.filter(coin =>
            coin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            coin.symbol.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [coins, searchTerm]);

    const handleCoinSelect = useCallback((coin: Coin) => {
        setSelectedCoin(coin);
    }, []);

    const handleCloseModal = useCallback(() => {
        setSelectedCoin(null);
    }, []);

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-slate-900 text-gray-900 dark:text-white font-sans transition-colors duration-300">
            <Header searchTerm={searchTerm} setSearchTerm={setSearchTerm} theme={theme} toggleTheme={toggleTheme} />
            
            <main>
                <section className="relative text-center py-20 px-4 sm:py-24 lg:py-32 animated-gradient text-white overflow-hidden">
                    <div className="absolute inset-0 bg-slate-900/50"></div>
                    <div className="relative z-10 animate-fade-in">
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight">Track the Crypto Market</h1>
                        <p className="mt-4 max-w-2xl mx-auto text-lg sm:text-xl text-slate-300">
                            Your all-in-one dashboard for real-time cryptocurrency prices, market caps, and volume data.
                        </p>
                    </div>
                </section>
                
                <div className="container mx-auto px-4 py-8 -mt-16 relative z-10">
                    {loading && !error && <p className="text-center text-lg mt-16">Loading data...</p>}
                    {error && <p className="text-center text-lg text-red-500 px-4 py-2 bg-red-500/10 rounded-md mt-16">{error}</p>}
                    {!loading && !error && (
                        <div className="animate-fade-in">
                            <Dashboard coins={coins} />
                            <div className="mt-8">
                              <CryptoTable coins={filteredCoins} onCoinSelect={handleCoinSelect} />
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <footer className="text-center py-6 text-gray-600 dark:text-gray-500 text-sm">
                <p>&copy; {new Date().getFullYear()} MjTracker. All rights reserved.</p>
                <p>Data provided by CoinMarketCap.</p>
            </footer>

            {selectedCoin && <ChartModal coin={selectedCoin} onClose={handleCloseModal} />}
        </div>
    );
};

export default App;