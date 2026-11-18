// Import GOV.UK Frontend
import { initAll as initGOVUK } from 'govuk-frontend';

const initialiseFrontendPackages = (): void => {
    if (typeof window !== 'undefined') {
        try {
            initGOVUK();
            // Only log in development/debug mode
            if (process.env.NODE_ENV !== 'production') {
                console.log('Frontend packages loaded and initialised');
            }
        } catch (error: unknown) {
            // Always log errors, even in production
            console.error('Frontend initialization error:', error);
        }
    }
};

// Initialise the frontend packages
initialiseFrontendPackages();