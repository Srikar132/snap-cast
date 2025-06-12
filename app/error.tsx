'use client';

import { useEffect } from 'react';

export default function Error({
                                        error,
                                        reset,
                                    }: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error('Global error:', error);
    }, [error]);

    return (
        <html>
        <body>
        <div className="min-h-screen flex flex-col justify-center items-center text-center p-4">
            <h2 className="text-3xl font-bold text-red-600">Something went wrong!</h2>
            <p className="text-gray-700 mt-4">{error.message}</p>
            <button
                onClick={() => reset()}
                className="mt-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
                Try again
            </button>
        </div>
        </body>
        </html>
    );
}
