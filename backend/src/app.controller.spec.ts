import { AppController } from './app.controller.js';

describe('AppController', () => {
    it('returns the health status', () => {
        expect(new AppController().health()).toEqual({ status: 'ok', service: 'e-studenti-backend' });
    });
});
