import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import {
  translateTransmission,
  translateFuel,
  translateVehicleStatus,
  translateSubType,
  translateLocation,
} from '../src/lib/i18n';

describe('Bilingual English & Telugu Language Support', () => {
  it('translates transmission, fuel, status, and sub-types cleanly in Telugu and preserves English', () => {
    expect(translateTransmission('Automatic', 'en')).toBe('Automatic');
    expect(translateTransmission('Automatic', 'te')).toBe('ఆటోమేటిక్');
    expect(translateTransmission('Manual', 'te')).toBe('మాన్యువల్');

    expect(translateFuel('Petrol', 'te')).toBe('పెట్రోల్');
    expect(translateFuel('Diesel', 'te')).toBe('డీజిల్');
    expect(translateFuel('Electric', 'te')).toBe('ఎలక్ట్రిక్');

    expect(translateVehicleStatus('Available', 'en')).toBe('Available');
    expect(translateVehicleStatus('Maintenance', 'en')).toBe('Temporary Servicing');
    expect(translateVehicleStatus('Available', 'te')).toBe('అందుబాటులో ఉంది');
    expect(translateVehicleStatus('Booked', 'te')).toBe('బుక్ చేయబడింది');
    expect(translateVehicleStatus('Maintenance', 'te')).toBe('తాత్కాలిక సర్వీసింగ్');

    expect(translateSubType('Hatchback', 'te')).toBe('హ్యాచ్‌బ్యాక్');
    expect(translateLocation('Kakinada Central Hub (Main Road)', 'te')).toContain('కాకినాడ');
  });

  it('wires LanguageProvider at app root and LanguageToggleButton in navigation headers', () => {
    const mainTsx = fs.readFileSync(path.resolve(__dirname, '../src/main.tsx'), 'utf-8');
    const navbarTsx = fs.readFileSync(path.resolve(__dirname, '../src/components/Navbar.tsx'), 'utf-8');
    const vehiclesPageTsx = fs.readFileSync(path.resolve(__dirname, '../src/components/VehiclesPage.tsx'), 'utf-8');

    expect(mainTsx).toContain('LanguageProvider');
    expect(navbarTsx).toContain('LanguageToggleButton');
    expect(vehiclesPageTsx).toContain('LanguageToggleButton');
  });
});
