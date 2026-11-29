import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DeviceFirmware from '../DeviceFirmware';
import { fetchUserProcessors, fetchFirmwareImages, requestFirmwareUpdate, fetchFirmwareUpdateStatus } from '../ServiceAPI';

vi.mock('../ServiceAPI', () => ({
    fetchUserProcessors: vi.fn(), fetchFirmwareImages: vi.fn(), requestFirmwareUpdate: vi.fn(),
    fetchFirmwareUpdateStatus: vi.fn()
}));
const device = { appID: 'my-device', location: 'My desk', pType: 'ESP32-S3', isEnabled: true, isQuantumCapable: true, rabbitTopologyVersion: 2 };
const image = { version: '0.1.6', sha256: 'a'.repeat(64), sizeBytes: 2048 };
beforeEach(() => {
    cleanup(); vi.clearAllMocks();
    fetchUserProcessors.mockResolvedValue([device]);
    fetchFirmwareImages.mockResolvedValue([image, { ...image, version: '0.1.8', sha256: 'b'.repeat(64) }]);
    requestFirmwareUpdate.mockResolvedValue({ requestId: 'request-1' });
    fetchFirmwareUpdateStatus.mockResolvedValue(null);
});

describe('Device firmware', () => {
    it.each([true, false])('allows ESP32-S3 with quantum capability %s', async isQuantumCapable => {
        fetchUserProcessors.mockResolvedValue([{ ...device, isQuantumCapable }]);
        const user = userEvent.setup();
        render(<DeviceFirmware siteId={0} />);
        await waitFor(() => expect(screen.getByRole('combobox', { name: 'Processor' })).not.toBeDisabled());
        await user.click(screen.getByRole('combobox', { name: 'Processor' }));
        await user.click(screen.getByRole('option', { name: /My desk/ }));
        await user.click(screen.getByRole('combobox', { name: 'Firmware image' }));
        await user.click(screen.getByRole('option', { name: /0\.1\.6/ }));
        expect(screen.getByRole('checkbox')).not.toBeDisabled();
    });
    it.each(['0.1.6', '0.1.8'])('allows selecting release %s and requires confirmation before sending', async version => {
        const user = userEvent.setup();
        render(<DeviceFirmware siteId={0} />);
        await waitFor(() => expect(screen.getByRole('combobox', { name: 'Processor' })).not.toBeDisabled());
        await user.click(screen.getByRole('combobox', { name: 'Processor' }));
        await user.click(screen.getByRole('option', { name: /My desk/ }));
        await user.click(screen.getByRole('combobox', { name: 'Firmware image' }));
        await user.click(screen.getByRole('option', { name: new RegExp(version.replaceAll('.', '\\.')) }));
        expect(screen.getByRole('button', { name: 'Install selected firmware' })).toBeDisabled();
        await user.click(screen.getByRole('checkbox'));
        await user.click(screen.getByRole('button', { name: 'Install selected firmware' }));
        await screen.findByText(/Request submitted/);
        expect(requestFirmwareUpdate).toHaveBeenCalledExactlyOnceWith(0, 'my-device', expect.objectContaining({ version }));
        expect(screen.getByRole('checkbox')).not.toBeChecked();
    }, 15000);

    it('shows a red alert with the device failure reason and status time', async () => {
        const message = 'Network connection lost during firmware download';
        const statusAtUtc = new Date().toISOString();
        fetchFirmwareUpdateStatus.mockResolvedValue({ status: 'Failed', version: '0.6.0', message, statusAtUtc });
        const user = userEvent.setup();
        render(<DeviceFirmware siteId={0} />);
        await waitFor(() => expect(screen.getByRole('combobox', { name: 'Processor' })).not.toBeDisabled());
        await user.click(screen.getByRole('combobox', { name: 'Processor' }));
        await user.click(screen.getByRole('option', { name: /My desk/ }));
        const alert = await screen.findByRole('alert');
        expect(alert).toHaveClass('MuiAlert-colorError');
        expect(alert).toHaveTextContent('Firmware 0.6.0 — Installation failed.');
        expect(alert).toHaveTextContent(message);
        expect(alert.querySelector('time')).toHaveAttribute('datetime', statusAtUtc);
    });

    it('shows load errors without allowing an update', async () => {
        fetchUserProcessors.mockRejectedValue(new Error('offline'));
        render(<DeviceFirmware siteId={0} />);
        await screen.findByText(/Unable to load devices/);
        expect(screen.getByRole('button', { name: 'Install selected firmware' })).toBeDisabled();
        expect(requestFirmwareUpdate).not.toHaveBeenCalled();
    });

    it.each(['', '.NET', undefined])('does not enable firmware installation for type %s', async pType => {
        fetchUserProcessors.mockResolvedValue([{ ...device, pType }]);
        const user = userEvent.setup();
        render(<DeviceFirmware siteId={0} />);
        await waitFor(() => expect(screen.getByRole('combobox', { name: 'Processor' })).not.toBeDisabled());
        await user.click(screen.getByRole('combobox', { name: 'Processor' }));
        await user.click(screen.getByRole('option', { name: /My desk/ }));
        expect(screen.getByRole('checkbox')).toBeDisabled();
        expect(requestFirmwareUpdate).not.toHaveBeenCalled();
    });
});
