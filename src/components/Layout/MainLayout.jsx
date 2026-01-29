import React from 'react';
import { motion } from 'framer-motion';

const MainLayout = ({ topBar, leftPanel, rightPanel }) => {
    return (
        <div className="min-h-screen bg-[var(--color-bg-app)] flex flex-col">
            {/* Sticky Header */}
            <motion.header
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="sticky top-0 z-50 bg-[var(--color-bg-panel)]/90 backdrop-blur-md border-b border-[var(--border-color)] shadow-sm"
            >
                {topBar}
            </motion.header>

            {/* Main Grid */}
            <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-[1920px] mx-auto w-full">
                {/* Left Panel: Room Visualization (Larger) */}
                <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6"
                >
                    {leftPanel}
                </motion.div>

                {/* Right Panel: Insights & Data */}
                <motion.div
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6"
                >
                    {rightPanel}
                </motion.div>
            </main>
        </div>
    );
};

export default MainLayout;
